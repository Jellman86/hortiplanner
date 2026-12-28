import {
  formatMonthShort as shortMonthAndYear,
  formatMonthYear,
  i18n,
} from "./i18n";
import { money } from "./work";

export type MoneyPeriod = "12m" | "tax-year" | "year" | "all";
export type MoneyExportRange =
  "all" | "this-tax-year" | "last-tax-year" | "this-quarter" | "last-quarter";
export type VatMode = "ex" | "inc";
export type SpendingKindKey = "sundries" | "seed" | "plants";

export interface KindTotalsInput {
  seed?: number | string | null;
  plants?: number | string | null;
  sundries?: number | string | null;
}

export interface MonthFiguresInput {
  month: string;
  income?: number | string | null;
  spending?: number | string | null;
  incomeNet?: number | string | null;
  spendingNet?: number | string | null;
  spendingByKind?: KindTotalsInput | null;
  spendingByKindNet?: KindTotalsInput | null;
}

export interface MoneySummaryInput {
  months?: readonly MonthFiguresInput[] | null;
  taxYearMonths?: readonly MonthFiguresInput[] | null;
  taxYearStart?: string | null;
  taxYearEnd?: string | null;
  owed?: number | string | null;
  owedToUs?: number | string | null;
  owedNet?: number | string | null;
  owedToUsNet?: number | string | null;
  unpaidPurchases?: number | string | null;
  unpaidInvoices?: number | string | null;
  vatRegistered?: boolean | null;
}

export interface LedgerKindTotals {
  seed: number;
  plants: number;
  sundries: number;
}

export interface LedgerMonthRow {
  month: string;
  income: number;
  spending: number;
  difference: number;
  runningNet: number;
  spendingByKind: LedgerKindTotals;
}

export interface LedgerMilestone {
  month: string;
  index: number;
  runningNet: number;
}

export interface SpendingMixItem {
  kind: SpendingKindKey;
  label: string;
  amount: number;
  percentage: number;
}

export interface LedgerSeries {
  rows: LedgerMonthRow[];
  hasActivity: boolean;
  totalIncome: number;
  totalSpending: number;
  netPosition: number;
  trough: LedgerMilestone | null;
  breakEven: LedgerMilestone | null;
  spendingMix: SpendingMixItem[];
}

export interface LedgerOwedSummary {
  owedToSuppliers: number;
  owedByCustomers: number;
  unpaidPurchases: number;
  unpaidInvoices: number;
  vatRegistered: boolean;
}

export const periodChoices: { value: MoneyPeriod; label: string }[] = [
  {
    value: "12m",
    get label() {
      return i18n.m.money.money.last12Months;
    },
  },
  {
    value: "tax-year",
    get label() {
      return i18n.m.money.money.thisTaxYear;
    },
  },
  {
    value: "year",
    get label() {
      return i18n.m.money.money.thisCalendarYear;
    },
  },
  {
    value: "all",
    get label() {
      return i18n.m.money.money.allTime;
    },
  },
];

