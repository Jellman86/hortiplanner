using System.Globalization;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Figures;
using Hortiplanner.Api.Operations;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// Tier A operational tools (plus Tier B scopes on plant health and supplier contacts when explicitly enabled for the
/// owner): product help docs, mother plants, plant health holds and passports, suppliers, growing figures and status.
/// </summary>
internal static partial class AssistantTools
{
    private static object ProductHelp(JsonNode? arguments, ToolContext context)
    {
        var query = Text(arguments, "query") ?? string.Empty;
        var topic = Text(arguments, "topic");
        var matches = AssistantHelpDocs.Search(query, topic, context.IsOwner, context.FeaturesOff);

        if (matches.Count > 0)
        {
            context.Saw("help", "docs", "Hortiplanner guide");
        }

        return new
        {
            query,
            matches = matches.Select(match => new
            {
                match.Topic,
                match.Document,
                match.Heading,
                match.Content,
            }),
        };
    }

    private static async Task<object> MotherPlantsAsync(JsonNode? arguments, ToolContext context)
    {
        var plantId = Id(arguments, "plant_id");
        var query = Text(arguments, "query");
        var includeArchived = Flag(arguments, "include_archived") ?? false;
        var paths = await PlacePaths.LoadAsync(context.Db, context.Cancellation);

        var rows = await context.Db.MotherPlants.AsNoTracking()
            .Where(mother => (plantId == null || mother.PlantId == plantId) && (includeArchived || mother.ArchivedAt == null))
            .Join(context.Db.Plants.AsNoTracking(), mother => mother.PlantId, plant => plant.Id, (mother, plant) => new
            {
                mother.Id,
                mother.PlantId,
                plant.CommonName,
                plant.Variety,
                mother.Name,
                mother.LocationId,
                mother.Notes,
                Archived = mother.ArchivedAt != null,
                CuttingsTaken = context.Db.Batches.Count(batch => batch.MotherPlantId == mother.Id),
                LastTakenAt = context.Db.Batches.Where(batch => batch.MotherPlantId == mother.Id).Max(batch => (DateTimeOffset?)batch.CreatedAt),
            })
            .OrderBy(row => row.CommonName)
            .ThenBy(row => row.Name)
            .ToListAsync(context.Cancellation);

        var motherIds = rows.ConvertAll(row => row.Id);
        var motherBatches = motherIds.Count == 0
            ? []
            : await context.Db.Batches.AsNoTracking()
                .Where(batch => batch.MotherPlantId != null && motherIds.Contains(batch.MotherPlantId.Value))
                .Select(batch => new { batch.Id, MotherId = batch.MotherPlantId!.Value, batch.CreatedAt })
                .ToListAsync(context.Cancellation);
        var unknownStart = await ProductionEndpoints.BatchesWithUnknownStartDateAsync(motherBatches.ConvertAll(b => b.Id), context.Db, context.Cancellation);
        var lastKnownByMother = motherBatches
            .Where(batch => !unknownStart.Contains(batch.Id))
            .GroupBy(batch => batch.MotherId)
            .ToDictionary(group => group.Key, group => group.Max(batch => batch.CreatedAt));

        var filtered = rows
            .Select(row => new { row.Id, row.PlantId, Plant = PlantName(row.CommonName, row.Variety), row.Name, Place = row.LocationId is { } placeId ? paths.GetValueOrDefault(placeId) : null, row.Notes, row.Archived, row.CuttingsTaken, LastTakenAt = lastKnownByMother.TryGetValue(row.Id, out var knownAt) ? knownAt : (DateTimeOffset?)null })
            .Where(row => string.IsNullOrEmpty(query) || ContainsIgnoreCase(row.Plant, query) || ContainsIgnoreCase(row.Name, query) || ContainsIgnoreCase(row.Place, query) || ContainsIgnoreCase(row.Notes, query))
            .ToList();

        return new
        {
            count = filtered.Count,
            motherPlants = filtered.Take(MostRows).Select(row => new
            {
                id = row.Id,
                plantId = row.PlantId,
                plant = row.Plant,
                name = row.Name,
                place = row.Place,
                notes = row.Notes,
                archived = row.Archived,
                cuttingsTaken = row.CuttingsTaken,
                lastTakenAt = row.LastTakenAt?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            }),
        };
    }

