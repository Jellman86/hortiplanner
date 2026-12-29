import type { PacketShare, SownMeasure } from "./sowing";
import type { Schemas } from "./types";
import type { PickedPlant } from "./work";

export type StartBatchPhotoKind = Schemas["BatchPhotoKind"] | "Plant";

export interface KeptStockLink {
  id: string;
  description: string;
  remainingAmount: number;
}

export interface KeptInvoiceLineLink {
  purchaseLineId: string;
  description: string;
  supplierName: string;
}

export interface StartBatchDraft {
  version: 2;
  userId: string;
  stage: number;
  picked: PickedPlant | null;
  variety: string;
  plantId: string;
  plantMadeFor: string;
  quantity: number;
  sownAs: SownMeasure;
  packetShare: PacketShare;
  packetCount: number;
  aboutSeeds: number;
  grams: string;
  packetSays: string;
  purpose: Schemas["BatchPurpose"];
  containerKind: Schemas["ContainerKind"];
  trays: number;
  traysChosen: boolean;
  moduleTrays: boolean;
  customCellSize: string | null;
  cellsPerTray: number | null;
  potSizeId: string;
  source: Schemas["BatchSource"];
  startedOn: string | null;
  startedOnChosen: boolean;
  supplierId: string;
  newSupplier: string;
  newPassport: string;
  newOther: string;
  sourceReference: string;
  sowBy: string;
  originCountry: string;
  otherCountry: boolean;
  cost: string;
  costNothing: boolean;
  locationId: string;
  cuttingsMode: boolean;
  alreadyGrowingMode?: boolean;
  startingStage?: Schemas["ProductionStage"] | null;
  startDateUnknown?: boolean;
  motherId: string;
  newMother: string;
  chosenStock: KeptStockLink | null;
  chosenInvoiceLine: KeptInvoiceLineLink | null;
  seedPassport: Schemas["SeedPassportDetails"] | null;
  packet: Schemas["LabelRead"] | null;
  fromPhoto: Record<string, boolean>;
  madeSeed: boolean;
  photoKinds: StartBatchPhotoKind[];
  /** Set while a start has been sent without a definite answer, so coming back never starts it twice. */
  sent?: { eventId: string; occurredAt: string } | null;
}

const legacyDraftKey = "hortiplanner.startBatch.draft";
const draftKeyPrefix = "hortiplanner.startBatch.draft:";

function keyForUser(userId: string): string {
  return `${draftKeyPrefix}${userId}`;
}

export function readStartBatchDraft(
  userId: string | null | undefined,
): StartBatchDraft | null {
  if (!userId) return null;
  try {
    sessionStorage.removeItem(legacyDraftKey);
    const raw = sessionStorage.getItem(keyForUser(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StartBatchDraft>;
    if (
      !parsed ||
      parsed.version !== 2 ||
      parsed.userId !== userId ||
      typeof parsed.stage !== "number" ||
      (!parsed.picked && !parsed.chosenStock && !parsed.chosenInvoiceLine)
    ) {
      return null;
    }
    return parsed as StartBatchDraft;
  } catch {
    return null;
  }
}

export function writeStartBatchDraft(
  userId: string | null | undefined,
  draft: StartBatchDraft,
): void {
  if (!userId || draft.userId !== userId) return;
  try {
    sessionStorage.removeItem(legacyDraftKey);
    sessionStorage.setItem(keyForUser(userId), JSON.stringify(draft));
  } catch {
    // Ignore storage failures.
  }
}

export function clearStartBatchDraft(userId: string | null | undefined): void {
  try {
    sessionStorage.removeItem(legacyDraftKey);
    if (userId) {
      sessionStorage.removeItem(keyForUser(userId));
    }
  } catch {
    // Ignore storage failures.
  }
}

/** Clears the draft a saved batch came from, leaving any different draft started since. */
export function clearSentStartBatchDraft(
  userId: string | null | undefined,
  eventId: string,
): void {
  if (readStartBatchDraft(userId)?.sent?.eventId === eventId) {
    clearStartBatchDraft(userId);
  }
}

export function clearAllStartBatchDrafts(): void {
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key && (key === legacyDraftKey || key.startsWith(draftKeyPrefix))) {
        toRemove.push(key);
      }
    }
    for (const key of toRemove) {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage failures.
  }
}

export function clearOtherStartBatchDrafts(
  keepUserId: string | null | undefined,
): void {
  if (!keepUserId) {
    clearAllStartBatchDrafts();
    return;
  }
  const keepKey = keyForUser(keepUserId);
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (
        key &&
        (key === legacyDraftKey ||
          (key.startsWith(draftKeyPrefix) && key !== keepKey))
      ) {
        toRemove.push(key);
      }
    }
    for (const key of toRemove) {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage failures.
  }
}
