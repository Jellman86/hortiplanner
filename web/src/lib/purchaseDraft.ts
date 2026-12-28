import type { ReadNotice } from "./invoiceDraft";
import type { Schemas } from "./types";

export interface SavedPurchaseLine {
  key: string;
  replacesLineId: string | null;
  batchCount: number;
  description: string;
  quantity: string;
  net: string;
  vatRate: number;
  vat: string;
  vatTyped: boolean;
  kind: Schemas["PurchaseLineKind"];
  notForNursery?: boolean;
  unsureReason: string | null;
  kindSuggested?: boolean;
  seedDetails?: Schemas["DraftSeedDetails"] | null;
  seedStockDescription?: string;
  plantId?: string;
  plantMatches?: readonly Schemas["MatchedPlant"][];
  suggestedCommonName?: string | null;
  suggestedVariety?: string | null;
  suggestedCategory?: string | null;
  suggestedVatBand?: Schemas["VatBand"] | null;
  seedEdited?: boolean;
}

export interface PurchaseDraft {
  version: 2;
  userId: string;
  purchaseStep: 1 | 2 | 3;
  supplierId: string;
  purchasedOn: string;
  reference: string;
  unmatchedSupplierName: string;
  filledFromInvoice: boolean;
  readOutcome: ReadNotice | null;
  invoiceTotals: Schemas["InvoiceTotals"] | null;
  lines: SavedPurchaseLine[];
}

const legacyDraftKey = "hortiplanner.purchase.draft";
const draftKeyPrefix = "hortiplanner.purchase.draft:";

// Kept per person in module memory so moving to another screen and coming back keeps only their attached file.
const keptPendingFiles = new Map<string, File>();

function keyForUser(userId: string): string {
  return `${draftKeyPrefix}${userId}`;
}

export function keepPendingInvoiceFile(
  userId: string | null | undefined,
  file: File | null,
): void {
  if (!userId) return;
  if (file) {
    keptPendingFiles.set(userId, file);
  } else {
    keptPendingFiles.delete(userId);
  }
}

export function getKeptPendingInvoiceFile(
  userId: string | null | undefined,
): File | null {
  if (!userId) return null;
  return keptPendingFiles.get(userId) ?? null;
}

export function readPurchaseDraft(
  userId: string | null | undefined,
): PurchaseDraft | null {
  if (!userId) return null;
  try {
    sessionStorage.removeItem(legacyDraftKey);
    const raw = sessionStorage.getItem(keyForUser(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PurchaseDraft>;
    if (
      !parsed ||
      parsed.version !== 2 ||
      parsed.userId !== userId ||
      !Array.isArray(parsed.lines)
    ) {
      return null;
    }
    const meaningful =
      Boolean(parsed.supplierId) ||
      Boolean(parsed.reference?.trim()) ||
      Boolean(parsed.unmatchedSupplierName?.trim()) ||
      Boolean(parsed.filledFromInvoice) ||
      parsed.lines.some(
        (line) =>
          Boolean(line.description?.trim()) ||
          Boolean(line.net?.trim()) ||
          Boolean(line.quantity?.trim()),
      );
    return meaningful ? (parsed as PurchaseDraft) : null;
  } catch {
    return null;
  }
}

export function writePurchaseDraft(
  userId: string | null | undefined,
  draft: PurchaseDraft,
): void {
  if (!userId || draft.userId !== userId) return;
  try {
    sessionStorage.removeItem(legacyDraftKey);
    sessionStorage.setItem(keyForUser(userId), JSON.stringify(draft));
  } catch {
    // Ignore storage failures.
  }
}

export function clearPurchaseDraft(userId: string | null | undefined): void {
  try {
    sessionStorage.removeItem(legacyDraftKey);
    if (userId) {
      keptPendingFiles.delete(userId);
      sessionStorage.removeItem(keyForUser(userId));
    }
  } catch {
    // Ignore storage failures.
  }
}

export function clearAllPurchaseDrafts(): void {
  keptPendingFiles.clear();
  try {
    sessionStorage.removeItem(legacyDraftKey);
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(draftKeyPrefix)) {
        keys.push(key);
      }
    }
    for (const key of keys) {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage failures.
  }
}

export function clearOtherPurchaseDrafts(
  keepUserId: string | null | undefined,
): void {
  if (!keepUserId) {
    clearAllPurchaseDrafts();
    return;
  }
  for (const id of [...keptPendingFiles.keys()]) {
    if (id !== keepUserId) {
      keptPendingFiles.delete(id);
    }
  }
  try {
    sessionStorage.removeItem(legacyDraftKey);
    const keepKey = keyForUser(keepUserId);
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(draftKeyPrefix) && key !== keepKey) {
        keys.push(key);
      }
    }
    for (const key of keys) {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage failures.
  }
}
