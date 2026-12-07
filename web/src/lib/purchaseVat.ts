// The VAT on a supplier's invoice, worked out the way most invoices do it: each item is listed before VAT, and the VAT
// is added to the total. Each item's share is worked out too, so the purchase still records VAT line by line.

export interface PurchaseVatLine {
  /** The item's cost before VAT, as typed. */
  net: string;
  /** The VAT rate as a percentage, such as 20 or 0. */
  vatRate: number;
  /** The VAT the person typed themselves, kept while `vatTyped` is true. */
  vat: string;
  vatTyped: boolean;
}

/**
 * The rates an item can be at: the standard and reduced rates for the purchase's day, none, and the line's own rate
 * if it isn't among them, each once so a select never silently snaps to another rate.
 */
export function purchaseRates(
  standard: number,
  reduced: number,
  current?: number,
): number[] {
  return [
    ...new Set(
      current === undefined
        ? [standard, reduced, 0]
        : [standard, reduced, 0, current],
    ),
  ];
}

/**
 * Moves lines whose VAT wasn't typed by hand from the previous day's standard or reduced rate to the new day's rate.
 * Lines with typed VAT or at another rate (such as 0%) stay as they are.
 */
export function remapLineVatRates<
  T extends { vatRate: number; vatTyped: boolean },
>(
  lines: T[],
  from: { standard: number; reduced: number },
  to: { standard: number; reduced: number },
): T[] {
  if (from.standard === to.standard && from.reduced === to.reduced) {
    return lines;
  }

  return lines.map((line) => {
    if (line.vatTyped) {
      return line;
    }

    if (line.vatRate === from.standard) {
      return { ...line, vatRate: to.standard };
    }

    if (line.vatRate === from.reduced) {
      return { ...line, vatRate: to.reduced };
    }

    return line;
  });
}

/** A typed amount in whole pence, or null when it isn't a number. */
export function pence(text: string): number | null {
  const trimmed = text.trim().replace(/^£\s*/, "");

  if (
    trimmed === "" ||
    !/^-?\d*(?:\.\d*)?$/.test(trimmed) ||
    trimmed === "." ||
    trimmed === "-"
  ) {
    return null;
  }

  return Math.round(Number(trimmed) * 100);
}

const asPounds = (inPence: number) => (inPence / 100).toFixed(2);

/**
 * The VAT for each line that the person hasn't typed in, as pounds and pence, or "" where the cost isn't a number yet.
 * For each rate, the lines' VAT adds up to the VAT on their total, rounded to the penny, as the invoice shows it; the
 * pennies left over from rounding go to the lines that were nearest to the next penny up.
 */
export function workedOutVat(lines: PurchaseVatLine[]): string[] {
  const result = lines.map(() => "");
  const rates = new Set(lines.map((line) => line.vatRate));

  for (const rate of rates) {
    const group = lines
      .map((line, index) => ({ index, net: pence(line.net) }))
      .filter(
        (item): item is { index: number; net: number } =>
          !lines[item.index].vatTyped &&
          lines[item.index].vatRate === rate &&
          item.net !== null,
      );

    if (group.length === 0) {
      continue;
    }

    const exact = group.map((item) => (item.net * rate) / 100);
    // A tiny allowance, so a figure such as 349.825 isn't rounded the wrong way by floating point.
    const whole = exact.map((value) => Math.floor(value + 1e-9));
    const total = Math.round(
      exact.reduce((sum, value) => sum + value, 0) + 1e-9,
    );
    let left = total - whole.reduce((sum, value) => sum + value, 0);
    const order = exact
      .map((value, at) => ({ at, part: value - whole[at] }))
      .sort((a, b) => b.part - a.part || a.at - b.at);

    for (const { at } of order) {
      if (left <= 0) {
        break;
      }

      whole[at] += 1;
      left -= 1;
    }

    group.forEach((item, at) => (result[item.index] = asPounds(whole[at])));
  }

  return result;
}