export const exportRangeChoices: { value: MoneyExportRange; label: string }[] =
  [
    {
      value: "all",
      get label() {
        return i18n.m.money.money.allDates;
      },
    },
    {
      value: "this-tax-year",
      get label() {
        return i18n.m.money.money.thisTaxYear6AprTo;
      },
    },
    {
      value: "last-tax-year",
      get label() {
        return i18n.m.money.money.lastTaxYear6AprTo;
      },
    },
    {
      value: "this-quarter",
      get label() {
        return i18n.m.money.money.thisQuarter;
      },
    },
    {
      value: "last-quarter",
      get label() {
        return i18n.m.money.money.lastQuarter;
      },
    },
  ];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDateYmd(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Returns exact from/to ISO dates and CSV URL for UK tax years (6 April to 5 April) or calendar quarters. */
export function moneyExportRange(
  range: MoneyExportRange,
  now = new Date(),
): { from: string | null; to: string | null; href: string } {
  if (range === "all") {
    return { from: null, to: null, href: "/api/money/export.csv" };
  }

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  let from: string;
  let to: string;

  if (range === "this-tax-year" || range === "last-tax-year") {
    const inNewTaxYear = month > 4 || (month === 4 && day >= 6);
    const startYear =
      (inNewTaxYear ? year : year - 1) - (range === "last-tax-year" ? 1 : 0);
    from = formatDateYmd(startYear, 4, 6);
    to = formatDateYmd(startYear + 1, 4, 5);
  } else {
    const qIndex = Math.floor((month - 1) / 3);
    const targetQ = range === "this-quarter" ? qIndex : (qIndex + 3) % 4;
    const targetYear =
      range === "last-quarter" && qIndex === 0 ? year - 1 : year;
    const startMonth = targetQ * 3 + 1;
    const endMonth = startMonth + 2;
    const endDay = new Date(targetYear, endMonth, 0).getDate();
    from = formatDateYmd(targetYear, startMonth, 1);
    to = formatDateYmd(targetYear, endMonth, endDay);
  }

  const query = new URLSearchParams({ from, to });
  return { from, to, href: `/api/money/export.csv?${query}` };
}

export const vatChoices: { value: VatMode; label: string }[] = [
  {
    value: "ex",
    get label() {
      return i18n.m.money.money.excludingVat;
    },
  },
  {
    value: "inc",
    get label() {
      return i18n.m.money.money.includingVat;
    },
  },
];

const spendingKindLabels: Record<SpendingKindKey, string> = {
  get sundries() {
    return i18n.m.money.money.compostPotsAndSundries;
  },
  get seed() {
    return i18n.m.money.money.seeds;
  },
  get plants() {
    return i18n.m.money.money.boughtInPlants;
  },
};

const emptyKinds = (): LedgerKindTotals => ({
  seed: 0,
  plants: 0,
  sundries: 0,
});

function toNumber(
  value: number | string | null | undefined,
  fallback = 0,
): number {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function roundMoney(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function defaultVatMode(vatRegistered?: boolean | null): VatMode {
  return vatRegistered ? "ex" : "inc";
}

function normalizeKinds(
  input: KindTotalsInput | null | undefined,
  fallback: KindTotalsInput | null | undefined = null,
): LedgerKindTotals {
  const source = input ?? fallback;
  if (!source) {
    return emptyKinds();
  }

  return {
    seed: roundMoney(toNumber(source.seed, 0)),
    plants: roundMoney(toNumber(source.plants, 0)),
    sundries: roundMoney(toNumber(source.sundries, 0)),
  };
}

function monthToOrdinal(monthKey: string): number {
  const [yearPart, monthPart] = monthKey.split("-").map(Number);
  return yearPart * 12 + (monthPart - 1);
}

function ordinalToMonth(ordinal: number): string {
  const year = Math.floor(ordinal / 12);
  const month = (ordinal % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  return ordinalToMonth(monthToOrdinal(monthKey) + deltaMonths);
}

function monthSpan(startKey: string, endKey: string): string[] {
  const start = monthToOrdinal(startKey);
  const end = monthToOrdinal(endKey);
  if (end < start) {
    return [];
  }

  const keys: string[] = [];
  for (let ordinal = start; ordinal <= end; ordinal += 1) {
    keys.push(ordinalToMonth(ordinal));
  }
  return keys;
}

interface ResolvedMonth {
  month: string;
  income: number;
  spending: number;
  spendingByKind: LedgerKindTotals;
}

function resolveMonth(
  entry: MonthFiguresInput,
  vatMode: VatMode,
): ResolvedMonth {
  const grossIncome = roundMoney(toNumber(entry.income, 0));
  const grossSpending = roundMoney(toNumber(entry.spending, 0));
  const netIncome = roundMoney(toNumber(entry.incomeNet, grossIncome));
  const netSpending = roundMoney(toNumber(entry.spendingNet, grossSpending));
  const grossKinds = normalizeKinds(entry.spendingByKind);
  const netKinds = normalizeKinds(
    entry.spendingByKindNet,
    entry.spendingByKind,
  );

  return vatMode === "ex"
    ? {
        month: entry.month,
        income: netIncome,
        spending: netSpending,
        spendingByKind: netKinds,
      }
    : {
        month: entry.month,
        income: grossIncome,
        spending: grossSpending,
        spendingByKind: grossKinds,
      };
}

function selectMonthKeys(
  recordedKeys: string[],
  period: MoneyPeriod,
  now: Date,
  taxYearStart?: string | null,
): string[] {
  if (recordedKeys.length === 0) {
    return [];
  }

  const sorted = [...recordedKeys].sort((a, b) => a.localeCompare(b));
  if (period === "all") {
    return sorted;
  }

  const todayMonth = currentMonthKey(now);
  if (period === "12m") {
    const latestRecorded = sorted[sorted.length - 1];
    const end = latestRecorded > todayMonth ? latestRecorded : todayMonth;
    return monthSpan(shiftMonthKey(end, -11), end);
  }

  if (period === "tax-year") {
    const parsedStartYear = taxYearStart
      ? Number(taxYearStart.slice(0, 4))
      : NaN;
    const inNewTaxYear =
      now.getMonth() + 1 > 4 ||
      (now.getMonth() + 1 === 4 && now.getDate() >= 6);
    const startYear = Number.isFinite(parsedStartYear)
      ? parsedStartYear
      : inNewTaxYear
        ? now.getFullYear()
        : now.getFullYear() - 1;
    const aprStart = `${startYear}-04`;
    const aprEnd = `${startYear + 1}-04`;
    const inTaxYear = sorted.filter((key) => key >= aprStart && key <= aprEnd);
    const latest = inTaxYear[inTaxYear.length - 1] ?? todayMonth;
    const end = latest > todayMonth ? latest : todayMonth;
    return monthSpan(aprStart, end > aprEnd ? aprEnd : end);
  }

  const yearPrefix = String(now.getFullYear());
  const jan = `${yearPrefix}-01`;
  const dec = `${yearPrefix}-12`;
  const inYear = sorted.filter((key) => key.startsWith(`${yearPrefix}-`));
  const latestInYear = inYear[inYear.length - 1] ?? todayMonth;
  const end = latestInYear > todayMonth ? latestInYear : todayMonth;
  return monthSpan(jan, end > dec ? dec : end);
}

/** Builds chronological rows, cumulative running net, milestones and spending mix for the chosen period and VAT mode. */
export function buildLedgerSeries(
  summary: MoneySummaryInput | null | undefined,
  period: MoneyPeriod,
  vatMode: VatMode,
  now = new Date(),
): LedgerSeries {
  const rawMonths =
    period === "tax-year" && summary?.taxYearMonths != null
      ? summary.taxYearMonths
      : (summary?.months ?? []);
  if (rawMonths.length === 0) {
    return {
      rows: [],
      hasActivity: false,
      totalIncome: 0,
      totalSpending: 0,
      netPosition: 0,
      trough: null,
      breakEven: null,
      spendingMix: [],
    };
  }

  const byMonth = new Map<string, ResolvedMonth>();
  for (const item of rawMonths) {
    if (!item?.month) {
      continue;
    }
    byMonth.set(item.month, resolveMonth(item, vatMode));
  }

  const keys = selectMonthKeys(
    [...byMonth.keys()],
    period,
    now,
    summary?.taxYearStart,
  );
  let runningNet = 0;
  let totalIncome = 0;
  let totalSpending = 0;
  const mixTotals: LedgerKindTotals = emptyKinds();

  const rows: LedgerMonthRow[] = keys.map((month) => {
    const resolved = byMonth.get(month);
    const income = resolved?.income ?? 0;
    const spending = resolved?.spending ?? 0;
    const spendingByKind = resolved?.spendingByKind ?? emptyKinds();
    const difference = roundMoney(income - spending);
    runningNet = roundMoney(runningNet + difference);
    totalIncome = roundMoney(totalIncome + income);
    totalSpending = roundMoney(totalSpending + spending);
    mixTotals.seed = roundMoney(mixTotals.seed + spendingByKind.seed);
    mixTotals.plants = roundMoney(mixTotals.plants + spendingByKind.plants);
    mixTotals.sundries = roundMoney(
      mixTotals.sundries + spendingByKind.sundries,
    );

    return {
      month,
      income,
      spending,
      difference,
      runningNet,
      spendingByKind,
    };
  });

  const hasActivity = rows.some(
    (row) => row.income !== 0 || row.spending !== 0,
  );

  let trough: LedgerMilestone | null = null;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (
      row.runningNet < 0 &&
      (trough === null || row.runningNet < trough.runningNet)
    ) {
      trough = { month: row.month, index, runningNet: row.runningNet };
    }
  }

  let breakEven: LedgerMilestone | null = null;
  for (let index = 1; index < rows.length; index += 1) {
    if (rows[index - 1].runningNet < 0 && rows[index].runningNet >= 0) {
      breakEven = {
        month: rows[index].month,
        index,
        runningNet: rows[index].runningNet,
      };
      break;
    }
  }

  const rawMix: { kind: SpendingKindKey; label: string; amount: number }[] = [
    {
      kind: "sundries",
      label: spendingKindLabels.sundries,
      amount: mixTotals.sundries,
    },
    { kind: "seed", label: spendingKindLabels.seed, amount: mixTotals.seed },
    {
      kind: "plants",
      label: spendingKindLabels.plants,
      amount: mixTotals.plants,
    },
  ];

  const activeMix = rawMix
    .filter((item) => item.amount > 0)
    .sort(
      (a, b) =>
        b.amount - a.amount || a.label.localeCompare(b.label, i18n.locale),
    );
  const mixTotal = activeMix.reduce((sum, item) => sum + item.amount, 0);

  const spendingMix: SpendingMixItem[] = activeMix.map((item) => ({
    ...item,
    percentage: mixTotal > 0 ? Math.round((item.amount / mixTotal) * 100) : 0,
  }));

  return {
    rows,
    hasActivity,
    totalIncome,
    totalSpending,
    netPosition: roundMoney(totalIncome - totalSpending),
    trough,
    breakEven,
    spendingMix,
  };
}

/** Open invoices are payable in full, regardless of the period or VAT comparison. */
export function summaryOwed(
  summary: MoneySummaryInput | null | undefined,
): LedgerOwedSummary {
  return {
    owedToSuppliers: roundMoney(toNumber(summary?.owed, 0)),
    owedByCustomers: roundMoney(toNumber(summary?.owedToUs, 0)),
    unpaidPurchases: Math.max(
      0,
      Math.round(toNumber(summary?.unpaidPurchases, 0)),
    ),
    unpaidInvoices: Math.max(
      0,
      Math.round(toNumber(summary?.unpaidInvoices, 0)),
    ),
    vatRegistered: Boolean(summary?.vatRegistered),
  };
}

export function formatMonthLong(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) {
    return month;
  }
  return formatMonthYear(year, monthNumber - 1, i18n.locale);
}

export function formatMonthShort(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) {
    return month;
  }
  return shortMonthAndYear(year, monthNumber - 1, i18n.locale);
}

export function formatMonthAxis(month: string, includeYear: boolean): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) {
    return month;
  }
  const date = new Date(Date.UTC(year, monthNumber - 1, 15));
  return date.toLocaleDateString(i18n.bcp47, {
    month: "short",
    ...(includeYear ? { year: "2-digit" } : {}),
    timeZone: "UTC",
  });
}

