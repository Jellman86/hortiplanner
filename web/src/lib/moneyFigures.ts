import type { Schemas } from "./types";
import { i18n } from "./i18n";
import { money, plantName } from "./work";

// The words of Figures, What the plants cost and made. Every figure that counts is with VAT while the nursery
// isn't registered for VAT and before VAT once it is; the other is there to compare.

export type MoneyFigures = Schemas["Money"];
export type PlantMoney = Schemas["PlantMoney"];
export type GroupMoney = Schemas["GroupMoney"];
export type StartedIn = Schemas["StartedIn"];
type Pair = Schemas["MoneyPair"];
type Counts = Schemas["VatCounts"];

export const startedChoices: { value: StartedIn; label: string }[] = [
  {
    value: "ThisYear",
    get label() {
      return i18n.m.money.moneyFigures.startedThisYear;
    },
  },
  {
    value: "LastYear",
    get label() {
      return i18n.m.money.moneyFigures.startedLastYear;
    },
  },
  {
    value: "All",
    get label() {
      return i18n.m.money.moneyFigures.allOfThem;
    },
  },
];

export const notKnownYet = () => i18n.m.money.moneyFigures.notKnownYet;

/** The figure that counts, as a number. */
export function counting(pair: Pair, counts: Counts): number {
  return Number(counts === "BeforeVat" ? pair.beforeVat : pair.withVat);
}

/** The other figure, to compare. */
export function compared(pair: Pair, counts: Counts): number {
  return Number(counts === "BeforeVat" ? pair.withVat : pair.beforeVat);
}

/** "£260.33 before VAT" or "£312.40 with VAT", for under a tile; nothing when the two are the same. */
export function comparedWords(pair: Pair, counts: Counts): string {
  if (money(counting(pair, counts)) === money(compared(pair, counts))) {
    return "";
  }

  return counts === "BeforeVat"
    ? i18n.t(i18n.m.money.moneyFigures.withVat, {
        pair: money(compared(pair, counts)),
      })
    : i18n.t(i18n.m.money.moneyFigures.beforeVat, {
        pair: money(compared(pair, counts)),
      });
}

/** The two cost columns, the one that counts first. */
export function costOrder(counts: Counts): ("withVat" | "beforeVat")[] {
  return counts === "BeforeVat"
    ? ["beforeVat", "withVat"]
    : ["withVat", "beforeVat"];
}

/** A cost cell: the amount, "so far" while a batch has no answer, or "Not known yet". */
export function costCell(
  cost: Pair | null,
  complete: boolean,
  side: "withVat" | "beforeVat",
): string {
  if (!cost) {
    return notKnownYet();
  }

  const amount = money(Number(cost[side]));
  return complete
    ? amount
    : i18n.t(i18n.m.money.moneyFigures.soFar, { amount });
}

/** A cell of a figure that counts, or "Not known yet". */
export function figureCell(pair: Pair | null, counts: Counts): string {
  return pair ? money(counting(pair, counts)) : notKnownYet();
}

/** The amber notice while batches have no answer. */
export function unansweredSentence(count: number): string {
  return i18n.plural(i18n.m.money.moneyFigures.batchesHaveNoCostYetSo, count);
}

/** Said beneath the amber notice: what was spent and made so far leaves the unanswered batches out. */
export const soFarNote = () => i18n.m.money.moneyFigures.whatWasSpentAndMadeSo;

/** The muted note about batches nobody knows the cost of. */
export function notKnownSentence(count: number): string {
  return i18n.plural(i18n.m.money.moneyFigures.batchesAreLeftOutOfThe, count);
}

/** Said when no batch was started in the time chosen and nothing was sold. */
export function emptySentence(started: StartedIn): string {
  return started === "ThisYear"
    ? i18n.m.money.moneyFigures.noBatchesHaveBeenStartedThis
    : started === "LastYear"
      ? i18n.m.money.moneyFigures.noBatchesWereStartedLastYear
      : i18n.m.money.moneyFigures.nothingHasACostOrA;
}

/**
 * The till beside sales recorded from trays, neither said to be inside the other. Both are what customers paid,
 * VAT included, whichever figures count, as that's what a till total is.
 */
export function tillSentence(
  till: Schemas["Till"],
  started: StartedIn,
): string {
  const taken = money(Number(till.taken));
  const trays = money(Number(till.fromTrays.withVat));
  return i18n.t(i18n.m.money.moneyFigures.till[started], { taken, trays });
}

/** Said on a plant's card when some of its takings came from sales that didn't name a batch. */
export function unbatchedSentence(plant: PlantMoney, counts: Counts): string {
  return plant.unbatched
    ? i18n.t(i18n.m.money.moneyFigures.ofTheseTakingsIsFromPlants, {
        unbatched: money(counting(plant.unbatched, counts)),
      })
    : "";
}

/** The same, said with the plant's name, for the note under the table. */
export function unbatchedNote(plant: PlantMoney, counts: Counts): string {
  return plant.unbatched
    ? i18n.t(i18n.m.money.moneyFigures.ofTheTakingsForIsFrom, {
        unbatched: money(counting(plant.unbatched, counts)),
        commonName: plantName(plant.commonName, plant.variety),
      })
    : "";
}

/**
 * The tiles: what was taken, spent, made and lost, with "so far" while a batch has no answer. A figure nobody can
 * work out yet is one sentence in place of the amount.
 */
export function tiles(figures: MoneyFigures): {
  key: string;
  amount: string;
  words: string;
  compare: string;
}[] {
  const { totals, counts } = figures;
  const unknown = (key: string, words: string) => ({
    key,
    amount: "",
    words,
    compare: "",
  });
  const made = totals.made ? counting(totals.made, counts) : null;

  return [
    {
      key: "taken",
      amount: money(counting(totals.taken, counts)),
      words: i18n.m.money.moneyFigures.takenFromPlants,
      compare: "",
    },
    totals.spent
      ? {
          key: "spent",
          amount: money(counting(totals.spent, counts)),
          words: totals.complete
            ? i18n.m.money.moneyFigures.spentOnWhatWentIntoThem
            : i18n.m.money.moneyFigures.spentSoFarOnWhatWent,
          compare: comparedWords(totals.spent, counts),
        }
      : unknown("spent", i18n.m.money.moneyFigures.whatWasSpentOnWhatWent),
    made === null
      ? unknown("made", i18n.m.money.moneyFigures.whatWasMadeIsntKnownYet)
      : {
          key: "made",
          amount: money(Math.abs(made)),
          words: totals.complete
            ? made < 0
              ? i18n.m.money.moneyFigures.moreSpentThanTaken
              : "made"
            : made < 0
              ? i18n.m.money.moneyFigures.moreSpentThanTakenSoFar
              : i18n.m.money.moneyFigures.madeSoFar,
          // Otherwise it doesn't look like what was taken less what was spent.
          compare:
            Number(figures.unanswered) + Number(figures.notKnown) > 0
              ? i18n.m.money.moneyFigures.countingOnlyBatchesWithAKnown
              : "",
        },
    totals.lost
      ? {
          key: "lost",
          amount: money(counting(totals.lost, counts)),
          words: i18n.m.money.moneyFigures.wentOnPlantsThatWereLost,
          compare: comparedWords(totals.lost, counts),
        }
      : unknown("lost", i18n.m.money.moneyFigures.whatWentOnPlantsThatWere),
  ];
}
