import { byContainer } from "./places";
import type { ProductionRow } from "./production";
import { isActiveSeedStock, type SeedStockItem } from "./seedStock";
import type { Schemas } from "./types";

export type BatchOrigin =
  "seed-stock" | "invoice" | "cuttings" | "already-growing";

export interface StartableInvoiceLine {
  purchaseId: string;
  purchaseLineId: string;
  supplierId: string;
  supplierName: string;
  purchasedOn: string;
  reference: string | null;
  description: string;
  quantity: number;
  kind: "Plants" | "Seed";
  batchCount: number;
  seedStockId: string | null;
}

export interface ExtractedInvoiceLines {
  unstartedPlantLines: StartableInvoiceLine[];
  startedPlantLines: StartableInvoiceLine[];
  seedLines: StartableInvoiceLine[];
}

export interface LifecycleBenchCounts {
  buyingWaitingCount: number;
  loggedInvoiceCount: number;
  seedStoreCount: number;
  uncertainSeedCount: number;
  growingTrayCount: number;
  readyTrayCount: number;
}

function compareInvoiceLines(
  a: StartableInvoiceLine,
  b: StartableInvoiceLine,
): number {
  return (
    b.purchasedOn.localeCompare(a.purchasedOn) ||
    a.supplierName.localeCompare(b.supplierName, "en-GB") ||
    a.description.localeCompare(b.description, "en-GB")
  );
}

