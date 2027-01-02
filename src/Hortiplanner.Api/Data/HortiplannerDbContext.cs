using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Printing;
using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Data;

internal sealed class HortiplannerDbContext(DbContextOptions<HortiplannerDbContext> options)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options), IDataProtectionKeyContext
{
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    public DbSet<BenchStation> BenchStations => Set<BenchStation>();

    public DbSet<ApiToken> ApiTokens => Set<ApiToken>();

    public DbSet<CatalogueChange> CatalogueChanges => Set<CatalogueChange>();

    public DbSet<VatRateChange> VatRateChanges => Set<VatRateChange>();

    public DbSet<BatchCost> BatchCosts => Set<BatchCost>();

    public DbSet<PotSizeCost> PotSizeCosts => Set<PotSizeCost>();

    public DbSet<Purchase> Purchases => Set<Purchase>();

    public DbSet<PurchaseLine> PurchaseLines => Set<PurchaseLine>();

    public DbSet<PurchaseReceipt> PurchaseReceipts => Set<PurchaseReceipt>();

    public DbSet<TillTaking> TillTakings => Set<TillTaking>();

    public DbSet<BackupStatus> BackupStatus => Set<BackupStatus>();

    public DbSet<Event> Events => Set<Event>();

    public DbSet<Plant> Plants => Set<Plant>();

    public DbSet<ExternalSignInSetting> ExternalSignInSettings => Set<ExternalSignInSetting>();

    public DbSet<Taxon> Taxa => Set<Taxon>();

    public DbSet<Species> Species => Set<Species>();

    public DbSet<SpeciesPhoto> SpeciesPhotos => Set<SpeciesPhoto>();

    public DbSet<SpeciesSearch> SpeciesSearches => Set<SpeciesSearch>();

    public DbSet<BatchPhoto> BatchPhotos => Set<BatchPhoto>();

    public DbSet<SeedStockPhoto> SeedStockPhotos => Set<SeedStockPhoto>();

    public DbSet<PlantPhoto> PlantPhotos => Set<PlantPhoto>();

    public DbSet<PlantNote> PlantNotes => Set<PlantNote>();

    public DbSet<SpeciesDetails> SpeciesDetails => Set<SpeciesDetails>();

    public DbSet<CatalogueEntryPhoto> CatalogueEntryPhotos => Set<CatalogueEntryPhoto>();

    public DbSet<PlantPrice> PlantPrices => Set<PlantPrice>();

    public DbSet<Consumable> Consumables => Set<Consumable>();

    public DbSet<InputUse> InputUses => Set<InputUse>();

    public DbSet<PotSize> PotSizes => Set<PotSize>();

    public DbSet<Supplier> Suppliers => Set<Supplier>();

    public DbSet<SupplierLogo> SupplierLogos => Set<SupplierLogo>();

    public DbSet<SeedPutAway> SeedPutAways => Set<SeedPutAway>();

    public DbSet<SeedStock> SeedStock => Set<SeedStock>();

    public DbSet<SeedStockAdjustment> SeedStockAdjustments => Set<SeedStockAdjustment>();

    public DbSet<SeedStockCost> SeedStockCosts => Set<SeedStockCost>();

    public DbSet<Location> Locations => Set<Location>();

    public DbSet<LocationChange> LocationChanges => Set<LocationChange>();

    public DbSet<Batch> Batches => Set<Batch>();

    public DbSet<Container> Containers => Set<Container>();

    public DbSet<EventLine> EventLines => Set<EventLine>();

    public DbSet<CountAdjustment> CountAdjustments => Set<CountAdjustment>();

    public DbSet<IssuedPassport> IssuedPassports => Set<IssuedPassport>();

    public DbSet<NurseryJob> Jobs => Set<NurseryJob>();

    public DbSet<MotherPlant> MotherPlants => Set<MotherPlant>();

    public DbSet<Sensor> Sensors => Set<Sensor>();

    public DbSet<SensorReading> SensorReadings => Set<SensorReading>();

    public DbSet<Consignment> Consignments => Set<Consignment>();

    public DbSet<RecordCorrection> RecordCorrections => Set<RecordCorrection>();

    public DbSet<NurseryJobDone> JobsDone => Set<NurseryJobDone>();

    public DbSet<NurserySettings> NurserySettings => Set<NurserySettings>();

    public DbSet<EmailDelivery> EmailDeliveries => Set<EmailDelivery>();

    public DbSet<MapPicture> MapPictures => Set<MapPicture>();

    public DbSet<AssistantConversation> AssistantConversations => Set<AssistantConversation>();

    public DbSet<AssistantMessage> AssistantMessages => Set<AssistantMessage>();

    public DbSet<AssistantSpend> AssistantSpends => Set<AssistantSpend>();

    public DbSet<SignInTune> SignInTunes => Set<SignInTune>();

    public DbSet<PersonPicture> PersonPictures => Set<PersonPicture>();

    public DbSet<Printer> Printers => Set<Printer>();

    public DbSet<LabelStock> LabelStocks => Set<LabelStock>();

    public DbSet<Customer> Customers => Set<Customer>();

    public DbSet<Invoice> Invoices => Set<Invoice>();

    public DbSet<InvoiceLine> InvoiceLines => Set<InvoiceLine>();

