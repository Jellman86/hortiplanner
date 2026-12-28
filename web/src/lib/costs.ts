import type { Schemas } from "./types";
import type { WorkRequest } from "./work";
import { formatDayAndMonth, formatList, i18n } from "./i18n";
import { money, plantName } from "./work";

export type Costing = Schemas["BatchCosting"];
export type CostEntry = Schemas["CostEntry"];
export type MoneyPair = Schemas["MoneyPair"];
type Source = Schemas["BatchSource"];

/**
 * Pounds and pence as typed: "2.99", "£2.99" or "3". Null for anything else, including more than two places of
 * pence. Nought is allowed, as it means it cost nothing.
 */
export function readMoney(text: string): number | null {
  const match = /^£?\s*(\d{1,5})(?:\.(\d{1,2}))?$/.exec(text.trim());
  return match ? Number(`${match[1]}.${match[2] ?? "0"}`) : null;
}

/** Half a price, in whole pence, rounding a half penny up: £1.15 is £0.58, and £2.99 is £1.50. */
export function halfOf(price: number): number {
  return Math.round(Math.round(price * 100) / 2) / 100;
}

/** Whether a figure isn't a whole number of pence, such as £0.7083, so it can only be said as "about". */
const isRounded = (value: number) => {
  const pence = value * 100;
  return Math.abs(pence - Math.round(pence)) > 1e-6;
};

/** Money to the penny, said as "about" when the figure isn't a whole number of pence, such as £0.71 for £0.7083. */
export function aboutMoney(value: number): string {
  return isRounded(value)
    ? i18n.t(i18n.m.money.costs.about, { money: money(value) })
    : money(value);
}

export const moneyProblem = () => i18n.m.money.costs.pleasePutTheCostInAs;

/** What a cost is of. Each sentence is written out whole for each one, as other languages bend their words around it. */
export type CostSubject = "seed" | "plants" | "cuttings" | "cost";

/** What the batch's own cost is of: its seed, the plants bought in, or the cuttings. */
export function costSubject(source: Source): "seed" | "plants" | "cuttings" {
  return source === "SeedLot"
    ? "seed"
    : source === "BoughtIn"
      ? "plants"
      : "cuttings";
}

/** "What the seed cost", for a heading or a box. */
export const whatItCost = (source: Source): string =>
  i18n.m.money.costs.whatItCost[costSubject(source)];

/** A day as "3 March", with the year when it isn't this year. */
export function costDay(moment: string, today = new Date()): string {
  return formatDayAndMonth(new Date(moment), i18n.locale, today);
}

const percent = (rate: number | string | null | undefined) =>
  `${Number(rate ?? 0)}%`;

/** The first entry a cost was corrected from, for who added it and when, however many times its VAT was changed. */
export function firstOf(entry: CostEntry, history: CostEntry[]): CostEntry {
  let first = entry;

  for (;;) {
    const earlier = history.find(
      (candidate) =>
        candidate.id === first.replacesId &&
        candidate.answer === "Amount" &&
        Number(candidate.amountPaid) === Number(first.amountPaid),
    );

    if (!earlier) {
      return first;
    }

    first = earlier;
  }
}

/** The sentence about the VAT in a cost: assumed or said, with VAT in it or added to it, or none. */
export function vatSentence(entry: CostEntry, what: CostSubject): string {
  const rate = Number(entry.vatRate ?? 0);

  if (!entry.vatSaid) {
    return rate === 0
      ? i18n.m.money.costs.noVatEither[what]
      : i18n.t(i18n.m.money.costs.nobodyHasSaidHowMuchOf, {
          rate: percent(rate),
        });
  }

  if (rate === 0) {
    return i18n.m.money.costs.youSaidThereWasNoVat;
  }

  return entry.includesVat
    ? i18n.t(i18n.m.money.costs.youSaidItIncludedVatAt, { rate: percent(rate) })
    : i18n.t(i18n.m.money.costs.youSaidWasThePriceBefore, {
        amountPaid: money(Number(entry.amountPaid)),
        rate: percent(rate),
      });
}

