import { batchPurposeLabel } from "./batchPurpose";
import { originCountries } from "./countries";
import { dayLabel } from "./dates";
import { i18n } from "./i18n";
import { sowByWords } from "./sowBy";
import {
  seedOnly,
  sowingWords,
  type PacketShare,
  type SownMeasure,
} from "./sowing";
import type { Schemas } from "./types";
import { plantName } from "./work";

export interface BatchForm {
  plantId: string;
  source: Schemas["BatchSource"];
  sourceReference: string;
  supplierId: string;
  motherPlant: string;
  originCountry: string;
  /** The day it was sown, arrived or had cuttings taken, or empty if that isn't recorded. */
  startedOn: string;
  quantity: number;
  /** A seed packet's sow-by date, or empty. Only seed keeps one. */
  sowBy: string;
  /** How seed was measured when sown, and what the measure said. Only seed keeps one. */
  sownAs: SownMeasure | null;
  sownAmount: string;
  packetShare: PacketShare | null;
  packetSays: string;
  seedStockUsed?: string;
  purpose?: Schemas["BatchPurpose"];
}

/** How many it started with, in words: seed measured another way than a count gives the measure instead of a number. */
export const startWords = (form: BatchForm) =>
  form.source === "SeedLot" && !!form.sownAs && form.sownAs !== "Counted"
    ? seedOnly(form)
    : String(form.quantity);

export const sourceWords: Record<Schemas["BatchSource"], string> = {
  get SeedLot() {
    return i18n.m.work.editBatch.sources.SeedLot;
  },
  get BoughtIn() {
    return i18n.m.work.editBatch.sources.BoughtIn;
  },
  get Cuttings() {
    return i18n.m.work.editBatch.sources.Cuttings;
  },
};

/** What an edit changes, in words, so it can be checked before it's saved. */
export function batchChanges(
  before: BatchForm,
  after: BatchForm,
  plants: Pick<Schemas["PlantResponse"], "id" | "commonName" | "variety">[],
  suppliers: Pick<Schemas["SupplierResponse"], "id" | "name">[],
): { name: string; before: string; after: string }[] {
  const m = i18n.m.work.editBatch.changes;
  const plant = (id: string) => {
    const found = plants.find((item) => item.id === id);
    return found ? plantName(found.commonName, found.variety) : "";
  };
  const supplier = (form: BatchForm) =>
    form.source === "Cuttings"
      ? ""
      : (suppliers.find((item) => item.id === form.supplierId)?.name ?? "");
  const country = (code: string) => {
    const clean = code.trim().toUpperCase();
    return originCountries.find((item) => item.code === clean)?.name ?? clean;
  };
  const text = (value: string) => value.trim();
  // As it will be saved: cuttings have a mother plant, everything else a lot or reference.
  // What is held now is shown as it is, so a clearing is always listed.
  const reference = (form: BatchForm) =>
    form.source === "Cuttings" ? "" : text(form.sourceReference);
  const mother = (form: BatchForm) =>
    form.source === "Cuttings" ? text(form.motherPlant) : "";
  const day = (value: string) => (value ? dayLabel(value) : m.notKnown);

  return [
    {
      name: m.plant,
      before: plant(before.plantId),
      after: plant(after.plantId),
    },
    {
      name: m.source,
      before: sourceWords[before.source],
      after: sourceWords[after.source],
    },
    {
      name: m.started,
      before: day(before.startedOn),
      after: day(after.startedOn),
    },
    {
      name: m.howMany,
      before: startWords(before),
      after: startWords(after),
    },
    {
      name: m.supplier,
      before: supplier(before),
      after: supplier(after),
    },
    {
      name: m.lotOrReference,
      before: text(before.sourceReference),
      after: reference(after),
    },
    {
      name: m.motherPlant,
      before: text(before.motherPlant),
      after: mother(after),
    },
    {
      name: m.seedSown,
      before: sowingWords(before),
      after: after.source === "SeedLot" ? sowingWords(after) : "",
    },
    {
      name: m.sowBy,
      before: sowByWords(before.sowBy),
      after: after.source === "SeedLot" ? sowByWords(after.sowBy) : "",
    },
    {
      name: m.originCountry,
      before: country(before.originCountry),
      after: country(after.originCountry),
    },
    {
      name: m.seedUsed,
      before: text(before.seedStockUsed ?? ""),
      after: text(after.seedStockUsed ?? ""),
    },
    {
      name: m.purpose,
      before: batchPurposeLabel(before.purpose),
      after: batchPurposeLabel(after.purpose),
    },
  ].filter((change) => change.before !== change.after);
}