/** The VAT each line will be saved with: what the person typed, or else what was worked out. */
export function lineVat(lines: PurchaseVatLine[]): string[] {
  const worked = workedOutVat(lines);
  return lines.map((line, index) => (line.vatTyped ? line.vat : worked[index]));
}

/** The purchase's totals, with the VAT at each rate, highest rate first, as the invoice shows them. */
export function purchaseTotals(lines: PurchaseVatLine[]): {
  net: number;
  vat: { rate: number; vat: number }[];
  total: number;
} {
  const vats = lineVat(lines).map((text) => pence(text) ?? 0);
  const net = lines.reduce((sum, line) => sum + (pence(line.net) ?? 0), 0);
  const byRate = new Map<number, number>();
  lines.forEach((line, index) =>
    byRate.set(line.vatRate, (byRate.get(line.vatRate) ?? 0) + vats[index]),
  );
  const vat = [...byRate]
    .filter(([rate, amount]) => rate > 0 || amount !== 0)
    .sort(([a], [b]) => b - a)
    .map(([rate, amount]) => ({ rate, vat: amount / 100 }));

  return {
    net: net / 100,
    vat,
    total: (net + vats.reduce((sum, amount) => sum + amount, 0)) / 100,
  };
}

/**
 * Picks the VAT rate for each saved line of a purchase: the rate whose worked-out VAT matches what was saved,
 * or keeps the saved figure as typed when none does (or when the rates aren't known).
 */
export function matchPurchaseVatRates(
  lines: { netCost: number | string; vat: number | string }[],
  standardRate: number,
  reducedRate: number,
  ratesKnown = true,
): PurchaseVatLine[] {
  const saved = lines.map((line) => ({
    net: Number(line.netCost).toFixed(2),
    vat: Number(line.vat).toFixed(2),
  }));

  if (!ratesKnown) {
    return saved.map((line) => ({
      net: line.net,
      vatRate: standardRate,
      vat: line.vat,
      vatTyped: true,
    }));
  }

  const candidates = [...new Set([standardRate, reducedRate, 0])];

  // Pick a candidate rate per line: an exact single-line match first, or within a penny for lines that
  // shared a rounded invoice total.
  const matched: PurchaseVatLine[] = saved.map((line) => {
    const netPence = pence(line.net);
    const vatPence = pence(line.vat);

    if (netPence === null || vatPence === null) {
      return {
        net: line.net,
        vatRate: standardRate,
        vat: line.vat,
        vatTyped: true,
      };
    }

    const exact = candidates.find(
      (rate) => Math.round((netPence * rate) / 100 + 1e-9) === vatPence,
    );

    if (exact !== undefined) {
      return { net: line.net, vatRate: exact, vat: "", vatTyped: false };
    }

    const nearby = candidates.find((rate) => {
      const share = (netPence * rate) / 100;
      return (
        rate > 0 &&
        (Math.floor(share + 1e-9) === vatPence ||
          Math.ceil(share - 1e-9) === vatPence)
      );
    });

    if (nearby !== undefined) {
      return { net: line.net, vatRate: nearby, vat: "", vatTyped: false };
    }

    return {
      net: line.net,
      vatRate: standardRate,
      vat: line.vat,
      vatTyped: true,
    };
  });

  // Check the worked-out VAT across the whole purchase: any line that doesn't land on its saved penny
  // keeps its saved figure as typed, so opening a purchase never changes a figure by itself.
  for (;;) {
    const worked = workedOutVat(matched);
    let changed = false;

    for (let index = 0; index < matched.length; index += 1) {
      if (!matched[index].vatTyped && worked[index] !== saved[index].vat) {
        matched[index] = {
          ...matched[index],
          vat: saved[index].vat,
          vatTyped: true,
        };
        changed = true;
      }
    }

    if (!changed) {
      break;
    }
  }

  return matched;
}