/** What's said beneath a cost: who added it and when, then its VAT. */
export function entrySentence(
  entry: CostEntry,
  history: CostEntry[],
  what: CostSubject,
): string {
  const first = firstOf(entry, history);
  const added = i18n.t(i18n.m.money.costs.addedCostOf[what], {
    name: first.addedBy,
    day: costDay(first.addedAt),
  });
  return `${added} ${vatSentence(entry, what)}`;
}

/** What's said beneath anything else added to a batch. */
export function otherSentence(entry: CostEntry, history: CostEntry[]): string {
  const first = firstOf(entry, history);
  const added = i18n.t(i18n.m.money.costs.addedCostOf.cost, {
    name: first.addedBy,
    day: costDay(first.addedAt),
  });
  return `${added} ${vatSentence(entry, "cost")}`;
}

/** The line beneath the seed or plants, for every state but a typed amount. */
export function materialSentence(costing: Costing): string {
  const what = costSubject(costing.source);
  const words = i18n.m.money.costs;
  const material = costing.material;

  switch (material.state) {
    case "Free":
      return i18n.t(words.saidItCostNothing[what], {
        name: material.entry?.addedBy ?? i18n.m.common.someone,
        day: costDay(material.entry?.addedAt ?? ""),
      });
    case "NotKnown":
      return words.nobodyKnows[what];
    case "Cuttings":
      return i18n.m.money.costs.theseWereCuttingsTakenHereSo;
    case "Purchase": {
      const purchase = material.purchase;
      const from = i18n.t(words.fromSupplierInvoice[what], {
        supplier: purchase?.supplier,
        day: costDay(`${purchase?.purchasedOn}T12:00:00`),
      });

      if (!purchase?.shared) {
        return from;
      }

      const otherBatches = purchase.otherBatches ?? true;
      const seedRemaining = purchase.seedRemaining ?? false;

      if (!otherBatches && seedRemaining) {
        return i18n.t(i18n.m.money.costs.someOfTheSeedIsStill, { from });
      }

      if (otherBatches && seedRemaining) {
        return purchase.equally
          ? i18n.t(i18n.m.money.costs.otherBatchesWereStartedFromThe, { from })
          : i18n.t(i18n.m.money.costs.otherBatchesWereStartedFromThe2, {
              from,
            });
      }

      return purchase.equally
        ? i18n.t(i18n.m.money.costs.otherBatchesWereStartedFromThe3, { from })
        : i18n.t(i18n.m.money.costs.otherBatchesWereStartedFromThe4, { from });
    }
    default:
      return words.nobodyHasSaid[what];
  }
}

/** Said when a purchase has taken over from a cost typed in. */
export function supersededSentence(entry: CostEntry): string {
  return entry.answer === "Free"
    ? i18n.t(i18n.m.money.costs.theSupplierInvoiceNowGivesThis, {
        addedAt: costDay(entry.addedAt),
      })
    : i18n.t(i18n.m.money.costs.theSupplierInvoiceNowGivesThis2, {
        amountPaid: money(Number(entry.amountPaid)),
        addedAt: costDay(entry.addedAt),
      });
}

/** An amount with what VAT was in it: "£2.99 including VAT at 20%", "£2.49 before VAT at 20%" or "£2.99 with no VAT". */
export function amountWithVat(entry: CostEntry): string {
  const paid = money(Number(entry.amountPaid));
  const rate = Number(entry.vatRate ?? 0);

  if (rate === 0) {
    return i18n.t(i18n.m.money.costs.withNoVat, { paid });
  }

  return entry.includesVat
    ? i18n.t(i18n.m.money.costs.includingVatAt, { paid, rate: percent(rate) })
    : i18n.t(i18n.m.money.costs.beforeVatAt, { paid, rate: percent(rate) });
}

/**
 * An earlier answer, kept in the list once something has replaced it, as one sentence in pieces so only the amount
 * is struck through.
 */
