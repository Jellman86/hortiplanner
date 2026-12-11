import { money } from "./work";

export type MoneyPeriod = "12m" | "year" | "all";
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
  { value: "12m", label: "Last 12 months" },
  { value: "year", label: "This calendar year" },
  { value: "all", label: "All time" },
];

export const vatChoices: { value: VatMode; label: string }[] = [
  { value: "ex", label: "Excluding VAT" },
  { value: "inc", label: "Including VAT" },
];

const spendingKindLabels: Record<SpendingKindKey, string> = {
  sundries: "Compost, pots and sundries",
  seed: "Seeds",
  plants: "Bought-in plants",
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
  const rawMonths = summary?.months ?? [];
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

  const keys = selectMonthKeys([...byMonth.keys()], period, now);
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
      (a, b) => b.amount - a.amount || a.label.localeCompare(b.label, "en-GB"),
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

/** Extracts supplier and customer unpaid totals in the selected VAT mode with safe fallbacks for mocked responses. */
export function summaryOwed(
  summary: MoneySummaryInput | null | undefined,
  vatMode: VatMode,
): LedgerOwedSummary {
  const owedGross = roundMoney(toNumber(summary?.owed, 0));
  const owedToUsGross = roundMoney(toNumber(summary?.owedToUs, 0));
  const owedNet = roundMoney(toNumber(summary?.owedNet, owedGross));
  const owedToUsNet = roundMoney(toNumber(summary?.owedToUsNet, owedToUsGross));

  return {
    owedToSuppliers: vatMode === "ex" ? owedNet : owedGross,
    owedByCustomers: vatMode === "ex" ? owedToUsNet : owedToUsGross,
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
  return new Date(Date.UTC(year, monthNumber - 1, 15)).toLocaleDateString(
    "en-GB",
    {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  );
}

export function formatMonthShort(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) {
    return month;
  }
  return new Date(Date.UTC(year, monthNumber - 1, 15)).toLocaleDateString(
    "en-GB",
    {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    },
  );
}

export function formatMonthAxis(month: string, includeYear: boolean): string {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) {
    return month;
  }
  const date = new Date(Date.UTC(year, monthNumber - 1, 15));
  const shortMonth = date.toLocaleDateString("en-GB", {
    month: "short",
    timeZone: "UTC",
  });
  return includeYear ? `${shortMonth} ${String(year).slice(-2)}` : shortMonth;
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

export function unpaidBillsLabel(count: number): string {
  if (count === 0) {
    return "No unpaid supplier bills";
  }
  return count === 1
    ? "1 unpaid supplier bill"
    : `${count} unpaid supplier bills`;
}

export function unpaidInvoicesLabel(count: number): string {
  if (count === 0) {
    return "No unpaid customer invoices";
  }
  return count === 1
    ? "1 unpaid customer invoice"
    : `${count} unpaid customer invoices`;
}

export function periodSummaryLabel(period: MoneyPeriod): string {
  switch (period) {
    case "12m":
      return "In the last 12 months";
    case "year":
      return "In this calendar year";
    case "all":
      return "Across all recorded months";
  }
}

export function vatModeSentence(
  vatRegistered: boolean,
  vatMode: VatMode,
): string {
  if (vatRegistered) {
    return vatMode === "ex"
      ? "The nursery is registered for VAT, so the figures below leave out the VAT on trade invoices and purchases. Till takings are shown as entered, because they don't record how much VAT is in them."
      : "The nursery is registered for VAT, and you are viewing figures with VAT included to compare cash flow. Switch to Excluding VAT for figures without VAT.";
  }

  return vatMode === "inc"
    ? "The nursery isn't registered for VAT, so the figures below include any VAT paid on purchases because it can't be claimed back."
    : "The nursery isn't registered for VAT, and you are viewing figures before VAT to compare net costs. Switch to Including VAT for what actually left the bank.";
}

export interface MilestonePillRequest {
  id: "trough" | "breakEven";
  anchorX: number;
  anchorY: number;
  width: number;
  height: number;
  preferBelow?: boolean;
}

export interface MilestonePillPlacement {
  id: "trough" | "breakEven";
  x: number;
  y: number;
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function boxesOverlap(
  first: { x: number; y: number; width: number; height: number },
  second: { x: number; y: number; width: number; height: number },
  padding = 6,
): boolean {
  return (
    first.x < second.x + second.width + padding &&
    first.x + first.width + padding > second.x &&
    first.y < second.y + second.height + padding &&
    first.y + first.height + padding > second.y
  );
}

/** Places up to two annotation pills within the SVG plot bounds so they never clip or overlap each other. */
export function placeMilestonePills(
  bounds: { left: number; right: number; top: number; bottom: number },
  requests: MilestonePillRequest[],
): MilestonePillPlacement[] {
  const placements: MilestonePillPlacement[] = [];

  for (const req of requests) {
    const maxWidth = Math.max(1, bounds.right - bounds.left);
    const pillWidth = Math.min(req.width, maxWidth);
    const minX = bounds.left;
    const maxX = Math.max(bounds.left, bounds.right - pillWidth);
    const minY = bounds.top;
    const maxY = Math.max(bounds.top, bounds.bottom - req.height);

    const centeredX = clamp(req.anchorX - pillWidth / 2, minX, maxX);
    const aboveY = clamp(req.anchorY - req.height - 12, minY, maxY);
    const belowY = clamp(req.anchorY + 14, minY, maxY);

    const candidates: { x: number; y: number }[] = req.preferBelow
      ? [
          { x: centeredX, y: belowY },
          { x: centeredX, y: aboveY },
        ]
      : [
          { x: centeredX, y: aboveY },
          { x: centeredX, y: belowY },
        ];

    for (const prev of placements) {
      const shiftRightX = clamp(prev.x + prev.width + 8, minX, maxX);
      const shiftLeftX = clamp(prev.x - pillWidth - 8, minX, maxX);
      const stackAboveY = clamp(prev.y - req.height - 8, minY, maxY);
      const stackBelowY = clamp(prev.y + prev.height + 8, minY, maxY);

      candidates.push(
        { x: centeredX, y: stackAboveY },
        { x: centeredX, y: stackBelowY },
        { x: shiftRightX, y: candidates[0].y },
        { x: shiftLeftX, y: candidates[0].y },
        { x: shiftRightX, y: stackAboveY },
        { x: shiftLeftX, y: stackBelowY },
      );
    }

    const chosen =
      candidates.find((candidate) =>
        placements.every(
          (prev) =>
            !boxesOverlap(
              { ...candidate, width: pillWidth, height: req.height },
              prev,
            ),
        ),
      ) ?? candidates[0];

    placements.push({
      id: req.id,
      x: chosen.x,
      y: chosen.y,
      width: pillWidth,
      height: req.height,
    });
  }

  return placements;
}