function tokensOf(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function matchesAllTokens(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const lower = haystack.toLowerCase();
  return tokens.every((token) => lower.includes(token));
}

/**
 * Extracts startable supplier invoice lines from active purchases, excluding Sundries.
 * When activeSeedStock is supplied, Seed lines are limited to lines whose seed stock is still held or partly sown.
 */
export function extractStartableInvoiceLines(
  purchases: readonly Schemas["PurchaseResponse"][] | null | undefined,
  activeSeedStock?: readonly SeedStockItem[] | null,
): ExtractedInvoiceLines {
  const unstartedPlantLines: StartableInvoiceLine[] = [];
  const startedPlantLines: StartableInvoiceLine[] = [];
  const seedLines: StartableInvoiceLine[] = [];

  if (!Array.isArray(purchases)) {
    return { unstartedPlantLines, startedPlantLines, seedLines };
  }

  const activeStockIds = Array.isArray(activeSeedStock)
    ? new Set(
        activeSeedStock
          .filter((item) => isActiveSeedStock(item))
          .map((item) => item.id),
      )
    : null;

  for (const purchase of purchases) {
    if (!purchase || purchase.voided || !Array.isArray(purchase.lines)) {
      continue;
    }

    for (const line of purchase.lines) {
      if (!line || line.kind === "Sundries") {
        continue;
      }

      const rawQuantity = Number(line.quantity);
      const quantity =
        Number.isFinite(rawQuantity) && rawQuantity > 0
          ? Math.round(rawQuantity)
          : 1;
      const batchCount = Number(line.batchCount ?? 0);
      const safeBatchCount = Number.isFinite(batchCount) ? batchCount : 0;

      if (line.kind === "Plants") {
        const entry: StartableInvoiceLine = {
          purchaseId: purchase.id,
          purchaseLineId: line.id,
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
          purchasedOn: purchase.purchasedOn,
          reference: purchase.reference ?? null,
          description: line.description,
          quantity,
          kind: "Plants",
          batchCount: safeBatchCount,
          seedStockId: null,
        };
        if (safeBatchCount === 0) {
          unstartedPlantLines.push(entry);
        } else {
          startedPlantLines.push(entry);
        }
      } else if (line.kind === "Seed" && line.seedStockId) {
        if (activeStockIds && !activeStockIds.has(line.seedStockId)) {
          continue;
        }
        seedLines.push({
          purchaseId: purchase.id,
          purchaseLineId: line.id,
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
          purchasedOn: purchase.purchasedOn,
          reference: purchase.reference ?? null,
          description: line.description,
          quantity,
          kind: "Seed",
          batchCount: safeBatchCount,
          seedStockId: line.seedStockId,
        });
      }
    }
  }

  unstartedPlantLines.sort(compareInvoiceLines);
  startedPlantLines.sort(compareInvoiceLines);
  seedLines.sort(compareInvoiceLines);

  return { unstartedPlantLines, startedPlantLines, seedLines };
}

/** Filters invoice lines by supplier name, invoice reference, line description, or purchase date. */
export function filterInvoiceLines(
  lines: readonly StartableInvoiceLine[],
  query: string,
): StartableInvoiceLine[] {
  if (!Array.isArray(lines)) return [];
  const tokens = tokensOf(query);
  if (tokens.length === 0) return [...lines];

  return lines.filter((line) =>
    matchesAllTokens(
      [line.supplierName, line.reference, line.description, line.purchasedOn]
        .filter(Boolean)
        .join(" "),
      tokens,
    ),
  );
}

/** Filters active seed stock packets by plant name, botanical name, description, supplier, lot, or location. */
export function filterActiveSeedStock(
  items: readonly SeedStockItem[] | null | undefined,
  query: string,
): SeedStockItem[] {
  if (!Array.isArray(items)) return [];
  const tokens = tokensOf(query);

  return items
    .filter((item) => isActiveSeedStock(item))
    .filter((item) =>
      matchesAllTokens(
        [
          item.plantName,
          item.botanicalName,
          item.description,
          item.supplierName,
          item.sourceReference,
          item.locationPath,
          item.locationName,
        ]
          .filter(Boolean)
          .join(" "),
        tokens,
      ),
    )
    .sort((a, b) => {
      const aMatched = a.plantId ? 0 : 1;
      const bMatched = b.plantId ? 0 : 1;
      if (aMatched !== bMatched) return aMatched - bMatched;
      return (a.plantName ?? a.description).localeCompare(
        b.plantName ?? b.description,
        "en-GB",
      );
    });
}

/**
 * Tidies a supplier invoice or seed-packet line description into a plant search term
 * by stripping container sizes, pack counts, nursery stock words, and optional cultivar quotes.
 */
export function cleanInvoiceDescriptionForPlantSearch(
  description: string,
): string {
  const original = description.trim();
  if (!original) return "";

  let cleaned = original
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(?:PPP|PLANT\s+PASSPORT)\b[\s:.-].*$/i, " ")
    .replace(/^\s*[A-Z]{2,8}[-/\s]?\d{1,5}[A-Z]?\b[\s:-]*/g, " ")
    .replace(/\btray(?:s)?\s+of\s+\d+\b/gi, " ")
    .replace(/\bx\s*\d+\b/gi, " ")
    .replace(/\b\d+\s*x\b/gi, " ")
    .replace(/\b\d+(?:\.\d+)?\s*(?:cm|mm|l|litre|litres|ml|g|kg)\b/gi, " ")
    .replace(/\bp\d+\b/gi, " ")
    .replace(
      /\b\d+\s*(?:plugs?|liners?|packets?|pkts?|seeds?|trays?|pots?|cells?)\b/gi,
      " ",
    )
    .replace(
      /\b(?:plug plants?|young plants?|rooted cuttings?|bare roots?|plugs?|liners?|packets?|pkts?|seeds?|trays?)\b/gi,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();

  const withoutQuotes = cleaned
    .replace(
      /['"\u2018\u2019\u201c\u201d][^'"\u2018\u2019\u201c\u201d]+['"\u2018\u2019\u201c\u201d]/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();

  if (withoutQuotes.length >= 3) {
    cleaned = withoutQuotes;
  } else {
    cleaned = cleaned
      .replace(/['"\u2018\u2019\u201c\u201d]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // "Cosmos Sonata White, 100 seeds" leaves a comma behind once the seeds are gone.
  return cleaned.replace(/^[\s,;:·–-]+|[\s,;:·–-]+$/g, "") || original;
}

/**
 * Computes live stage counts for the Record work Lifecycle Bench strip.
 * Zeroes out purchase figures whenever isOwner is false so staff and bench views never surface buying data.
 */
export function computeLifecycleBenchCounts(options: {
  purchases?: readonly Schemas["PurchaseResponse"][] | null;
  seedStock?: readonly SeedStockItem[] | null;
  productionRows?: readonly ProductionRow[] | null;
  isOwner: boolean;
}): LifecycleBenchCounts {
  let buyingWaitingCount = 0;
  let loggedInvoiceCount = 0;

  if (options.isOwner && Array.isArray(options.purchases)) {
    const activePurchases = options.purchases.filter(
      (purchase) => purchase && !purchase.voided,
    );
    loggedInvoiceCount = activePurchases.length;
    buyingWaitingCount =
      extractStartableInvoiceLines(activePurchases).unstartedPlantLines.length;
  }

  const activeSeeds = Array.isArray(options.seedStock)
    ? options.seedStock.filter((item) => isActiveSeedStock(item))
    : [];
  const seedStoreCount = activeSeeds.length;
  const uncertainSeedCount = activeSeeds.filter(
    (item) => item.remainingUncertain,
  ).length;

  const productionRows = Array.isArray(options.productionRows)
    ? options.productionRows
    : [];
  const trays = byContainer(productionRows);
  let growingTrayCount = 0;
  let readyTrayCount = 0;

  for (const lines of trays) {
    const isForSale = lines.every(
      (line) => !line.purpose || line.purpose === "ForSale",
    );
    if (lines[0]?.stage === "Ready" && isForSale) {
      readyTrayCount += 1;
    } else {
      growingTrayCount += 1;
    }
  }

  return {
    buyingWaitingCount,
    loggedInvoiceCount,
    seedStoreCount,
    uncertainSeedCount,
    growingTrayCount,
    readyTrayCount,
  };
}