export function replacedParts(
  entry: CostEntry,
  history: CostEntry[],
): { text: string; struck: boolean }[] {
  const words = i18n.m.money.costs.replaced;
  const day = costDay(entry.addedAt);
  const name = entry.addedBy;
  const whole = (template: string) => [
    { text: i18n.t(template, { name, day }), struck: false },
  ];

  switch (entry.answer) {
    case "Amount": {
      const removed = history.some(
        (later) => later.replacesId === entry.id && later.answer === "Removed",
      );
      const template = removed
        ? entry.note
          ? words.removedAmountFor
          : words.removedAmount
        : entry.note
          ? words.replacedAmountFor
          : words.replacedAmount;
      return i18n
        .parts(template, {
          amount: amountWithVat(entry),
          note: entry.note,
          name,
          day,
        })
        .map((part) => ({ text: part.text, struck: part.key === "amount" }));
    }
    case "Free":
      return whole(words.saidNothing);
    case "NotKnown":
      return whole(words.saidNotKnown);
    default:
      return whole(words.removedCost);
  }
}

/** The same, as one sentence. */
export function replacedSentence(
  entry: CostEntry,
  history: CostEntry[] = [],
): string {
  return replacedParts(entry, history)
    .map((part) => part.text)
    .join("");
}

/** The row's name in the table. */
export function rowName(entry: CostEntry | null, source: Source): string {
  return entry?.kind === "Other"
    ? i18n.t(i18n.m.money.costs.somethingElse, { note: entry.note })
    : i18n.m.money.costs.rowNames[costSubject(source)];
}

/** Which figures count, said above the table. */
export function countsSentence(registered: boolean): string {
  return registered
    ? i18n.m.money.costs.theNurseryIsRegisteredForVat
    : i18n.m.money.costs.theNurseryIsntRegisteredForVat;
}

/** Said after the VAT on a cost is changed. */
export function madeSentence(cost: MoneyPair): string {
  return i18n.t(i18n.m.money.costs.thatMakesItWithVatAnd, {
    withVat: money(Number(cost.withVat)),
    beforeVat: money(Number(cost.beforeVat)),
  });
}

type CostBody = Schemas["CostRequest"];

/** A cost, as work: sent now, or kept on the phone until there's a signal. */
export function costWork(
  batchId: string,
  body: Omit<CostBody, "eventId" | "occurredAt"> & { occurredAt?: string },
): WorkRequest {
  return {
    url: `/api/batches/${batchId}/costs`,
    body: {
      ...body,
      eventId: crypto.randomUUID(),
      occurredAt: body.occurredAt ?? new Date().toISOString(),
    },
  };
}

type Missing = Schemas["MissingCost"];

/**
 * A batch waiting for its cost, as a short name for its card and a sentence beneath: "Lavender 'Hidcote', batch
 * B000042" and "It was sown on 3 March and is in tray C000101."
 */
export function missingCostWords(
  batch: Missing,
  today = new Date(),
): { name: string; detail: string } {
  const name = i18n.t(i18n.m.money.costs.batch, {
    commonName: plantName(batch.commonName, batch.variety),
    traceabilityCode: batch.traceabilityCode,
  });
  const trays = formatList(batch.trays, i18n.locale);
  const count = batch.trays.length;

  if (!batch.startedAt) {
    return {
      name,
      detail:
        count === 0
          ? i18n.m.money.costs.itIsntInATrayNow
          : i18n.plural(i18n.m.money.costs.itsInTrays, count, { trays }),
    };
  }

  const day = costDay(batch.startedAt, today);

  // Cuttings taken here are never waiting for a cost, so only seed and bought-in plants are worded.
  if (batch.source === "BoughtIn") {
    return {
      name,
      detail:
        count === 0
          ? i18n.t(i18n.m.money.costs.itArrivedOnAndIsntIn, { day })
          : i18n.plural(i18n.m.money.costs.itArrivedOnAndIsIn, count, {
              day,
              trays,
            }),
    };
  }

  return {
    name,
    detail:
      count === 0
        ? i18n.t(i18n.m.money.costs.itWasSownOnAndIsnt, { day })
        : i18n.plural(i18n.m.money.costs.itWasSownOnAndIs, count, {
            day,
            trays,
          }),
  };
}