    private static async Task<object> PlantHealthAsync(JsonNode? arguments, ToolContext context)
    {
        var scope = (Text(arguments, "scope") ?? "overview").ToLowerInvariant();
        if (scope is "issued" or "consignments" && !context.ShareBusinessData)
        {
            return new { problem = "Issued plant passports and consignments are only available when nursery finances and buying records are turned on for the owner." };
        }

        var today = LocalToday(context.Clock);
        var defaultDays = scope is "received" or "issued" ? 365 : 90;
        var days = arguments?["days"] is JsonValue rawDays && rawDays.TryGetValue<int>(out var d)
            ? Math.Clamp(d, 1, 1095)
            : defaultDays;
        var from = today.AddDays(-days);
        var holds = await PlantHealth.HoldsAsync(context.Db, context.Cancellation);

        return scope switch
        {
            "holds" => await PlantHealthHoldsAsync(holds, context),
            "examinations" => await PlantHealthExaminationsAsync(from, today, days, context),
            "received" => await PlantHealthReceivedAsync(from, today, days, context),
            "issued" => await PlantHealthIssuedAsync(from, today, days, context),
            "consignments" => await PlantHealthConsignmentsAsync(context),
            _ => await PlantHealthOverviewAsync(holds, from, today, days, context),
        };
    }

