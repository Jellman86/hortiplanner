import { batchPurposeOptions } from "./batchPurpose";
import type { LifecycleStageFilter } from "./lifecycles";
import { filtersShowing } from "./pageContext.svelte";
import { stageLabel, type Stage } from "./production";
import type { SeedStockFilter } from "./seedStock";

const lifecycleStages: Record<LifecycleStageFilter, string | null> = {
  all: null,
  seed: "in the seed store",
  sown: "sown",
  germinated: "germinated",
  growing: "growing",
  ready: "ready to sell",
  sold: "sold",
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
      place && `growing in ${place} and the places inside it`,
      gapsOnly && "with gaps in their records",
      includeFinished && "including finished crops",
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
      filter === "needs-checking" && "needs checking",
      filter === "finished" && "finished seed",
      location && `in ${location}`,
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
      stage && stageLabel(stage).toLowerCase(),
      place && `in ${place}`,
      supplier && `from ${supplier}`,
      purposeLabel && `for ${purposeLabel.toLowerCase()}`,
    ],
    text,
  );
}

/**
 * A purchase's name, its supplier and date, is a buying record: it goes with a question only when the owner shares
 * those with Ask Hortiplanner.
 */
export const purchasePage = (title: string, shared: boolean) =>
  shared ? title : "Buying";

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
      unpaidOnly && "unpaid purchases",
      seedOnly && "seed purchases",
      showVoided && "including voided purchases",
    ],
    query,
  );
}

export const suppliersShowing = ({ query }: { query: string }) =>
  filtersShowing([], query);