type Pots = Schemas["PotsCost"];

/** What's said beneath "Pots and compost": each size potted into, and anything not counted. */
export function potsSentences(pots: Pots): string[] {
  const words = i18n.m.money.costs.pots;
  const one = pots.lines.length === 1;
  const lines = pots.lines.map((line) => {
    const before = Number(line.each.beforeVat);
    const rounded = isRounded(before);

    // One line is the whole row; with several, each says only its own part.
    return i18n.plural(
      one
        ? rounded
          ? words.oneSizeAbout
          : words.oneSize
        : rounded
          ? words.sizeAbout
          : words.size,
      Number(line.plants),
      {
        size: line.size,
        withVat: money(Number(line.each.withVat)),
        beforeVat: money(before),
      },
    );
  });
  const missing = pots.withoutAllowance;

  if (missing.length > 0) {
    lines.push(
      i18n.plural(
        i18n.m.money.costs.potsAndCompostForArentCounted,
        missing.length,
        { missing: formatList(missing, i18n.locale) },
      ),
    );
  }

  const unsized = Number(pots.unsizedPlants);

  if (unsized > 0) {
    lines.push(
      i18n.plural(i18n.m.money.costs.plantsWerePottedWithNoPot, unsized),
    );
  }

  return lines;
}

/** Which way round two figures are said: once when they're the same, or the one that counts first. */
type FigureOrder = "same" | "withVatFirst" | "beforeVatFirst";

function figureOrder(cost: MoneyPair, counts: Costing["counts"]): FigureOrder {
  return money(Number(cost.withVat)) === money(Number(cost.beforeVat))
    ? "same"
    : counts === "BeforeVat"
      ? "beforeVatFirst"
      : "withVatFirst";
}

const figureValues = (cost: MoneyPair) => ({
  withVat: money(Number(cost.withVat)),
  beforeVat: money(Number(cost.beforeVat)),
});

/** "Altogether it has cost £14.39 with VAT, or £11.99 before VAT.", exactly, the one that counts first. */
export const altogetherSentence = (
  cost: MoneyPair,
  counts: Costing["counts"],
): string =>
  i18n.t(
    i18n.m.money.costs.altogether[figureOrder(cost, counts)],
    figureValues(cost),
  );

/** What each plant has cost, what the lost ones had cost, and what stock counts found. */
export function perPlantSentences(costing: Costing): string[] {
  const plant = costing.perPlant;
  const alive = Number(plant.alive);
  const lost = Number(plant.lost);
  const adjusted = Number(plant.adjusted);
  const total = costing.total;

  if (plant.notCounted) {
    return [i18n.m.money.costs.thesePlantsHaventBeenCountedYet];
  }

  if (!total) {
    return [];
  }

  if (Number(total.withVat) === 0 && Number(total.beforeVat) === 0) {
    return [i18n.m.money.costs.nothingHasBeenSpentOnThis];
  }

  const words = i18n.m.money.costs;
  const sentences: string[] = [];

  if (plant.allLost) {
    sentences.push(
      i18n.t(
        words.allLost[figureOrder(total, costing.counts)],
        figureValues(total),
      ),
    );
  } else {
    if (alive <= 0) {
      sentences.push(i18n.m.money.costs.noneOfThisBatchsPlantsAre);
    } else if (plant.each) {
      sentences.push(
        i18n.plural(
          words.eachPlant[figureOrder(plant.each, costing.counts)],
          alive,
          figureValues(plant.each),
        ),
      );
    }

    if (lost > 0 && plant.lostValue) {
      const had = i18n.plural(
        words.lost[figureOrder(plant.lostValue, costing.counts)],
        lost,
        figureValues(plant.lostValue),
      );
      // Said as part of the cost already shared out, unless there are no plants left to share it.
      sentences.push(alive > 0 ? `${had} ${words.alreadyCounted}` : had);
    }
  }

  if (adjusted < 0) {
    sentences.push(
      adjusted === -1
        ? i18n.m.money.costs.n1FewerWasFoundAtA
        : i18n.t(i18n.m.money.costs.fewerWereFoundAtAStock, {
            value: -adjusted,
          }),
    );
  } else if (adjusted > 0) {
    sentences.push(
      i18n.plural(i18n.m.money.costs.moreWereFoundAtAStock, adjusted),
    );
  }

  return sentences;
}