    private static async Task<object> PlantHealthHoldsAsync(List<PlantHealth.Hold> holds, ToolContext context)
    {
        var active = await context.Store.GetStockAsync(context.Cancellation);
        var affectedContainerIds = await PlantHealth.HeldContainerIdsAsync(holds, active, context.Db, context.Cancellation);
        var containerIds = affectedContainerIds.ToList();
        var trayLabels = containerIds.Count == 0
            ? []
            : await context.Db.Containers.AsNoTracking()
                .Where(container => containerIds.Contains(container.Id))
                .ToDictionaryAsync(container => container.Id, container => container.LabelCode, context.Cancellation);
        var batchIds = holds.SelectMany(hold => hold.BatchIds).Distinct().ToList();
        var batchInfo = batchIds.Count == 0
            ? []
            : await context.Db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id))
                .Join(context.Db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
                {
                    batch.Id,
                    batch.TraceabilityCode,
                    Plant = plant.Variety == null ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'",
                })
                .ToDictionaryAsync(item => item.Id, context.Cancellation);
        var placements = containerIds.Count == 0 ? [] : await context.Store.GetPlacementsAsync(containerIds, context.Cancellation);
        var places = await PlacePaths.LoadAsync(context.Db, context.Cancellation);
        var directIds = holds.Select(hold => hold.ContainerId).ToHashSet();

        return new
        {
            activeHoldCount = holds.Count,
            affectedTrayCount = affectedContainerIds.Count,
            holds = holds.Take(MostRows).Select(hold =>
            {
                var tray = trayLabels.GetValueOrDefault(hold.ContainerId);
                if (!string.IsNullOrWhiteSpace(tray))
                {
                    context.Saw("tray", tray, $"Tray {tray}");
                }

                var place = placements.TryGetValue(hold.ContainerId, out var placement) && placement.LocationId is { } lid
                    ? places.GetValueOrDefault(lid)
                    : null;
                return new
                {
                    tray,
                    place,
                    batches = hold.BatchIds.Select(bid => batchInfo.TryGetValue(bid, out var info)
                        ? new { code = info.TraceabilityCode, plant = info.Plant }
                        : new { code = bid.ToString(), plant = "Unknown plant" }),
                };
            }).ToList(),
            relatedTrays = affectedContainerIds.Where(id => !directIds.Contains(id)).Take(MostRows).Select(id => new
            {
                tray = trayLabels.GetValueOrDefault(id),
                place = placements.TryGetValue(id, out var placement) && placement.LocationId is { } lid ? places.GetValueOrDefault(lid) : null,
            }).ToList(),
        };
    }

    private static async Task<object> PlantHealthExaminationsAsync(DateOnly from, DateOnly today, int days, ToolContext context)
    {
        var names = await LoadRegisterNamesWithoutPeopleAsync(context);
        var examinations = await PassportRegisterReads.ExaminationsAsync(context.Db, names, from, today, context.Clock, context.Cancellation, withoutNames: true);
        foreach (var exam in examinations.Where(item => !string.IsNullOrWhiteSpace(item.TrayCode)).Take(MostRows))
        {
            context.Saw("tray", exam.TrayCode!, $"Tray {exam.TrayCode}");
        }

        return new
        {
            days,
            count = examinations.Count,
            examinations = examinations.Take(MostRows).Select(exam => new
            {
                examinedAt = exam.ExaminedAt.ToString("d MMM yyyy HH:mm", CultureInfo.GetCultureInfo("en-GB")),
                tray = exam.TrayCode,
                batches = exam.BatchCodes,
                findings = exam.Findings,
                kind = exam.Kind,
                forPassport = exam.ForPassport,
            }).ToList(),
        };
    }

    private static async Task<object> PlantHealthReceivedAsync(DateOnly from, DateOnly today, int days, ToolContext context)
    {
        var names = await LoadRegisterNamesWithoutPeopleAsync(context);
        var received = await PassportRegisterReads.ReceivedAsync(context.Db, names, from, today, context.Cancellation);
        return new
        {
            days,
            count = received.Count,
            receivedPassports = received.Take(MostRows).Select(item => new
            {
                receivedOn = item.ReceivedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                supplier = item.Supplier,
                supplierRegistration = item.SupplierRegistration,
                batch = item.BatchCode,
                plant = item.PlantName,
                partA = item.PartA,
                partB = item.PartB,
                partC = item.PartC,
                partD = item.PartD,
                partE = item.PartE,
                status = item.Status.ToString(),
            }).ToList(),
        };
    }

    private static async Task<object> PlantHealthIssuedAsync(DateOnly from, DateOnly today, int days, ToolContext context)
    {
        var names = await LoadRegisterNamesWithoutPeopleAsync(context);
        var issued = await PassportRegisterReads.IssuedAsync(context.Db, names, from, today, context.Clock, context.Cancellation);
        return new
        {
            days,
            count = issued.Count,
            issuedPassports = issued.Take(MostRows).Select(item => new
            {
                issuedOn = item.IssuedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                sentOn = item.SentOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                issuedTo = item.IssuedTo,
                quantity = item.Quantity,
                partA = item.PartA,
                partB = item.PartB,
                partC = item.PartC,
                partD = item.PartD,
                originRule = item.OriginRule,
                activeGrowthConfirmed = item.ActiveGrowthConfirmed,
                voidedOn = item.VoidedOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                voidReason = item.VoidReason,
                batch = item.BatchCode,
                plant = item.PlantName,
                tray = item.TrayCode,
                consignmentNumber = item.ConsignmentNumber,
                packageNumber = item.PackageNumber,
                boughtFrom = item.BoughtFrom,
            }).ToList(),
        };
    }

    private static async Task<object> PlantHealthConsignmentsAsync(ToolContext context)
    {
        var consignments = await context.Db.Consignments.AsNoTracking()
            .OrderByDescending(consignment => consignment.Number)
            .Take(MostRows)
            .Select(consignment => new
            {
                consignment.Number,
                consignment.Kind,
                consignment.OverTenMiles,
                consignment.SentTo,
                consignment.SentOn,
                consignment.Notes,
                consignment.NotSentAt,
                consignment.NotSentReason,
                Packages = consignment.Packages.Count,
                Passported = consignment.Packages.Count(package => context.Db.IssuedPassports.Any(passport => passport.PackageId == package.Id && passport.VoidedAt == null)),
            })
            .ToListAsync(context.Cancellation);

        return new
        {
            count = consignments.Count,
            consignments = consignments.ConvertAll(item => new
            {
                number = item.Number,
                kind = item.Kind.ToString(),
                overTenMiles = item.OverTenMiles,
                sentTo = item.SentTo,
                sentOn = item.SentOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                notes = item.Notes,
                neverSent = item.NotSentAt is not null,
                notSentReason = item.NotSentReason,
                packages = item.Packages,
                passportedPackages = item.Passported,
                passportNeeded = item.NotSentAt is null && ConsignmentEndpoints.PassportNeeded(item.Kind, item.OverTenMiles).Needed,
            }),
        };
    }

    private static async Task<object> PlantHealthOverviewAsync(List<PlantHealth.Hold> holds, DateOnly from, DateOnly today, int days, ToolContext context)
    {
        var settings = await context.Db.GetNurserySettingsAsync(context.Cancellation);
        var since = context.Clock.GetUtcNow().AddDays(-days);
        var examCount = await context.Db.Events.AsNoTracking()
            .CountAsync(ev => ev.Type == EventType.Examined && ev.OccurredAt >= since && !context.Db.Events.Any(undo => undo.CorrectsEventId == ev.Id), context.Cancellation);
        var receivedCount = await context.Db.Set<ReceivedPassport>().AsNoTracking()
            .CountAsync(passport => passport.ReceivedOn >= from && passport.ReceivedOn <= today, context.Cancellation);
        var issuedCount = context.ShareBusinessData
            ? await context.Db.IssuedPassports.AsNoTracking().CountAsync(passport => passport.VoidedAt == null && passport.IssuedOn >= from && passport.IssuedOn <= today, context.Cancellation)
            : (int?)null;
        var consignmentCount = context.ShareBusinessData
            ? await context.Db.Consignments.AsNoTracking().CountAsync(context.Cancellation)
            : (int?)null;

        return new
        {
            days,
            activeHoldCount = holds.Count,
            examinationsInWindow = examCount,
            receivedPassportsInWindow = receivedCount,
            issuedPassportsInWindow = issuedCount,
            consignmentsTotal = consignmentCount,
            hasRegistrationNumber = context.IsOwner ? PassportEndpoints.PartB(settings.RegistrationNumber) is not null : (bool?)null,
            authorisationRenewsOn = context.IsOwner ? settings.AuthorisationRenewsOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")) : null,
        };
    }

    private static async Task<PassportRegisterReads.Names> LoadRegisterNamesWithoutPeopleAsync(ToolContext context)
    {
        var plants = await context.Db.Plants.AsNoTracking()
            .Select(plant => new { plant.Id, plant.CommonName, plant.Variety })
            .ToDictionaryAsync(plant => plant.Id, plant => plant.Variety == null ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'", context.Cancellation);
        var suppliers = await context.Db.Suppliers.AsNoTracking()
            .Select(supplier => new { supplier.Id, supplier.Name, supplier.PassportRegistrationNumber })
            .ToDictionaryAsync(supplier => supplier.Id, supplier => (supplier.Name, supplier.PassportRegistrationNumber), context.Cancellation);
        return new PassportRegisterReads.Names([], plants, suppliers);
    }

    private static async Task<object> SuppliersAsync(JsonNode? arguments, ToolContext context)
    {
        var supplierId = Id(arguments, "supplier_id");
        var query = Text(arguments, "query");
        var includeArchived = (Flag(arguments, "include_archived") ?? false) || supplierId is not null;

        var suppliers = await CatalogueEndpoints.ListAllSuppliersAsync(
            context.Db,
            includeArchived,
            includeSpend: context.ShareBusinessData,
            context.Cancellation,
            supplierId);

        if (!string.IsNullOrEmpty(query))
        {
            suppliers = suppliers.Where(s =>
                ContainsIgnoreCase(s.Name, query)
                || ContainsIgnoreCase(s.Supplies, query)
                || ContainsIgnoreCase(s.PassportRegistrationNumber, query)
                || ContainsIgnoreCase(s.OtherRegistrations, query)
                || ContainsIgnoreCase(s.Notes, query)
                || (context.ShareBusinessData && ContainsIgnoreCase(s.AccountReference, query)))
                .ToList();
        }

        if (supplierId is not null || !string.IsNullOrEmpty(query))
        {
            foreach (var supplier in suppliers.Take(MostRows))
            {
                context.Saw("supplier", supplier.Id.ToString(), supplier.Name);
            }
        }

        if (supplierId is { } id && suppliers.Count == 1 && context.ShareBusinessData && !context.FeaturesOff.Contains(NurseryFeature.Purchases))
        {
            var purchases = await Buying.PurchaseEndpoints.ListAsync(context.Db, includeVoided: false, supplierId: id, context.Cancellation);
            return new
            {
                supplier = ShapeSupplier(suppliers[0], context),
                recentPurchases = purchases.Take(15).Select(purchase => new
                {
                    id = purchase.Id,
                    purchasedOn = purchase.PurchasedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                    reference = purchase.Reference,
                    paidOn = purchase.PaidOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                    netTotal = purchase.NetTotal,
                    vatTotal = purchase.VatTotal,
                    grossTotal = purchase.NetTotal + purchase.VatTotal,
                    lines = purchase.Lines.Count,
                }).ToList(),
            };
        }

        return new
        {
            count = suppliers.Count,
            shown = Math.Min(suppliers.Count, MostRows),
            suppliers = suppliers.Take(MostRows).Select(supplier => ShapeSupplier(supplier, context)).ToList(),
        };
    }

    private static object ShapeSupplier(CatalogueEndpoints.SupplierResponse supplier, ToolContext context) =>
        context.ShareBusinessData
            ? new
            {
                id = supplier.Id,
                name = supplier.Name,
                supplies = supplier.Supplies,
                typicalLeadTimeDays = supplier.TypicalLeadTimeDays,
                passportRegistrationNumber = supplier.PassportRegistrationNumber,
                otherRegistrations = supplier.OtherRegistrations,
                notes = supplier.Notes,
                archived = supplier.Archived,
                accountReference = supplier.AccountReference,
                contactName = supplier.ContactName,
                phone = supplier.Phone,
                email = supplier.Email,
                address = supplier.Address,
                purchaseCount = supplier.PurchaseCount,
                lastPurchaseOn = supplier.LastPurchaseOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                totalSpend = supplier.TotalSpend,
            }
            : new
            {
                id = supplier.Id,
                name = supplier.Name,
                supplies = supplier.Supplies,
                typicalLeadTimeDays = supplier.TypicalLeadTimeDays,
                passportRegistrationNumber = supplier.PassportRegistrationNumber,
                otherRegistrations = supplier.OtherRegistrations,
                notes = supplier.Notes,
                archived = supplier.Archived,
            };

    private static async Task<object> GrowingFiguresAsync(JsonNode? arguments, ToolContext context)
    {
        var query = Text(arguments, "query");
        var figures = await FigureEndpoints.GetFiguresAsync(context.Db, context.Clock, context.Cancellation);
        var production = await context.ProductionAsync();
        context.Saw("money", "figures", "Figures");

        var plants = figures.Plants
            .Where(plant => string.IsNullOrEmpty(query)
                || ContainsIgnoreCase(plant.CommonName, query)
                || ContainsIgnoreCase(plant.Variety, query))
            .Take(40)
            .Select(plant => new
            {
                plant = PlantName(plant.CommonName, plant.Variety),
                plant.Started,
                plant.Lost,
                plant.Adjusted,
                plant.Sold,
                plant.GrowingNow,
                plant.Alive,
                germinationPercent = plant.GerminationRate is { } g ? Math.Round(g * 100, 1) : (double?)null,
                plant.GerminationApproximate,
                survivalPercent = plant.SurvivalRate is { } s ? Math.Round(s * 100, 1) : (double?)null,
            })
            .ToList();

        var liveByStage = production
            .GroupBy(row => row.Stage?.ToString() ?? "Unknown", StringComparer.Ordinal)
            .Select(group => new
            {
                stage = group.Key,
                trays = group.Select(row => row.ContainerId).Distinct().Count(),
                plants = group.Sum(row => row.Quantity),
                notCountedTrays = group.Where(row => row.NotCounted).Select(row => row.ContainerId).Distinct().Count(),
            })
            .ToList();

        return new
        {
            liveByStage,
            plants,
            lossesByReason = figures.Losses,
            bySupplier = figures.BySupplier.Take(20),
            byPlace = figures.ByPlace.Take(20).Select(place => new
            {
                place.Name,
                arrived = place.Started,
                lostThere = place.Lost,
                place.Adjusted,
                place.GerminationRate,
                place.SurvivalRate,
                place.GerminationApproximate,
            }),
            bySeason = figures.BySeason.Take(24),
        };
    }

    private static async Task<object> NurseryStatusAsync(ToolContext context)
    {
        var settings = await context.Db.GetNurserySettingsAsync(context.Cancellation);
        var allFeatures = Enum.GetValues<NurseryFeature>();
        var potSizes = await CatalogueEndpoints.ListPotSizesAsync(context.Db, cancellationToken: context.Cancellation);
        var supplies = await InputEndpoints.SuppliesAsync(false, false, context.Db, context.Cancellation);

        var backups = context.IsOwner
            ? await BackupStatusEndpoints.GetStatusAsync(context.Db, context.Clock, context.Cancellation)
            : null;
        var passportsOn = !context.FeaturesOff.Contains(NurseryFeature.Passports);

        return new
        {
            nurseryName = settings.NurseryName,
            enabledFeatures = allFeatures.Where(feature => !context.FeaturesOff.Contains(feature)).Select(feature => feature.ToString()),
            disabledFeatures = context.FeaturesOff.Select(feature => feature.ToString()),
            potStock = potSizes.Select(p => new { p.Name, p.QuantityInStock, p.Estimated, p.NeedsCount }),
            consumables = supplies.Select(c => new { c.Name, c.Unit, c.Quantity, c.Estimated, c.NeedsCount }),
            backups = backups is null
                ? null
                : new
                {
                    backups.Known,
                    backups.Healthy,
                    lastDumpAt = backups.LastDumpAt?.ToString("d MMM yyyy HH:mm", CultureInfo.GetCultureInfo("en-GB")),
                    lastTransferAt = backups.LastTransferAt?.ToString("d MMM yyyy HH:mm", CultureInfo.GetCultureInfo("en-GB")),
                },
            hasPassportRegistration = context.IsOwner && passportsOn ? PassportEndpoints.PartB(settings.RegistrationNumber) is not null : (bool?)null,
            authorisationRenewsOn = context.IsOwner && passportsOn
                ? settings.AuthorisationRenewsOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB"))
                : null,
        };
    }
}