export function signedMoney(value: number): string {
  const rounded = roundMoney(value);
  if (rounded > 0) {
    return `+${money(rounded)}`;
  }
  if (rounded < 0) {
    return `-${money(Math.abs(rounded))}`;
  }
  return money(0);
}

export function axisMoney(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) {
    return "£0";
  }

  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  if (abs >= 1000) {
    const thousands = abs / 1000;
    const formatted = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toFixed(1).replace(/\.0$/, "");
    return `${sign}£${formatted}k`;
  }

  return `${sign}£${abs}`;
}

/** Round currency ticks covering [minValue, maxValue], always including 0. */
export function niceMoneyTicks(minValue: number, maxValue: number): number[] {
  const lowBound = Math.min(0, minValue);
  const highBound = Math.max(0, maxValue);
  if (lowBound === 0 && highBound === 0) {
    return [0, 100];
  }

  const span = Math.max(highBound - lowBound, 1);
  const rough = span / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= rough) ?? 10 * magnitude;

  const first = Math.floor(lowBound / step) * step;
  const ticks: number[] = [];
  for (let value = first; value < highBound - step * 1e-6; value += step) {
    ticks.push(roundMoney(value));
  }
  ticks.push(roundMoney(first + ticks.length * step));

  if (!ticks.includes(0)) {
    ticks.push(0);
    ticks.sort((a, b) => a - b);
  }

  return ticks;
}