/** What the batch has taken, on invoices and from trays. */
export function takingsSentences(costing: Costing): string[] {
  const words = i18n.m.money.costs.takings;
  const beforeVat = costing.counts === "BeforeVat";
  const counted = (cost: MoneyPair) =>
    money(Number(beforeVat ? cost.beforeVat : cost.withVat));
  const takings = costing.takings;
  const invoiced = Number(takings.invoiced);
  const fromTrays = Number(takings.fromTrays);
  const noPrice = Number(takings.noPrice);
  const sentences: string[] = [];

  if (invoiced > 0) {
    sentences.push(
      i18n.plural(
        beforeVat ? words.invoicedBeforeVat : words.invoiced,
        invoiced,
        { amount: counted(takings.invoiceTakings) },
      ),
    );
  }

  if (fromTrays > 0) {
    sentences.push(
      i18n.plural(
        beforeVat ? words.fromTraysBeforeVat : words.fromTrays,
        fromTrays,
        { amount: counted(takings.trayTakings) },
      ),
    );
  }

  if (noPrice > 0) {
    sentences.push(
      i18n.plural(
        invoiced + fromTrays > 0 ? words.moreWithNoPrice : words.noPrice,
        noPrice,
      ),
    );
  }

  return sentences.length > 0
    ? sentences
    : [i18n.m.money.costs.nothingFromThisBatchHasBeen];
}

/**
 * What the batch has made so far, on the figures that count: takings less costs with VAT while the nursery isn't
 * registered, both before VAT once it is. Only when the cost is known. The difference is worked out from the two
 * figures as shown, so the sentence always adds up.
 */
export function soFarSentence(costing: Costing): string {
  if (!costing.total) {
    return "";
  }

  const before = costing.counts === "BeforeVat";
  const pennies = (pair: MoneyPair) =>
    Math.round(Number(before ? pair.beforeVat : pair.withVat) * 100);
  const taken = pennies(costing.takings.total);
  const cost = pennies(costing.total);
  const made = taken - cost;
  const pounds = (value: number) => money(value / 100);
  const plant = costing.perPlant;
  const left = plant.notCounted
    ? null
    : Math.max(Number(plant.alive) - Number(costing.takings.sold ?? 0), 0);
  // Nothing spent and nothing taken has nothing to say.
  if (taken === 0 && cost === 0) {
    return "";
  }

  const words = i18n.m.money.costs.soFar;
  const figures = before ? words.beforeVat : words.withVat;
  const values = {
    taken: pounds(taken),
    cost: pounds(cost),
    made: pounds(made),
    lost: pounds(-made),
  };

  if (left === 0) {
    return i18n.t(
      cost === 0
        ? words.finishedCostNothing
        : made > 0
          ? figures.finishedMade
          : made < 0
            ? figures.finishedLost
            : figures.finishedEven,
      values,
    );
  }

  const soFar =
    taken === 0
      ? figures.costOnly
      : cost === 0
        ? words.takenOnly
        : made >= 0
          ? figures.made
          : figures.notYet;

  // How many are left to sell is said only once they've been counted.
  return left === null
    ? i18n.t(soFar.alone, values)
    : i18n.plural(soFar.stillToSell, left, values);
}
