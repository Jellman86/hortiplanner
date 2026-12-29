import { formatNumber, i18n } from "./i18n";
import type { Schemas } from "./types";

export type SownMeasure = Schemas["SownMeasure"];
export type PacketShare = Schemas["PacketShare"];

/** The ways seed can be measured when sown, as staff choose them. */
export const sowingChoices: { measure: SownMeasure; readonly label: string }[] =
  [
    {
      measure: "Counted",
      get label() {
        return i18n.m.tray.sowing.choices.Counted;
      },
    },
    {
      measure: "About",
      get label() {
        return i18n.m.tray.sowing.choices.About;
      },
    },
    {
      measure: "Grams",
      get label() {
        return i18n.m.tray.sowing.choices.Grams;
      },
    },
    {
      measure: "Packet",
      get label() {
        return i18n.m.tray.sowing.choices.Packet;
      },
    },
    {
      measure: "Unknown",
      get label() {
        return i18n.m.tray.sowing.choices.Unknown;
      },
    },
  ];

export const packetShares: { share: PacketShare; readonly label: string }[] = [
  {
    share: "Whole",
    get label() {
      return i18n.m.tray.sowing.packetShares.Whole;
    },
  },
  {
    share: "Half",
    get label() {
      return i18n.m.tray.sowing.packetShares.Half;
    },
  },
  {
    share: "Part",
    get label() {
      return i18n.m.tray.sowing.packetShares.Part;
    },
  },
];

/** Whether seed measured this way starts the tray with a number of plants. */
export const startsCounted = (measure: SownMeasure | null | undefined) =>
  !measure || measure === "Counted";

function num(value: number): string {
  return i18n.locale === "en"
    ? String(value)
    : formatNumber(value, i18n.locale);
}

/** How seed was sown, in words: "about 200 seeds", "0.5 g", "a half packet (approx. 250 seeds)". */
export function sowingWords(sowing: {
  sownAs?: SownMeasure | null;
  sownAmount?: number | string | null;
  packetShare?: PacketShare | null;
  packetSays?: string | null;
}): string {
  const amount = Number(sowing.sownAmount ?? 0);
  const m = i18n.m.tray.sowing;

  switch (sowing.sownAs) {
    case "About":
      return i18n.plural(m.aboutSeeds, amount, { count: num(amount) });
    case "Grams":
      return i18n.t(m.grams, { amount: num(amount) });
    case "Packet": {
      const share =
        sowing.packetShare === "Whole"
          ? amount > 1
            ? i18n.plural(m.wholePackets, amount, { count: num(amount) })
            : m.wholePacket
          : sowing.packetShare === "Half"
            ? m.halfPacket
            : m.partPacket;
      return sowing.packetSays ? `${share} (${sowing.packetSays})` : share;
    }
    case "Unknown":
      return m.notKnown;
    default:
      return "";
  }
}

type Sowing = Parameters<typeof sowingWords>[0];

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The seed that went into a tray nobody has counted since, as it reads before a plant's name: "About 200 seeds of". */
export function seedAmount(sown: Sowing | null | undefined): string {
  const m = i18n.m.tray.sowing;
  switch (sown?.sownAs) {
    case "About": {
      const count = Number(sown.sownAmount ?? 0);
      return i18n.plural(m.aboutSeedsOf, count, { count: num(count) });
    }
    case "Grams":
      return i18n.t(m.gramsOf, { amount: num(Number(sown.sownAmount ?? 0)) });
    case "Packet": {
      const count = Number(sown.sownAmount ?? 0);
      return sown.packetShare === "Whole"
        ? count > 1
          ? i18n.plural(m.packetsOf, count, { count: num(count) })
          : m.aPacketOf
        : sown.packetShare === "Half"
          ? m.halfPacketOf
          : m.partPacketOf;
    }
    default:
      return m.someOf;
  }
}

/** Whether a tray's seed was measured at all, so there's an amount to tell people. "Don't know" isn't one. */
export const measured = (sown: Sowing | null | undefined): sown is Sowing =>
  !!sown?.sownAs && sown.sownAs !== "Counted" && sown.sownAs !== "Unknown";

/** The seed that went into a tray nobody has counted since, on its own: "About 200 seeds", or "Not known". */
export const seedOnly = (sown: Sowing | null | undefined) =>
  measured(sown) ? capital(sowingWords(sown)) : i18n.m.tray.sowing.notKnownCap;

/** The same, to go in brackets after a plant's name: "about 200 seeds", or "amount not known". */
export const seedNote = (sown: Sowing | null | undefined) =>
  measured(sown)
    ? sowingWords(sown).replace(/^./, (first) => first.toLowerCase())
    : i18n.m.tray.sowing.amountNotKnown;

/** How many of a batch are in a tray, roughly if only guessed, or the seed that went in if nobody has counted them. */
export const lineAmount = (line: {
  quantity: number | string;
  notCounted?: boolean;
  rough?: boolean;
  sown?: Sowing | null;
}) =>
  line.notCounted
    ? seedAmount(line.sown)
    : line.rough
      ? i18n.t(i18n.m.tray.sowing.aboutLine, {
          count: num(Number(line.quantity)),
        })
      : num(Number(line.quantity));