    /// <summary>The nursery's settings, or the defaults if none have been saved.</summary>
    public async Task<NurserySettings> GetNurserySettingsAsync(CancellationToken cancellationToken) =>
        await NurserySettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken) ?? new NurserySettings();

    /// <summary>Whether the owner has left this part of Hortiplanner on. Everything is on until turned off.</summary>
    public async Task<bool> IsOnAsync(NurseryFeature feature, CancellationToken cancellationToken) =>
        !await NurserySettings.AnyAsync(settings => settings.FeaturesOff.Contains(feature), cancellationToken);

    public static void Configure(DbContextOptionsBuilder options, string connectionString) =>
        options.UseNpgsql(WithJitDisabled(connectionString)).UseSnakeCaseNamingConvention();

    /// <summary>
    /// PostgreSQL's JIT compiler often spends longer compiling medium-sized nursery queries than running them.
    /// Turn it off per connection unless the connection string already sets a JIT option.
    /// </summary>
    internal static string WithJitDisabled(string connectionString)
    {
        var builder = new Npgsql.NpgsqlConnectionStringBuilder(connectionString);
        if (string.IsNullOrWhiteSpace(builder.Options))
        {
            builder.Options = "-c jit=off";
        }
        else if (!builder.Options.Contains("jit=", StringComparison.OrdinalIgnoreCase))
        {
            builder.Options = $"{builder.Options} -c jit=off";
        }

        return builder.ConnectionString;
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Names in drop-down lists are unique regardless of capitals.
        modelBuilder.HasPostgresExtension("citext");

        // Short numbers for traceability codes and labels, so they stay easy to read and scan.
        modelBuilder.HasSequence<long>("batch_numbers");
        modelBuilder.HasSequence<long>("container_numbers");
        modelBuilder.HasSequence<long>("place_numbers");

        ConfigureEvents(modelBuilder);
        ConfigureCatalogue(modelBuilder);
        ConfigureInputs(modelBuilder);
        ConfigureSpeciesAndPhotos(modelBuilder);
        ConfigurePlantPhotos(modelBuilder);
        ConfigureSeedStockPhotos(modelBuilder);
        modelBuilder.Entity<SeedPutAway>().Property(e => e.Id).ValueGeneratedNever();
        ConfigureTaxa(modelBuilder);

        ConfigureStock(modelBuilder);
        ConfigureSettings(modelBuilder);
        ConfigureSelling(modelBuilder);
        ConfigureVatRates(modelBuilder);
        ConfigureBatchCosts(modelBuilder);
        ConfigurePotSizeCosts(modelBuilder);

        modelBuilder.Entity<CatalogueChange>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.ChangedAt).HasDefaultValueSql("now()");
            entity.Property(e => e.Changes).HasColumnType("jsonb");
            entity.HasIndex(e => new { e.Entity, e.EntityKey });
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.ChangedBy).OnDelete(DeleteBehavior.Restrict);
        });

        ConfigureReceivedPassports(modelBuilder);
        ConfigureIssuedPassports(modelBuilder);
        ConfigureJobsAndMothers(modelBuilder);
        ConfigureAssistant(modelBuilder);
        ConfigureConsignments(modelBuilder);
        ConfigureRecordCorrections(modelBuilder);
        ConfigureReviewRecords(modelBuilder);
        ConfigureSensors(modelBuilder);
        ConfigurePurchases(modelBuilder);
        ConfigureSeedStock(modelBuilder);
        ConfigureApiTokens(modelBuilder);
        ConfigureEmailDeliveries(modelBuilder);
    }

    private static void ConfigureReceivedPassports(ModelBuilder modelBuilder)
    {
        var passportStatuses = string.Join(", ", Enum.GetNames<ReceivedPassportStatus>().Select(name => $"'{name}'"));

        modelBuilder.Entity<ReceivedPassport>(entity =>
        {
            entity.ToTable("received_passports", table =>
            {
                table.HasCheckConstraint("ck_received_passports_status", $"status IN ({passportStatuses})");
                table.HasCheckConstraint("ck_received_passports_subject", "(batch_id IS NOT NULL) <> (seed_stock_id IS NOT NULL)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Status).HasConversion<string>();
            entity.Property(e => e.CopiedFromLabelConfirmed).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.BatchId);
            entity.HasIndex(e => e.SeedStockId);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Supplier>().WithMany().HasForeignKey(e => e.SupplierId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureSeedStock(ModelBuilder modelBuilder)
    {
        var units = string.Join(", ", Enum.GetNames<SeedStockUnit>().Select(name => $"'{name}'"));
        modelBuilder.Entity<SeedStock>(entity =>
        {
            entity.ToTable("seed_stock", table =>
            {
                table.HasCheckConstraint("ck_seed_stock_unit", $"unit IN ({units})");
                table.HasCheckConstraint("ck_seed_stock_initial_amount", "initial_amount > 0");
                table.HasCheckConstraint("ck_seed_stock_seeds_per_packet", "seeds_per_packet IS NULL OR seeds_per_packet > 0");
                table.HasCheckConstraint("ck_seed_stock_origin_country", "origin_country = '' OR origin_country ~ '^[A-Z]{2}$'");
                table.HasCheckConstraint("ck_seed_stock_own_saved_no_purchase", "NOT (own_saved_seed AND purchase_line_id IS NOT NULL)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Unit).HasConversion<string>();
            entity.Property(e => e.InitialAmount).HasPrecision(10, 3);
            entity.Property(e => e.OwnSavedSeed).HasDefaultValue(false);
            entity.Property(e => e.SupplierPassportAskedNote).HasMaxLength(500);
            entity.Property(e => e.PhytosanitaryCertificateNumber).HasMaxLength(100);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.PurchaseLineId).IsUnique().HasFilter("purchase_line_id IS NOT NULL");
            entity.HasIndex(e => e.PlantId);
            entity.HasIndex(e => e.LocationId);
            entity.HasIndex(e => e.ParentBatchId);
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<PurchaseLine>().WithMany().HasForeignKey(e => e.PurchaseLineId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Supplier>().WithMany().HasForeignKey(e => e.SupplierId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.ParentBatchId).OnDelete(DeleteBehavior.SetNull);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.CreatedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.PhytosanitaryCertificateRecordedBy).OnDelete(DeleteBehavior.Restrict);
        });
        ConfigureSeedStockLedger(modelBuilder);
    }

    private static void ConfigureSeedStockLedger(ModelBuilder modelBuilder)
    {
        var adjustmentKinds = string.Join(", ", Enum.GetNames<SeedStockAdjustmentKind>().Select(name => $"'{name}'"));
        modelBuilder.Entity<SeedStockAdjustment>(entity =>
        {
            entity.ToTable("seed_stock_adjustments", table => table.HasCheckConstraint("ck_seed_stock_adjustments_kind", $"kind IN ({adjustmentKinds})"));
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.Amount).HasPrecision(10, 3);
            entity.Property(e => e.RecordedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.SeedStockId);
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
        });

        var costAnswers = string.Join(", ", Enum.GetNames<CostAnswer>().Select(name => $"'{name}'"));
        modelBuilder.Entity<SeedStockCost>(entity =>
        {
            entity.ToTable("seed_stock_costs", table => table.HasCheckConstraint("ck_seed_stock_costs_answer", $"answer IN ({costAnswers})"));
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Answer).HasConversion<string>();
            entity.Property(e => e.VatBand).HasConversion<string>();
            entity.Property(e => e.AmountPaid).HasPrecision(10, 2);
            entity.Property(e => e.VatRate).HasPrecision(5, 2);
            entity.Property(e => e.VatSaid).HasPrecision(10, 2);
            entity.Property(e => e.NetCost).HasPrecision(10, 2);
            entity.Property(e => e.Vat).HasPrecision(10, 2);
            entity.Property(e => e.RecordedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.SeedStockId);
            entity.HasIndex(e => e.ReplacesId).IsUnique().HasFilter("replaces_id IS NOT NULL");
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<SeedStockCost>().WithMany().HasForeignKey(e => e.ReplacesId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureReviewRecords(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>().Property(user => user.CreatedAt).HasDefaultValueSql("now()");
        modelBuilder.Entity<LegacyCount>(entity =>
        {
            entity.HasKey(count => new { count.EventId, count.ContainerId, count.BatchId });
            entity.HasOne<Event>().WithMany().HasForeignKey(count => count.EventId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureConsignments(ModelBuilder modelBuilder)
    {
        var kinds = string.Join(", ", Enum.GetNames<ConsignmentKind>().Select(name => $"'{name}'"));

        modelBuilder.Entity<Consignment>(entity =>
        {
            entity.ToTable("consignments", table => table.HasCheckConstraint("ck_consignments_kind", $"kind IN ({kinds})"));
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.LatePassportActionNote).HasMaxLength(1000);
            entity.Property(e => e.NotSentReason).HasMaxLength(500);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.Number).IsUnique();
            entity.HasOne<Customer>().WithMany().HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.CreatedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.LatePassportRecordedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.NotSentBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(e => e.Packages).WithOne().HasForeignKey(e => e.ConsignmentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ConsignmentPackage>(entity =>
        {
            entity.ToTable("consignment_packages");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.HasIndex(e => new { e.ConsignmentId, e.Number }).IsUnique();
            entity.HasMany(e => e.Lines).WithOne().HasForeignKey(e => e.PackageId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PackageLine>(entity =>
        {
            entity.ToTable("package_lines", table => table.HasCheckConstraint("ck_package_lines_quantity", "quantity > 0"));
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<InvoiceLine>().WithMany().HasForeignKey(e => e.InvoiceLineId).OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(e => e.InvoiceLineId);
        });

        modelBuilder.Entity<IssuedPassport>().HasOne<ConsignmentPackage>().WithMany().HasForeignKey(e => e.PackageId).OnDelete(DeleteBehavior.Restrict);
    }

    private static void ConfigureRecordCorrections(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<RecordCorrection>(entity =>
        {
            entity.ToTable("record_corrections", table =>
            {
                table.HasCheckConstraint("ck_record_corrections_subject", "num_nonnulls(consignment_id, batch_id, seed_stock_id) = 1");
                table.HasCheckConstraint("ck_record_corrections_date_sent", "consignment_id IS NULL OR (previous_date IS NOT NULL AND new_date IS NOT NULL)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.PreviousNumber).HasMaxLength(100);
            entity.Property(e => e.NewNumber).HasMaxLength(100);
            entity.Property(e => e.Reason).HasMaxLength(500);
            entity.HasIndex(e => e.ConsignmentId);
            entity.HasIndex(e => e.BatchId);
            entity.HasIndex(e => e.SeedStockId);
            entity.HasOne<Consignment>().WithMany().HasForeignKey(e => e.ConsignmentId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.CorrectedBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureSensors(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Sensor>(entity =>
        {
            entity.ToTable("sensors");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            // A stopped sensor's name can be used again.
            entity.HasIndex(e => e.Name).IsUnique().HasFilter("archived_at IS NULL");
            entity.HasIndex(e => e.KeyHash).IsUnique();
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<SensorReading>(entity =>
        {
            entity.ToTable("sensor_readings", table =>
            {
                table.HasCheckConstraint("ck_sensor_readings_temperature", "temperature BETWEEN -50 AND 80");
                table.HasCheckConstraint("ck_sensor_readings_humidity", "humidity BETWEEN 0 AND 100");
                table.HasCheckConstraint("ck_sensor_readings_something", "temperature IS NOT NULL OR humidity IS NOT NULL");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Temperature).HasPrecision(5, 2);
            entity.Property(e => e.Humidity).HasPrecision(5, 2);
            entity.HasIndex(e => new { e.LocationId, e.TakenAt });
            entity.HasIndex(e => new { e.SensorId, e.TakenAt });
            entity.HasOne<Sensor>().WithMany().HasForeignKey(e => e.SensorId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    /// <summary>Records about the service itself: backups, bench stations and what Ask Hortiplanner's questions cost.</summary>
    private static void ConfigureConversations(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AssistantConversation>(entity =>
        {
            entity.ToTable("assistant_conversations");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Title).HasMaxLength(AssistantConversation.TitleLength);
            entity.Property(e => e.AboutKind).HasMaxLength(10);
            entity.Property(e => e.AboutLabel).HasMaxLength(AssistantConversation.AboutLabelLength);
            entity.HasIndex(e => new { e.OwnerId, e.UpdatedAt });
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.OwnerId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AssistantMessage>(entity =>
        {
            entity.ToTable("assistant_messages");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Role).HasMaxLength(10);
            entity.Property(e => e.Text).HasMaxLength(AssistantMessage.LongestText);
            entity.Property(e => e.Sources).HasColumnType("jsonb");
            entity.Property(e => e.Cost).HasPrecision(12, 6);
            entity.Property(e => e.AskedFrom).HasMaxLength(Assistant.AssistantEndpoints.LongestPage);
            entity.HasIndex(e => new { e.ConversationId, e.CreatedAt });
            entity.HasOne<AssistantConversation>().WithMany().HasForeignKey(e => e.ConversationId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureAssistant(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AssistantSpend>(entity =>
        {
            entity.ToTable("assistant_spend");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Cost).HasPrecision(12, 6);
            entity.HasIndex(e => new { e.AskedBy, e.AskedAt });
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.AskedBy).OnDelete(DeleteBehavior.Cascade);
        });

        ConfigureConversations(modelBuilder);

        modelBuilder.Entity<BackupStatus>(entity =>
        {
            entity.ToTable("backup_status");
            entity.Property(e => e.Id).ValueGeneratedNever();
        });

        modelBuilder.Entity<BenchStation>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
        });

        modelBuilder.Entity<SignInTune>(entity =>
        {
            entity.ToTable("sign_in_tune");
            entity.HasKey(e => e.UserId);
            entity.HasOne<AppUser>().WithOne().HasForeignKey<SignInTune>(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PersonPicture>(entity =>
        {
            entity.ToTable("person_picture");
            entity.HasKey(e => e.UserId);
            entity.Property(e => e.Source).HasConversion<string>();
            entity.HasOne<AppUser>().WithOne().HasForeignKey<PersonPicture>(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureJobsAndMothers(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<NurseryJob>(entity =>
        {
            entity.ToTable("jobs", table =>
            {
                table.HasCheckConstraint("ck_jobs_every_days", "every_days BETWEEN 1 AND 365");
                table.HasCheckConstraint("ck_jobs_yearly", "(yearly_month IS NULL AND yearly_day IS NULL) OR (yearly_month BETWEEN 1 AND 12 AND yearly_day BETWEEN 1 AND 31)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.OwnerOnly).HasDefaultValue(false);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<MotherPlant>(entity =>
        {
            entity.ToTable("mother_plants");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            // A mother no longer used gives up her name.
            entity.HasIndex(e => new { e.PlantId, e.Name }).IsUnique().HasFilter("archived_at IS NULL");
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
        });

        // Each batch of cuttings from a mother has its own number.
        modelBuilder.Entity<Batch>(entity =>
        {
            entity.HasOne<MotherPlant>().WithMany().HasForeignKey(e => e.MotherPlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(e => new { e.MotherPlantId, e.CuttingsRound }).IsUnique();
        });

        modelBuilder.Entity<NurseryJobDone>(entity =>
        {
            entity.ToTable("jobs_done");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => new { e.JobId, e.DoneOn }).IsUnique();
            entity.HasOne<NurseryJob>().WithMany().HasForeignKey(e => e.JobId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.DoneBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureIssuedPassports(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<IssuedPassport>(entity =>
        {
            entity.ToTable("issued_passports", table =>
            {
                table.HasCheckConstraint("ck_issued_passports_quantity", "quantity > 0");
                table.HasCheckConstraint("ck_issued_passports_part_d", "part_d ~ '^[A-Z]{2}$'");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.MissingReceivedPassportConfirmed).HasDefaultValue(false);
            entity.Property(e => e.VoidReason).HasMaxLength(500);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.BatchId);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Customer>().WithMany().HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.Restrict);
            // One examination of a tray stands behind each of its batches in a package.
            entity.HasOne<Event>().WithMany().HasForeignKey(e => e.ExaminationEventId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.IssuedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.VoidedBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigurePurchases(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Purchase>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasOne<Supplier>().WithMany().HasForeignKey(e => e.SupplierId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.VoidedBy).OnDelete(DeleteBehavior.Restrict);
            entity.Property(e => e.VoidReason).HasMaxLength(500);
            // A purchase is corrected once: a second correction starts from the corrected one.
            entity.HasOne<Purchase>().WithMany().HasForeignKey(e => e.ReplacesPurchaseId).OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(e => e.ReplacesPurchaseId).IsUnique().HasFilter("replaces_purchase_id IS NOT NULL");
        });

        modelBuilder.Entity<TillTaking>(entity =>
        {
            entity.ToTable(table => table.HasCheckConstraint("ck_till_takings_amount", "amount >= 0"));
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Amount).HasPrecision(10, 2);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.TakenOn).IsUnique().HasFilter("voided_at IS NULL");
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PurchaseReceipt>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.PurchaseId);
            entity.HasOne<Purchase>().WithMany().HasForeignKey(e => e.PurchaseId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UploadedBy).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PurchaseLine>(entity =>
        {
            entity.HasOne<PotSize>().WithMany().HasForeignKey(e => e.StockPotSizeId).OnDelete(DeleteBehavior.Restrict);
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_purchase_lines_net_cost", "net_cost >= 0");
                table.HasCheckConstraint("ck_purchase_lines_vat", "vat >= 0");
                table.HasCheckConstraint("ck_purchase_lines_pots",
                    "(stock_pot_size_id IS NULL AND pot_count_id IS NULL AND pots_received IS NULL) OR " +
                    "(stock_pot_size_id IS NOT NULL AND kind = 'Sundries' AND NOT not_for_nursery AND " +
                    "((pot_count_id IS NULL AND pots_received IS NULL) OR (pot_count_id IS NOT NULL AND pots_received IS NOT NULL AND pots_received > 0)))");
                table.HasCheckConstraint("ck_purchase_lines_kind", "kind IN ('Seed', 'Plants', 'Sundries')");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.NetCost).HasPrecision(10, 2);
            entity.Property(e => e.Vat).HasPrecision(10, 2);
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.HasOne<Purchase>().WithMany(e => e.Lines).HasForeignKey(e => e.PurchaseId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigurePrinting(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LabelStock>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique();
            entity.Property(e => e.Form).HasConversion<string>();
            entity.Property(e => e.MediaType).HasConversion<string>();
            entity.Property(e => e.PrintMethod).HasConversion<string>();
            entity.Property(e => e.GapMm).HasPrecision(5, 2);
        });

        modelBuilder.Entity<Printer>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique();
            entity.Property(e => e.Language).HasConversion<string>();
            entity.Property(e => e.PrintMethod).HasConversion<string>();
            entity.Property(e => e.MediaType).HasConversion<string>();
            entity.Property(e => e.AfterPrinting).HasConversion<string>();
            entity.Property(e => e.GapMm).HasPrecision(5, 2);
            entity.Property(e => e.OffsetXMm).HasPrecision(5, 2).HasDefaultValue(0m);
            entity.Property(e => e.OffsetYMm).HasPrecision(5, 2).HasDefaultValue(0m);
            entity.Property(e => e.Rotation).HasDefaultValue(0);
            entity.Property(e => e.MaxWidthMm).HasDefaultValue(104);
            entity.HasOne<LabelStock>().WithMany().HasForeignKey(e => e.LoadedStockId).OnDelete(DeleteBehavior.SetNull);
        });
    }

    private static void ConfigureSettings(ModelBuilder modelBuilder)
    {
        ConfigurePrinting(modelBuilder);

        modelBuilder.Entity<ExternalSignInSetting>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.ToTable(table => table.HasCheckConstraint("ck_external_sign_in_settings_single", "id = 1"));
        });

        modelBuilder.Entity<MapPicture>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.ToTable(table => table.HasCheckConstraint("ck_map_pictures_single", "id = 1"));
        });

        modelBuilder.Entity<NurserySettings>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.SignInLevel).HasConversion<string>();
            entity.Property(e => e.LabelStyles).HasColumnType("jsonb");
            entity.Property(e => e.AssistantShareBusinessData).HasDefaultValue(false);
            entity.PrimitiveCollection(e => e.FeaturesOff).ElementType().HasConversion<string>();
            entity.Property(e => e.EmailSmtpHost).HasMaxLength(255);
            entity.Property(e => e.EmailSmtpSecurity).HasMaxLength(20);
            entity.Property(e => e.EmailSmtpUsername).HasMaxLength(255);
            entity.Property(e => e.EmailFromAddress).HasMaxLength(255);
            entity.Property(e => e.EmailFromName).HasMaxLength(120);
            entity.Property(e => e.EmailDigestFrequency).HasMaxLength(16);
            entity.Property(e => e.EmailDigestRecipients).HasMaxLength(1000);
            entity.Property(e => e.PaymentDetails).HasMaxLength(1000);
            entity.Property(e => e.PassportAuthorisationStatus).HasMaxLength(30);
            entity.Property(e => e.ComplianceDeclarations).HasColumnType("jsonb").HasDefaultValueSql("'{}'::jsonb");
            entity.Property(e => e.DetailsVersion).HasDefaultValue(0);
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_nursery_settings_single", "id = 1");
                table.HasCheckConstraint("ck_nursery_settings_email_smtp_port", "email_smtp_port IS NULL OR (email_smtp_port BETWEEN 1 AND 65535)");
                table.HasCheckConstraint("ck_nursery_settings_email_smtp_security", "email_smtp_security IS NULL OR email_smtp_security IN ('StartTls', 'SslOnConnect', 'None')");
                table.HasCheckConstraint("ck_nursery_settings_email_digest_frequency", "email_digest_frequency IS NULL OR email_digest_frequency IN ('Daily', 'Weekly')");
                table.HasCheckConstraint("ck_nursery_settings_passport_auth", "passport_authorisation_status IS NULL OR passport_authorisation_status IN ('Yes', 'NotYet', 'NotSure')");
            });
        });
    }

    private static void ConfigurePotSizeCosts(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<PotSizeCost>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_pot_size_costs_cost_each", "cost_each IS NULL OR (cost_each > 0 AND cost_each < 1000)");
                table.HasCheckConstraint("ck_pot_size_costs_vat_rate", "vat_rate >= 0 AND vat_rate <= 100");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CostEach).HasPrecision(8, 2);
            entity.Property(e => e.VatRate).HasPrecision(5, 2);
            entity.Property(e => e.SetAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => new { e.PotSizeId, e.From });
            entity.HasOne<PotSize>().WithMany().HasForeignKey(e => e.PotSizeId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.SetBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureBatchCosts(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<BatchCost>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_batch_costs_amount", "amount_paid IS NULL OR (amount_paid > 0 AND amount_paid < 100000)");
                table.HasCheckConstraint("ck_batch_costs_vat_rate", "vat_rate IS NULL OR (vat_rate >= 0 AND vat_rate <= 100)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.Answer).HasConversion<string>();
            entity.Property(e => e.VatBand).HasConversion<string>();
            entity.Property(e => e.AmountPaid).HasPrecision(10, 2);
            entity.Property(e => e.VatRate).HasPrecision(5, 2);
            entity.Property(e => e.NetCost).HasPrecision(10, 2);
            entity.Property(e => e.Vat).HasPrecision(10, 2);
            entity.Property(e => e.Note).HasMaxLength(200);
            entity.Property(e => e.RecordedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.BatchId);
            // An entry is replaced at most once, so a batch has one answer standing for its seed or plants.
            entity.HasIndex(e => e.ReplacesId).IsUnique();
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<BatchCost>().WithMany().HasForeignKey(e => e.ReplacesId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureVatRates(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<VatRateChange>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Band).HasConversion<string>();
            entity.Property(e => e.Percent).HasPrecision(5, 2);
            entity.Property(e => e.SetAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => new { e.Band, e.From });
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.SetBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureSelling(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique().HasFilter("archived_at IS NULL");
        });

        modelBuilder.Entity<Invoice>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.SellerPaymentDetails).HasMaxLength(1000);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.Number).IsUnique();
            entity.HasIndex(e => e.CreditsInvoiceId).IsUnique();
            entity.HasIndex(e => e.CustomerId);
            entity.HasOne<Customer>().WithMany().HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Invoice>().WithOne().HasForeignKey<Invoice>(e => e.CreditsInvoiceId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Event>().WithMany().HasForeignKey(e => e.SoldEventId).OnDelete(DeleteBehavior.Restrict);
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_invoices_number", "number > 0");
                table.HasCheckConstraint("ck_invoices_credit", "(kind = 'CreditNote') = (credits_invoice_id IS NOT NULL)");
            });
        });

        modelBuilder.Entity<InvoiceLine>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.UnitPrice).HasPrecision(12, 2);
            entity.Property(e => e.VatRate).HasPrecision(5, 2);
            entity.HasIndex(e => new { e.InvoiceId, e.Position }).IsUnique();
            entity.HasOne<Invoice>().WithMany(e => e.Lines).HasForeignKey(e => e.InvoiceId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_invoice_lines_quantity", "quantity > 0");
                table.HasCheckConstraint("ck_invoice_lines_price", "unit_price >= 0");
                table.HasCheckConstraint("ck_invoice_lines_vat", "vat_rate >= 0 AND vat_rate <= 100");
            });
        });
    }

    private static void ConfigureStock(ModelBuilder modelBuilder)
    {
        var batchSources = string.Join(", ", Enum.GetNames<BatchSource>().Select(name => $"'{name}'"));

        ConfigureBatch(modelBuilder, batchSources);

        var containerKinds = string.Join(", ", Enum.GetNames<ContainerKind>().Select(name => $"'{name}'"));

        modelBuilder.Entity<Container>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_containers_kind", $"kind IN ({containerKinds})");
                table.HasCheckConstraint("ck_containers_trays", "trays IS NULL OR (trays BETWEEN 0.5 AND 99 AND trays * 2 = floor(trays * 2))");
                table.HasCheckConstraint("ck_containers_cells_per_tray", "cells_per_tray IS NULL OR cells_per_tray BETWEEN 2 AND 1000");
                table.HasCheckConstraint("ck_containers_cells_used", "cells_used IS NULL OR (cells_used BETWEEN 1 AND 100000 AND cells_per_tray IS NOT NULL)");
                table.HasCheckConstraint("ck_containers_layout", "(trays IS NULL AND cells_per_tray IS NULL) OR (kind = 'Tray' AND trays IS NOT NULL)");
            });
            entity.Property(e => e.Trays).HasPrecision(4, 1);
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.LabelCode).HasColumnType("citext");
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.LabelCode).IsUnique();
        });

        modelBuilder.Entity<EventLine>(entity =>
        {
            entity.HasKey(e => new { e.EventId, e.ContainerId, e.BatchId });
            entity.HasIndex(e => new { e.ContainerId, e.BatchId });
            entity.HasOne<Event>().WithMany(e => e.Lines).HasForeignKey(e => e.EventId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CountAdjustment>(entity =>
        {
            entity.HasKey(e => new { e.EventId, e.ContainerId, e.BatchId, e.CountEventId });
            entity.HasIndex(e => new { e.ContainerId, e.BatchId });
            entity.HasIndex(e => e.CountEventId);
            entity.HasOne<Event>().WithMany(e => e.Adjustments).HasForeignKey(e => e.EventId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Event>().WithMany().HasForeignKey(e => e.CountEventId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureSpeciesAndPhotos(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SpeciesDetails>(entity =>
        {
            entity.HasKey(e => e.SpeciesId);
            entity.HasOne<Species>().WithOne().HasForeignKey<SpeciesDetails>(e => e.SpeciesId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PlantNote>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.PlantId);
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.AddedBy).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CatalogueEntryPhoto>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Entry).HasConversion<string>();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => new { e.Entry, e.EntryId });
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UploadedBy).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Species>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.ScientificName).HasColumnType("citext");
            entity.HasIndex(e => e.ScientificName).IsUnique();
            entity.HasOne<Taxon>().WithMany().HasForeignKey(e => e.TaxonId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<SpeciesPhoto>(entity =>
        {
            entity.HasKey(e => e.SpeciesId);
            entity.HasOne<Species>().WithOne().HasForeignKey<SpeciesPhoto>(e => e.SpeciesId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<SpeciesSearch>(entity => entity.HasKey(e => e.Query));

        modelBuilder.Entity<BatchPhoto>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.Stage).HasConversion<string>();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.BatchId);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UploadedBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureTaxa(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<Taxon>(entity =>
        {
            entity.ToTable("taxa");
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Rank).HasMaxLength(20);
            entity.Property(e => e.ScientificName).HasMaxLength(200);
            entity.Property(e => e.CommonName).HasMaxLength(200);
            entity.HasIndex(e => e.GbifKey).IsUnique();
            entity.HasOne<Taxon>().WithMany().HasForeignKey(e => e.ParentId).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureSeedStockPhotos(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<SeedStockPhoto>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.SeedStockId);
            entity.HasIndex(e => new { e.SeedStockId, e.IsMain }).IsUnique().HasFilter("is_main").HasDatabaseName("ix_seed_stock_photos_one_main");
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UploadedBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigurePlantPhotos(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<PlantPhoto>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.Caption).HasMaxLength(PlantPhoto.CaptionLength);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.PlantId);
            entity.HasIndex(e => new { e.PlantId, e.IsMain }).IsUnique().HasFilter("is_main").HasDatabaseName("ix_plant_photos_one_main");
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UploadedBy).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureInputs(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Consumable>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique().HasFilter("NOT archived");
            entity.HasIndex(e => e.PurchaseLineId).IsUnique();
            entity.HasOne<PurchaseLine>().WithMany().HasForeignKey(e => e.PurchaseLineId).OnDelete(DeleteBehavior.Restrict);
            entity.Property(e => e.Quantity).HasPrecision(12, 3);
            entity.ToTable(table => table.HasCheckConstraint("ck_consumables_quantity", "quantity >= 0"));
        });

        modelBuilder.Entity<InputUse>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Quantity).HasPrecision(12, 3);
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_input_uses_source", "num_nonnulls(consumable_id, pot_size_id) = 1");
                table.HasCheckConstraint("ck_input_uses_quantity", "quantity > 0 AND (pot_size_id IS NULL OR quantity = trunc(quantity))");
            });
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Consumable>().WithMany().HasForeignKey(e => e.ConsumableId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<PotSize>().WithMany().HasForeignKey(e => e.PotSizeId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UndoneBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureCatalogue(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Plant>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CommonName).HasColumnType("citext");
            entity.Property(e => e.Variety).HasColumnType("citext");
            entity.Property(e => e.VatBand).HasConversion<string>();
            entity.HasIndex(e => new { e.CommonName, e.Variety }).IsUnique().AreNullsDistinct(false).HasFilter("archived_at IS NULL");
            entity.HasOne<Species>().WithMany().HasForeignKey(e => e.SpeciesId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PotSize>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique().HasFilter("archived_at IS NULL");
        });

        modelBuilder.Entity<PlantPrice>(entity =>
        {
            entity.ToTable(table => table.HasCheckConstraint("ck_plant_prices_price", "price >= 0"));
            entity.HasKey(e => new { e.PlantId, e.PotSizeId });
            entity.Property(e => e.Price).HasPrecision(10, 2);
            entity.HasOne<Plant>().WithMany(e => e.Prices).HasForeignKey(e => e.PlantId);
            entity.HasOne<PotSize>().WithMany().HasForeignKey(e => e.PotSizeId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Supplier>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.HasIndex(e => e.Name).IsUnique().HasFilter("archived_at IS NULL");
        });

        var locationKinds = string.Join(", ", Enum.GetNames<LocationKind>().Select(name => $"'{name}'"));

        modelBuilder.Entity<Location>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_locations_kind", $"kind IN ({locationKinds})");
                table.HasCheckConstraint(
                    "ck_locations_parent",
                    $"(kind = '{nameof(LocationKind.Site)}') = (parent_id IS NULL)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasColumnType("citext");
            entity.Property(e => e.Kind).HasConversion<string>();
            entity.Property(e => e.Outline).HasColumnType("jsonb");
            entity.Property(e => e.PictureOutline).HasColumnType("jsonb");
            entity.Property(e => e.LabelCode)
                .HasDefaultValueSql("'P' || lpad(nextval('place_numbers')::text, 4, '0')")
                .ValueGeneratedOnAdd();
            entity.HasIndex(e => e.LabelCode).IsUnique();
            entity.HasIndex(e => new { e.ParentId, e.Name }).IsUnique().AreNullsDistinct(false).HasFilter("archived_at IS NULL");
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.ParentId).OnDelete(DeleteBehavior.Restrict);
        });

        ConfigureSupplierLogo(modelBuilder);
        ConfigureLocationHistory(modelBuilder);
    }

    private static void ConfigureApiTokens(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<ApiToken>(entity =>
        {
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Name).HasMaxLength(ApiToken.MaxNameLength);
            entity.Property(e => e.TokenPrefix).HasMaxLength(ApiToken.MaxPrefixLength);
            entity.Property(e => e.TokenHash).HasMaxLength(ApiToken.HashLength);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.TokenHash).IsUnique();
            entity.HasIndex(e => e.UserId);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
        });

    private static void ConfigureEmailDeliveries(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<EmailDelivery>(entity =>
        {
            entity.ToTable("email_deliveries", table =>
            {
                table.HasCheckConstraint("ck_email_deliveries_kind", "kind IN ('Test', 'InspectionReadiness', 'AlertDigest', 'PlantHealthHold')");
                table.HasCheckConstraint("ck_email_deliveries_status", "status IN ('Sent', 'Failed')");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Kind).HasMaxLength(32);
            entity.Property(e => e.Recipients).HasMaxLength(1000);
            entity.Property(e => e.Subject).HasMaxLength(300);
            entity.Property(e => e.Status).HasMaxLength(16);
            entity.Property(e => e.ErrorSummary).HasMaxLength(500);
            entity.Property(e => e.SentAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.SentAt);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.SentBy).OnDelete(DeleteBehavior.SetNull);
        });

    private static void ConfigureSupplierLogo(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<SupplierLogo>(entity =>
        {
            entity.HasKey(e => e.SupplierId);
            entity.Property(e => e.SupplierId).ValueGeneratedNever();
            entity.Property(e => e.ContentType).HasMaxLength(64);
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("now()").ValueGeneratedOnAdd();
            entity.HasOne<Supplier>().WithOne().HasForeignKey<SupplierLogo>(e => e.SupplierId).OnDelete(DeleteBehavior.Cascade);
        });

    private static void ConfigureBatch(ModelBuilder modelBuilder, string batchSources)
    {
        var batchPurposes = string.Join(", ", Enum.GetNames<BatchPurpose>().Select(name => $"'{name}'"));

        modelBuilder.Entity<Batch>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_batches_source", $"source IN ({batchSources})");
                table.HasCheckConstraint("ck_batches_purpose", $"purpose IN ({batchPurposes})");
                table.HasCheckConstraint("ck_batches_origin_country", "origin_country ~ '^[A-Z]{2}$'");
                table.HasCheckConstraint("ck_batches_single_acquisition", "NOT (purchase_line_id IS NOT NULL AND seed_stock_id IS NOT NULL)");
                table.HasCheckConstraint("ck_batches_seed_stock_used", "seed_stock_used IS NULL OR seed_stock_used > 0");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.TraceabilityCode).HasColumnType("citext");
            entity.Property(e => e.Source).HasConversion<string>();
            entity.Property(e => e.Purpose).HasConversion<string>().HasDefaultValue(BatchPurpose.ForSale);
            entity.Property(e => e.SownAs).HasConversion<string>();
            entity.Property(e => e.PacketShare).HasConversion<string>();
            entity.Property(e => e.SownAmount).HasPrecision(10, 3);
            entity.Property(e => e.SeedStockUsed).HasPrecision(10, 3);
            entity.Property(e => e.SupplierPassportAskedNote).HasMaxLength(500);
            entity.Property(e => e.PhytosanitaryCertificateNumber).HasMaxLength(100);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
            entity.HasIndex(e => e.TraceabilityCode).IsUnique();
            entity.HasIndex(e => e.SeedStockId);
            entity.HasOne<Plant>().WithMany().HasForeignKey(e => e.PlantId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Supplier>().WithMany().HasForeignKey(e => e.SupplierId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Batch>().WithMany().HasForeignKey(e => e.ParentBatchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<PurchaseLine>().WithMany().HasForeignKey(e => e.PurchaseLineId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<SeedStock>().WithMany().HasForeignKey(e => e.SeedStockId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.PhytosanitaryCertificateRecordedBy).OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureLocationHistory(ModelBuilder modelBuilder) =>
        modelBuilder.Entity<LocationChange>(entity =>
        {
            entity.Property(change => change.PreviousKind).HasConversion<string>();
            entity.HasIndex(change => new { change.LocationId, change.EffectiveAt });
            entity.HasOne<Location>().WithMany().HasForeignKey(change => change.LocationId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Location>().WithMany().HasForeignKey(change => change.PreviousParentId).OnDelete(DeleteBehavior.Restrict);
        });

    private static void ConfigureEvents(ModelBuilder modelBuilder)
    {
        var eventTypes = string.Join(", ", Enum.GetNames<EventType>().Select(name => $"'{name}'"));

        modelBuilder.Entity<Event>(entity =>
        {
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("ck_events_type", $"type IN ({eventTypes})");
                table.HasCheckConstraint(
                    "ck_events_correction",
                    $"(type = '{nameof(EventType.Corrected)}') = (corrects_event_id IS NOT NULL)");
            });
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.RecordedAt).HasDefaultValueSql("now()");
            entity.Property(e => e.Payload).HasColumnType("jsonb");
            entity.HasOne<AppUser>().WithMany().HasForeignKey(e => e.RecordedBy).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Container>().WithMany().HasForeignKey(e => e.ContainerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Location>().WithMany().HasForeignKey(e => e.LocationId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<PotSize>().WithMany().HasForeignKey(e => e.PotSizeId).OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(e => new { e.RecordedBy, e.RecordedAt, e.Id })
                .IsDescending(false, true, true)
                .HasDatabaseName("ix_events_recorded_by_recorded_at_id");
            entity.HasIndex(e => new { e.RecordedAt, e.Id })
                .IsDescending(true, true)
                .HasDatabaseName("ix_events_recorded_at_id");

            // One-to-one, so an event can be reversed only once and counts cannot be adjusted twice.
            entity.HasOne<Event>()
                .WithOne()
                .HasForeignKey<Event>(e => e.CorrectsEventId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
