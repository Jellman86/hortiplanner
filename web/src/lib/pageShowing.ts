import { batchPurposeOptions } from "./batchPurpose";
import type { LifecycleStageFilter } from "./lifecycles";
import { filtersShowing } from "./pageContext.svelte";
import { stageLabel, type Stage } from "./production";
import type { SeedStockFilter } from "./seedStock";
import { i18n } from "./i18n";

const lifecycleStages: Record<LifecycleStageFilter, string | null> = {
  all: null,
  get seed() {
    return i18n.m.ask.pageShowing.inTheSeedStore;
  },
  get sown() {
    return i18n.m.ask.pageShowing.sown;
  },
  get germinated() {
    return i18n.m.ask.pageShowing.germinated;
  },
  get growing() {
    return i18n.m.ask.pageShowing.growing;
  },
  get ready() {
    return i18n.m.ask.pageShowing.readyToSell;
  },
  get sold() {
    return i18n.m.ask.pageShowing.sold;
  },
};

export function lifecyclesShowing({
  stage,
  gapsOnly,
  includeFinished,
  query,
  place = "",
}: {
  stage: LifecycleStageFilter;
  gapsOnly: boolean;
  includeFinished: boolean;
  query: string;
  place?: string;
}) {
  return filtersShowing(
    [
      lifecycleStages[stage],
      place &&
        i18n.t(i18n.m.ask.pageShowing.growingInAndThePlacesInside, { place }),
      gapsOnly && i18n.m.ask.pageShowing.withGapsInTheirRecords,
      includeFinished && i18n.m.ask.pageShowing.includingFinishedCrops,
    ],
    query,
  );
}

export function seedStockShowing({
  filter,
  location,
  query,
}: {
  filter: SeedStockFilter;
  location: string;
  query: string;
}) {
  return filtersShowing(
    [
      filter === "needs-checking" && i18n.m.ask.pageShowing.needsChecking,
      filter === "finished" && i18n.m.ask.pageShowing.finishedSeed,
      location && i18n.t(i18n.m.ask.pageShowing.in, { location }),
    ],
    query,
  );
}

export function productionShowing({
  text,
  place,
  supplier,
  purpose,
  stage,
}: {
  text: string;
  place: string;
  supplier: string;
  purpose: string;
  stage: Stage | null;
}) {
  const purposeLabel = batchPurposeOptions.find(
    (option) => option.value === purpose,
  )?.shortLabel;
  return filtersShowing(
    [
      stage && i18n.inSentence(stageLabel(stage)),
      place && i18n.t(i18n.m.ask.pageShowing.in, { location: place }),
      supplier && i18n.t(i18n.m.ask.pageShowing.from, { supplier }),
      purposeLabel &&
        i18n.t(i18n.m.ask.pageShowing.for, {
          purposeLabel: i18n.inSentence(purposeLabel),
        }),
    ],
    text,
  );
}

/**
 * A purchase's name, its supplier and date, is a buying record: it goes with a question only when the owner shares
 * those with Ask Hortiplanner.
 */
export const purchasePage = (title: string, shared: boolean) =>
  shared ? title : i18n.m.ask.pageShowing.buying;

/** How purchases are filtered, or null when the owner doesn't share buying records with Ask Hortiplanner. */
export function purchasesShowing({
  shared,
  query,
  unpaidOnly,
  seedOnly,
  showVoided,
}: {
  shared: boolean;
  query: string;
  unpaidOnly: boolean;
  seedOnly: boolean;
  showVoided: boolean;
}) {
  if (!shared) {
    return null;
  }

  return filtersShowing(
    [
      unpaidOnly && i18n.m.ask.pageShowing.unpaidSupplierInvoices,
      seedOnly && i18n.m.ask.pageShowing.seedSupplierInvoices,
      showVoided && i18n.m.ask.pageShowing.includingVoidedSupplierInvoices,
    ],
    query,
  );
}

export const suppliersShowing = ({ query }: { query: string }) =>
  filtersShowing([], query);