/** How each period is named in the messages. */
const periodKeys = {
  "12m": "last12Months",
  "tax-year": "taxYear",
  year: "calendarYear",
  all: "allTime",
} as const;

export const incomeLoggedLabel = (period: MoneyPeriod): string =>
  i18n.m.money.money.incomeLogged[periodKeys[period]];

export const spendingLoggedLabel = (period: MoneyPeriod): string =>
  i18n.m.money.money.spendingLogged[periodKeys[period]];

export function periodSummaryLabel(period: MoneyPeriod): string {
  switch (period) {
    case "12m":
      return i18n.m.money.money.inTheLast12Months;
    case "tax-year":
      return i18n.m.money.money.inThisTaxYear;
    case "year":
      return i18n.m.money.money.inThisCalendarYear;
    case "all":
      return i18n.m.money.money.acrossAllRecordedMonths;
  }
}

export function vatModeSentence(
  vatRegistered: boolean,
  vatMode: VatMode,
): string {
  if (vatRegistered) {
    return vatMode === "ex"
      ? i18n.m.money.money.tradeInvoicesAndSupplierInvoicesExclude
      : i18n.m.money.money.tradeInvoicesAndSupplierInvoicesInclude;
  }

  return vatMode === "inc"
    ? i18n.m.money.money.theNurseryIsntRegisteredForVat
    : i18n.m.money.money.youAreComparingSupplierInvoicesBefore;
}
