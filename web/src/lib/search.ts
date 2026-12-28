import ArrowRight from "@lucide/svelte/icons/arrow-right";
import Bell from "@lucide/svelte/icons/bell";
import Move from "@lucide/svelte/icons/move";
import Plus from "@lucide/svelte/icons/plus";
import Printer from "@lucide/svelte/icons/printer";
import ScanLine from "@lucide/svelte/icons/scan-line";
import Settings from "@lucide/svelte/icons/settings";
import Sparkles from "@lucide/svelte/icons/sparkles";
import SprayCan from "@lucide/svelte/icons/spray-can";
import { shortDayLabel } from "./dates";
import { i18n } from "./i18n";
import { invoiceNumber } from "./invoices";
import { kindLabel } from "./places";
import { plantCategoryWord } from "./plantCreation";
import { stageLabel } from "./production";
import { hubs, shown, type HubPage } from "./sections";
import { formatSeedRemainingCompact, isActiveSeedStock } from "./seedStock";
import { settingsGroups, type SettingsPage } from "./settings";
import type { Schemas } from "./types";
import { money, plantName } from "./work";

// Search from the bar along the top, on a phone or a desk: trays, batches, plants, seed stock, places, business records
// and the pages and everyday actions this person can reach. The server decides what each list holds, so it can't show
// anyone something they couldn't already open.

type Container = Schemas["ContainerResponse"];
type Plant = Schemas["PlantResponse"];
type Place = Schemas["LocationResponse"];
type SeedStock = Schemas["SeedStockResponse"];
type Supplier = Schemas["SupplierResponse"];
type Purchase = Schemas["PurchaseResponse"];
type Customer = Schemas["CustomerResponse"];
type Invoice = Schemas["InvoiceSummary"];

export type SearchAction =
  "home" | "start" | "treat" | "moveMany" | "labelSheets" | "needs" | "ask";

/** Where a result goes. */
export type SearchTarget =
  | { kind: "tray"; label: string }
  /** A label typed or scanned that isn't in the lists: opened as Record work would. */
  | { kind: "label"; code: string }
  | { kind: "plant"; id: string }
  | { kind: "place"; id: string }
  | { kind: "batch"; batchId: string }
  | { kind: "seedStock"; id: string }
  | { kind: "supplier"; id: string }
  | { kind: "purchase"; id: string }
  | { kind: "customer"; id: string }
  | { kind: "invoice"; id: string }
  | { kind: "page"; page: HubPage }
  /** A page of Settings, or Settings itself. */
  | { kind: "settings"; page: SettingsPage | null }
  | { kind: "action"; action: SearchAction };

export type GroupName =
  | "label"
  | "trays"
  | "batches"
  | "plants"
  | "seedStock"
  | "places"
  | "suppliers"
  | "purchases"
  | "customers"
  | "invoices"
  | "pages";

export type SearchResult = {
  /** Unique across every group, for the list and for keeping the chosen row when the results change. */
  key: string;
  group: GroupName;
  title: string;
  /** What it is and where, in a few words. */
  detail: string;
  /** Why it matched, when that isn't in the title or the detail, such as the batch code. */
  why?: string;
  /** A label code, shown apart in fixed-width figures. */
  code?: string;
  /** Its own icon, such as a page's from the sidebar, in place of its group's. */
  icon?: typeof ArrowRight;
  target: SearchTarget;
  score: number;
};

export type SearchGroup = {
  name: GroupName;
  heading: string;
  results: SearchResult[];
  /** How many more matched than are shown. */
  more: number;
};

export type SearchSources = {
  containers: Container[];
  plants: Plant[];
  places: Place[];
  seedStock?: SeedStock[];
  suppliers?: Supplier[];
  purchases?: Purchase[];
  customers?: Customer[];
  invoices?: Invoice[];
};

export type SearchContext = {
  isOwner: boolean;
  canAsk: boolean;
  isPhone?: boolean;
};

const headings: Record<GroupName, string> = {
  get label() {
    return i18n.m.ask.search.headings.label;
  },
  get trays() {
    return i18n.m.ask.search.headings.trays;
  },
  get batches() {
    return i18n.m.ask.search.headings.batches;
  },
  get plants() {
    return i18n.m.ask.search.headings.plants;
  },
  get seedStock() {
    return i18n.m.ask.search.headings.seedStock;
  },
  get places() {
    return i18n.m.ask.search.headings.places;
  },
  get suppliers() {
    return i18n.m.ask.search.headings.suppliers;
  },
  get purchases() {
    return i18n.m.ask.search.headings.purchases;
  },
  get customers() {
    return i18n.m.ask.search.headings.customers;
  },
  get invoices() {
    return i18n.m.ask.search.headings.invoices;
  },
  get pages() {
    return i18n.m.ask.search.headings.pages;
  },
};

// The order groups take when their best matches are equally good.
// Plants before trays, so twelve trays of one plant don't bury the plant itself; a code still wins on its score.
const order: GroupName[] = [
  "label",
  "plants",
  "trays",
  "batches",
  "seedStock",
  "places",
  "suppliers",
  "purchases",
  "customers",
  "invoices",
  "pages",
];

/** How many of each kind are listed before "more match". */
export const perGroup = 5;

const fold = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

export const wordsIn = (text: string) =>
  fold(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** Letters and figures only, so "c 12", "C-12" and "c12" are the same code. */
const compact = (text: string) => fold(text).replace(/[^\p{L}\p{N}]+/gu, "");

/** The number in a code, so "12" finds C000012 and P0012. */
const numberIn = (code: string) => {
  const digits = /(\d+)$/u.exec(code)?.[1];
  return digits ? Number(digits) : null;
};

/** Whether two words are one slip of the keyboard apart: a letter missing, added, changed or swapped. */
export function oneSlipApart(a: string, b: string): boolean {
  if (a === b) {
    return true;
  }

  if (Math.abs(a.length - b.length) > 1) {
    return false;
  }

  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) {
    i++;
  }

  const restA = a.slice(i);
  const restB = b.slice(i);

  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA.length > 1 &&
      restA[0] === restB[1] &&
      restA[1] === restB[0] &&
      restA.slice(2) === restB.slice(2))
  );
}

type Fields = {
  /** Label and batch codes: an exact code is the best match there is. */
  codes?: string[];
  /** The name it's shown by. */
  name: string;
  /** Anything else it can be found by, such as its place or another name. */
  other?: string[];
};

/** Normalises short tray inputs like "15", "c15" or "tray 15" into a full label code like "C000015". */
export function normalizeTrayCode(input: string): string | null {
  const trimmed = input.trim();
  const match = /^(?:tray\s+)?c?\s*(\d+)$/iu.exec(trimmed);
  if (!match) return null;
  const digits = match[1];
  const value = Number(digits);
  if (!Number.isInteger(value) || value < 1) return null;
  return `C${digits.padStart(6, "0")}`;
}

/** How well a query matches, or 0 for not at all. Higher is better. */
export function scoreOf(query: string, fields: Fields): number {
  // Compared word by word, so punctuation such as a variety's quotation marks doesn't get in the way.
  const words = wordsIn(query);
  const typed = words.join(" ");

  if (words.length === 0) {
    return 0;
  }

  const typedCode = compact(query);
  const typedNumber = /^\d+$/u.test(typedCode) ? Number(typedCode) : null;
  // A letter and a number, such as "c12", finds the code with that letter and number: C000012.
  const lettered = /^([a-z])(\d+)$/u.exec(typedCode);
  // "tray 15" or "tray c15" finds C000015.
  const traySpoken = /^tray\s+c?\s*(\d+)$/iu.exec(typed);
  let best = 0;

  for (const code of fields.codes ?? []) {
    const each = compact(code);

    if (each === typedCode) {
      return 1000;
    }

    if (typedCode.length >= 2 && each.startsWith(typedCode)) {
      best = Math.max(best, 700 - (each.length - typedCode.length));
    } else if (typedNumber !== null && numberIn(code) === typedNumber) {
      best = Math.max(best, 650);
    } else if (
      lettered &&
      each.startsWith(lettered[1]) &&
      numberIn(code) === Number(lettered[2])
    ) {
      best = Math.max(best, 660);
    } else if (
      traySpoken &&
      each.startsWith("c") &&
      numberIn(code) === Number(traySpoken[1])
    ) {
      best = Math.max(best, 660);
    }
  }

  const nameWords = wordsIn(fields.name);
  const name = nameWords.join(" ");
  const otherWords = (fields.other ?? []).flatMap(wordsIn);
  const begins = (known: string[], word: string) =>
    known.some((each) => each.startsWith(word));

  if (name === typed) {
    best = Math.max(best, 900);
  } else if (name.startsWith(typed)) {
    best = Math.max(best, 550);
  } else if (words.every((word) => begins(nameWords, word))) {
    // Every word typed begins a word of the name, in any order: "hidcote lav".
    best = Math.max(best, begins([nameWords[0] ?? ""], words[0]) ? 450 : 400);
  } else if (
    words.every((word) => begins([...nameWords, ...otherWords], word))
  ) {
    // Some of it from elsewhere, such as "lavender greenhouse 2". More of it in the name is better.
    const inName = words.filter((word) => begins(nameWords, word)).length;
    best = Math.max(best, 250 + 20 * inName);
  } else if (words.length === 1 && typed.length >= 3 && name.includes(typed)) {
    // Part of a word, such as "vender".
    best = Math.max(best, 120);
  } else if (
    words.every(
      (word) =>
        begins([...nameWords, ...otherWords], word) ||
        (word.length >= 4 &&
          nameWords.some(
            (each) =>
              oneSlipApart(word, each) ||
              // Against only the start of a longer word, a slip needs a longer word typed, or "move" finds Money.
              (word.length >= 5 &&
                oneSlipApart(word, each.slice(0, word.length))),
          )),
    )
  ) {
    // A slip of the keyboard in the name, such as "lavendar".
    best = Math.max(best, 80);
  }

  return best;
}

/** The parts of a text a query matched, to show them in bold. */
export function highlight(
  text: string,
  query: string,
): { text: string; hit: boolean }[] {
  const words = wordsIn(query);

  if (words.length === 0) {
    return [{ text, hit: false }];
  }

  const folded = fold(text);
  // Folding can change the length of a letter with an accent, so only highlight when it doesn't.
  if (folded.length !== text.length) {
    return [{ text, hit: false }];
  }

  const hits = new Array<boolean>(text.length).fill(false);
  const pattern = /[\p{L}\p{N}]+/gu;

  for (const match of folded.matchAll(pattern)) {
    const word = match[0];
    const longest = Math.max(
      0,
      ...words
        .filter((each) => word.startsWith(each))
        .map((each) => each.length),
    );

    for (let i = 0; i < longest; i++) {
      hits[match.index + i] = true;
    }
  }

  const parts: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts.at(-1);

    if (last && last.hit === hits[i]) {
      last.text += text[i];
    } else {
      parts.push({ text: text[i], hit: hits[i] });
    }
  }

  return parts;
}

const containerKind = (kind: Container["kind"]) =>
  i18n.m.ask.search.resultDetails.containerKind[kind] ??
  i18n.m.ask.search.resultDetails.containerKind.Tray;

const emptyContainerLabel = (kind: Container["kind"]) =>
  i18n.m.ask.search.resultDetails.emptyContainer[kind] ??
  i18n.m.ask.search.resultDetails.emptyContainer.Tray;

const listOf = (names: string[]) =>
  names.length <= 1
    ? (names[0] ?? "")
    : i18n.t(i18n.m.ask.search.resultDetails.listPair, {
        first: names.slice(0, -1).join(", "),
        last: names.at(-1) ?? "",
      });

function trayResults(query: string, containers: Container[]): SearchResult[] {
  return containers.flatMap((container): SearchResult[] => {
    // Two lines of the same plant are said once.
    const names = [
      ...new Set(
        container.contents.map((line) =>
          plantName(line.commonName, line.variety),
        ),
      ),
    ];
    const batchCodes = [
      ...new Set(container.contents.map((line) => line.traceabilityCode)),
    ];
    const title = listOf(names) || emptyContainerLabel(container.kind);
    const botanicals = container.contents
      .map((line) => line.botanicalName ?? "")
      .filter(Boolean);
    // Its own code counts for more than its batches', so "12" puts C000012 above the tray of batch B000012.
    const own = scoreOf(query, {
      codes: [container.labelCode],
      name: title,
      other: [
        ...botanicals,
        container.locationName ?? "",
        container.potSizeName ?? "",
        container.stage ? stageLabel(container.stage) : "",
      ],
    });
    const byBatch = batchCodes
      .map((code) => ({
        code,
        score: scoreOf(query, { codes: [code], name: "" }),
      }))
      .sort((a, b) => b.score - a.score)[0];
    const fromBatch = byBatch && byBatch.score > 0 ? byBatch.score - 50 : 0;
    const score = Math.max(own, fromBatch);

    if (score === 0) {
      return [];
    }

    return [
      {
        key: `tray:${container.id}`,
        group: "trays",
        title,
        detail: [
          container.kind === "Tray" ? null : containerKind(container.kind),
          container.locationName ??
            i18n.m.ask.search.resultDetails.noPlaceRecorded,
          container.stage ? stageLabel(container.stage) : null,
        ]
          .filter(Boolean)
          .join(" · "),
        why:
          fromBatch > own
            ? i18n.t(i18n.m.ask.search.resultDetails.fromBatch, {
                code: byBatch.code,
              })
            : undefined,
        code: container.labelCode,
        target: { kind: "tray", label: container.labelCode },
        score,
      },
    ];
  });
}

/** Batches, found by their code alone: by plant they're under Trays and Plants already. */
function batchResults(query: string, containers: Container[]): SearchResult[] {
  const batches = new Map<
    string,
    { code: string; name: string; trays: number }
  >();

  for (const container of containers) {
    for (const line of new Map(
      container.contents.map((each) => [each.batchId, each]),
    ).values()) {
      const known = batches.get(line.batchId);
      batches.set(line.batchId, {
        code: line.traceabilityCode,
        name: plantName(line.commonName, line.variety),
        trays: (known?.trays ?? 0) + 1,
      });
    }
  }

  return [...batches].flatMap(([batchId, batch]): SearchResult[] => {
    const score = scoreOf(query, { codes: [batch.code], name: "" });

    return score >= 650
      ? [
          {
            key: `batch:${batchId}`,
            group: "batches",
            title: batch.name,
            detail: i18n.plural(
              i18n.m.ask.search.resultDetails.batchDetail,
              batch.trays,
            ),
            code: batch.code,
            target: { kind: "batch", batchId },
            score,
          },
        ]
      : [];
  });
}

function plantResults(
  query: string,
  plants: Plant[],
  containers: Container[],
): SearchResult[] {
  const growing = new Map<string, number>();
  for (const container of containers) {
    for (const plantId of new Set(
      container.contents.map((line) => line.plantId),
    )) {
      growing.set(plantId, (growing.get(plantId) ?? 0) + 1);
    }
  }

  return plants
    .filter((plant) => !plant.archived)
    .flatMap((plant): SearchResult[] => {
      const title = plantName(plant.commonName, plant.variety);
      const score = scoreOf(query, {
        name: title,
        other: [
          plant.botanicalName ?? "",
          plant.category ?? "",
          plantCategoryWord(plant.category ?? ""),
        ],
      });

      if (score === 0) {
        return [];
      }

      const trays = growing.get(plant.id) ?? 0;

      return [
        {
          key: `plant:${plant.id}`,
          group: "plants",
          title,
          detail: [
            plant.botanicalName,
            trays > 0
              ? i18n.plural(i18n.m.ask.search.resultDetails.growingIn, trays)
              : i18n.m.ask.search.resultDetails.noneGrowingNow,
          ]
            .filter(Boolean)
            .join(" · "),
          why:
            plant.category &&
            wordsIn(query).some((word) =>
              wordsIn(
                `${plant.category} ${plantCategoryWord(plant.category ?? "")}`,
              ).some((each) => each.startsWith(word)),
            )
              ? i18n.t(i18n.m.ask.search.resultDetails.listedUnder, {
                  category: plantCategoryWord(plant.category),
                })
              : undefined,
          target: { kind: "plant", id: plant.id },
          score,
        },
      ];
    });
}

function placeResults(query: string, places: Place[]): SearchResult[] {
  return places
    .filter((place) => !place.archived)
    .flatMap((place): SearchResult[] => {
      // The path ends with the place's own name: what's before it is where it is.
      const within = place.path.endsWith(place.name)
        ? place.path.slice(0, -place.name.length).replace(/,\s*$/u, "")
        : "";
      const score = scoreOf(query, {
        codes: [place.labelCode],
        name: place.name,
        other: [within, kindLabel(place.kind)],
      });

      return score > 0
        ? [
            {
              key: `place:${place.id}`,
              group: "places",
              title: place.name,
              detail: within
                ? i18n.t(i18n.m.ask.search.resultDetails.placeIn, {
                    kind: kindLabel(place.kind),
                    within,
                  })
                : kindLabel(place.kind),
              code: place.labelCode,
              target: { kind: "place", id: place.id },
              score,
            },
          ]
        : [];
    });
}

function seedStockResults(query: string, items: SeedStock[]): SearchResult[] {
  return items.flatMap((item): SearchResult[] => {
    const title = item.plantName?.trim() || item.description;
    const raw = scoreOf(query, {
      codes: item.sourceReference ? [item.sourceReference] : undefined,
      name: title,
      other: [
        item.plantName?.trim() ? item.description : "",
        item.botanicalName ?? "",
        item.supplierName ?? "",
        item.sourceReference ?? "",
        item.locationPath ?? "",
        item.locationName ?? "",
      ],
    });

    if (raw === 0) {
      return [];
    }

    // Active lots always rank ahead of finished or discarded ones when both match.
    const active = isActiveSeedStock(item) && !item.isClosed;
    const score = active ? raw : Math.max(1, Math.round(raw * 0.05));
    const remaining = formatSeedRemainingCompact(
      item.remainingAmount,
      item.unit,
      item.remainingUncertain,
      item.status,
    );
    const box = item.locationPath || item.locationName;

    return [
      {
        key: `seedStock:${item.id}`,
        group: "seedStock",
        title,
        detail: [remaining, item.supplierName, box].filter(Boolean).join(" · "),
        code: item.sourceReference || undefined,
        target: { kind: "seedStock", id: item.id },
        score,
      },
    ];
  });
}

function supplierResults(query: string, suppliers: Supplier[]): SearchResult[] {
  return suppliers
    .filter((supplier) => !supplier.archived)
    .flatMap((supplier): SearchResult[] => {
      const registration = supplier.passportRegistrationNumber?.trim() || "";
      const score = scoreOf(query, {
        codes: registration ? [registration] : undefined,
        name: supplier.name,
        other: [
          supplier.contactName ?? "",
          registration,
          supplier.otherRegistrations ?? "",
          supplier.accountReference ?? "",
          supplier.supplies ?? "",
        ],
      });

      if (score === 0) {
        return [];
      }

      const detail =
        [
          supplier.contactName,
          supplier.supplies,
          registration
            ? i18n.t(i18n.m.ask.search.resultDetails.registration, {
                registration,
              })
            : null,
        ]
          .filter(Boolean)
          .join(" · ") || i18n.m.ask.search.resultDetails.supplier;

      return [
        {
          key: `supplier:${supplier.id}`,
          group: "suppliers",
          title: supplier.name,
          detail,
          target: { kind: "supplier", id: supplier.id },
          score,
        },
      ];
    });
}

function purchaseResults(query: string, purchases: Purchase[]): SearchResult[] {
  return purchases
    .filter((purchase) => !purchase.voided)
    .flatMap((purchase): SearchResult[] => {
      const reference = purchase.reference?.trim() || "";
      const dateLabel = shortDayLabel(purchase.purchasedOn);
      const paidLabel = purchase.paidOn ? shortDayLabel(purchase.paidOn) : "";
      const score = scoreOf(query, {
        codes: reference ? [reference] : undefined,
        name: purchase.supplierName,
        other: [
          reference,
          purchase.purchasedOn,
          dateLabel,
          purchase.paidOn ?? "",
          paidLabel,
        ],
      });

      if (score === 0) {
        return [];
      }

      const total = Number(purchase.netTotal) + Number(purchase.vatTotal);
      const detail = [
        dateLabel,
        Number.isFinite(total) && total > 0 ? money(total) : null,
        purchase.paidOn
          ? i18n.m.ask.search.resultDetails.paid
          : i18n.m.ask.search.resultDetails.unpaid,
      ]
        .filter(Boolean)
        .join(" · ");

      return [
        {
          key: `purchase:${purchase.id}`,
          group: "purchases",
          title: purchase.supplierName,
          detail,
          code: reference || undefined,
          target: { kind: "purchase", id: purchase.id },
          score,
        },
      ];
    });
}

function customerResults(query: string, customers: Customer[]): SearchResult[] {
  return customers
    .filter((customer) => !customer.archived)
    .flatMap((customer): SearchResult[] => {
      const score = scoreOf(query, {
        name: customer.name,
        other: [
          customer.email ?? "",
          customer.phone ?? "",
          customer.phone ? customer.phone.replace(/\s+/gu, "") : "",
        ],
      });

      if (score === 0) {
        return [];
      }

      return [
        {
          key: `customer:${customer.id}`,
          group: "customers",
          title: customer.name,
          detail:
            [customer.email, customer.phone].filter(Boolean).join(" · ") ||
            i18n.m.ask.search.resultDetails.customer,
          target: { kind: "customer", id: customer.id },
          score,
        },
      ];
    });
}

function invoiceResults(query: string, invoices: Invoice[]): SearchResult[] {
  return invoices.flatMap((invoice): SearchResult[] => {
    const num = invoiceNumber(invoice.number);
    const kindText =
      invoice.kind === "CreditNote"
        ? i18n.m.ask.search.resultDetails.creditNote
        : i18n.m.ask.search.resultDetails.invoice;
    const score = scoreOf(query, {
      codes: [num],
      name: invoice.customerName,
      other: [kindText, num, String(invoice.number)],
    });

    if (score === 0) {
      return [];
    }

    const detail = [
      kindText,
      shortDayLabel(invoice.issuedOn),
      money(Number(invoice.total)),
      invoice.credited
        ? i18n.m.ask.search.resultDetails.cancelled
        : invoice.paidOn
          ? i18n.m.ask.search.resultDetails.paid
          : invoice.kind === "CreditNote"
            ? null
            : i18n.m.ask.search.resultDetails.unpaid,
    ]
      .filter(Boolean)
      .join(" · ");

    return [
      {
        key: `invoice:${invoice.id}`,
        group: "invoices",
        title: invoice.customerName,
        detail,
        code: num,
        target: { kind: "invoice", id: invoice.id },
        score,
      },
    ];
  });
}

type Destination = {
  key: string;
  title: string;
  detail: string;
  icon?: typeof ArrowRight;
  /** Other words someone might use for it. */
  words?: string;
  target: SearchTarget;
};

// Everyday words for pages, so "sales" finds Invoices and "temperature" finds Climate.
const pageWords = (page: HubPage | SettingsPage): string | undefined => {
  const words: Partial<Record<HubPage | SettingsPage, string>> = {
    lifecycles: i18n.m.ask.search.pageWords.lifecycles,
    production: i18n.m.ask.search.pageWords.production,
    "seed-stock": i18n.m.ask.search.pageWords.seedStock,
    trace: i18n.m.ask.search.pageWords.trace,
    "where-we-stand": i18n.m.ask.search.pageWords.whereWeStand,
    register: i18n.m.ask.search.pageWords.register,
    treatments: i18n.m.ask.search.pageWords.treatments,
    plants: i18n.m.ask.search.pageWords.plants,
    mothers: i18n.m.ask.search.pageWords.mothers,
    places: i18n.m.ask.search.pageWords.places,
    climate: i18n.m.ask.search.pageWords.climate,
    jobs: i18n.m.ask.search.pageWords.jobs,
    invoices: i18n.m.ask.search.pageWords.invoices,
    customers: i18n.m.ask.search.pageWords.customers,
    consignments: i18n.m.ask.search.pageWords.consignments,
    purchases: i18n.m.ask.search.pageWords.purchases,
    suppliers: i18n.m.ask.search.pageWords.suppliers,
    money: i18n.m.ask.search.pageWords.money,
    figures: i18n.m.ask.search.pageWords.figures,
    costs: i18n.m.ask.search.pageWords.costs,
    account: i18n.m.ask.search.pageWords.account,
    privacy: i18n.m.ask.search.pageWords.privacy,
    nursery: i18n.m.ask.search.pageWords.nursery,
    email: i18n.m.ask.search.pageWords.email,
    features: i18n.m.ask.search.pageWords.features,
    map: i18n.m.ask.search.pageWords.map,
    potSizes: i18n.m.ask.search.pageWords.potSizes,
    consumables: i18n.m.ask.search.pageWords.consumables,
    assistant: i18n.m.ask.search.pageWords.assistant,
    apiAccess: i18n.m.ask.search.pageWords.apiAccess,
    sensors: i18n.m.ask.search.pageWords.sensors,
    printers: i18n.m.ask.search.pageWords.printers,
    labelRolls: i18n.m.ask.search.pageWords.labelRolls,
    labels: i18n.m.ask.search.pageWords.labels,
    staff: i18n.m.ask.search.pageWords.staff,
    signingIn: i18n.m.ask.search.pageWords.signingIn,
    stations: i18n.m.ask.search.pageWords.stations,
    data: i18n.m.ask.search.pageWords.data,
    about: i18n.m.ask.search.pageWords.about,
  };
  return words[page];
};

function destinations(context: SearchContext): Destination[] {
  const actions: Destination[] = [
    {
      key: "action:home",
      icon: ScanLine,
      title: i18n.m.ask.search.actions.recordWorkTitle,
      detail: i18n.m.ask.search.actions.recordWorkDetail,
      words: i18n.m.ask.search.actionWords.home,
      target: { kind: "action", action: "home" },
    },
    {
      key: "action:start",
      icon: Plus,
      title: i18n.m.ask.search.actions.startBatchTitle,
      detail: i18n.m.ask.search.actions.startBatchDetail,
      words: i18n.m.ask.search.actionWords.start,
      target: { kind: "action", action: "start" },
    },
    {
      key: "action:treat",
      icon: SprayCan,
      title: i18n.m.ask.search.actions.treatTitle,
      detail: i18n.m.ask.search.actions.treatDetail,
      words: i18n.m.ask.search.actionWords.treat,
      target: { kind: "action", action: "treat" },
    },
    {
      key: "action:moveMany",
      icon: Move,
      title: i18n.m.ask.search.actions.moveManyTitle,
      detail: i18n.m.ask.search.actions.moveManyDetail,
      words: i18n.m.ask.search.actionWords.moveMany,
      target: { kind: "action", action: "moveMany" },
    },
    {
      key: "action:labelSheets",
      icon: Printer,
      title: i18n.m.ask.search.actions.labelSheetsTitle,
      detail: i18n.m.ask.search.actions.labelSheetsDetail,
      words: i18n.m.ask.search.actionWords.labelSheets,
      target: { kind: "action", action: "labelSheets" },
    },
    {
      key: "action:needs",
      icon: Bell,
      title: i18n.m.ask.search.actions.needsTitle,
      detail: i18n.m.ask.search.actions.needsDetail,
      words: i18n.m.ask.search.actionWords.needs,
      target: { kind: "action", action: "needs" },
    },
    ...(context.canAsk
      ? [
          {
            key: "action:ask",
            icon: Sparkles,
            title: i18n.m.ask.heading,
            detail: i18n.m.ask.search.actions.askDetail,
            words: i18n.m.ask.search.actionWords.ask,
            target: { kind: "action", action: "ask" },
          } satisfies Destination,
        ]
      : []),
  ];

  const pages = hubs.flatMap((hub) =>
    hub.items
      .filter((item) => shown(item, context.isOwner))
      .map((item): Destination => ({
        key: `page:${item.page}`,
        title: item.label,
        detail: context.isPhone
          ? hub.inPhoneBar
            ? hub.label === item.label
              ? i18n.m.ask.search.actions.inBottomBar
              : i18n.t(i18n.m.ask.search.actions.underHubInBottomBar, {
                  hub: hub.label,
                })
            : hub.label === item.label
              ? i18n.m.ask.search.actions.underMore
              : i18n.t(i18n.m.ask.search.actions.underMoreThenHub, {
                  hub: hub.label,
                })
          : hub.label === item.label
            ? i18n.m.ask.search.actions.inSidebar
            : i18n.t(i18n.m.ask.search.actions.underHubInSidebar, {
                hub: hub.label,
              }),
        icon: item.icon,
        words: pageWords(item.page),
        target: { kind: "page", page: item.page },
      })),
  );

  const settings: Destination[] = [
    {
      key: "settings:home",
      title: i18n.m.nav.settings.heading,
      detail: context.isPhone
        ? i18n.m.ask.search.actions.inBottomBar
        : i18n.m.ask.search.actions.settingsDetail,
      icon: Settings,
      words: i18n.m.ask.search.actionWords.settings,
      target: { kind: "settings", page: null },
    },
    ...settingsGroups(context.isOwner).flatMap((group) =>
      group.items.map((item): Destination => ({
        key: `settings:${item.page}`,
        title: item.label,
        detail: i18n.t(i18n.m.ask.search.actions.inSettingsUnder, {
          group: group.heading,
        }),
        icon: item.icon,
        words: `${i18n.m.nav.settings.heading} ${pageWords(item.page) ?? ""}`,
        target: { kind: "settings", page: item.page },
      })),
    ),
  ];

  return [...actions, ...pages, ...settings];
}

function pageResults(query: string, context: SearchContext): SearchResult[] {
  return destinations(context).flatMap((each): SearchResult[] => {
    const score = scoreOf(query, {
      name: each.title,
      other: [each.words ?? "", each.detail],
    });

    return score > 0 ? [{ ...each, group: "pages", score }] : [];
  });
}

/** The pages offered before anything is typed: the places in the sidebar and the everyday actions. */
export function suggestions(context: SearchContext): SearchGroup[] {
  const all = destinations(context);
  const keys = [
    "action:home",
    "action:start",
    "page:lifecycles",
    "page:seed-stock",
    "page:plants",
    "page:places",
    "page:invoices",
    "page:register",
    "page:money",
    "action:needs",
  ];
  const results = keys.flatMap((key): SearchResult[] => {
    const found = all.find((each) => each.key === key);
    return found ? [{ ...found, group: "pages", score: 0 }] : [];
  });

  return [
    { name: "pages", heading: i18n.m.ask.search.goToHeading, results, more: 0 },
  ];
}

const trayCode = /^C\d{4,}$/iu;
const placeCode = /^P\d{4,}$/iu;

/** Every match, grouped, best group first; each group lists its best few. */
export function search(
  query: string,
  sources: SearchSources,
  context: SearchContext,
): SearchGroup[] {
  if (wordsIn(query).length === 0) {
    return suggestions(context);
  }

  const containers = sources.containers;
  const found: SearchResult[] = [
    ...trayResults(query, containers),
    ...(context.isOwner ? batchResults(query, containers) : []),
    ...plantResults(query, sources.plants, containers),
    ...seedStockResults(query, sources.seedStock ?? []),
    ...placeResults(query, sources.places),
    ...(context.isOwner ? supplierResults(query, sources.suppliers ?? []) : []),
    ...(context.isOwner ? purchaseResults(query, sources.purchases ?? []) : []),
    ...(context.isOwner ? customerResults(query, sources.customers ?? []) : []),
    ...(context.isOwner ? invoiceResults(query, sources.invoices ?? []) : []),
    ...pageResults(query, context),
  ];

  // A label typed or scanned that isn't among the trays and places shown can still be opened, as Record work would;
  // but not while it could still be one of them, half typed.
  const typed = query.trim().toUpperCase();
  const typedCompact = compact(typed);
  const couldBe = [
    ...containers.map((each) => each.labelCode),
    ...sources.places.map((each) => each.labelCode),
  ].some((code) => compact(code).startsWith(typedCompact));
  if ((trayCode.test(typed) || placeCode.test(typed)) && !couldBe) {
    found.push({
      key: `label:${typed}`,
      group: "label",
      title: i18n.t(i18n.m.ask.search.actions.openLabelTitle, { code: typed }),
      detail: trayCode.test(typed)
        ? i18n.m.ask.search.actions.openOldTrayDetail
        : i18n.m.ask.search.actions.openOldPlaceDetail,
      target: { kind: "label", code: typed },
      score: 1000,
    });
  }

  const groups = new Map<GroupName, SearchResult[]>();
  for (const each of found) {
    groups.set(each.group, [...(groups.get(each.group) ?? []), each]);
  }

  return [...groups]
    .map(([name, results]): SearchGroup => {
      const sorted = results.sort(
        (a, b) =>
          b.score - a.score ||
          a.title.localeCompare(b.title, i18n.bcp47, { numeric: true }) ||
          (a.code ?? "").localeCompare(b.code ?? "", i18n.bcp47, {
            numeric: true,
          }),
      );
      return {
        name,
        heading: headings[name],
        results: sorted.slice(0, perGroup),
        more: Math.max(0, sorted.length - perGroup),
      };
    })
    .sort(
      (a, b) =>
        b.results[0].score - a.results[0].score ||
        order.indexOf(a.name) - order.indexOf(b.name),
    );
}

/** What's said beneath a group that has more than it shows. */
export function moreText(group: SearchGroup): string {
  return i18n.plural(i18n.m.ask.search.moreMatch[group.name], group.more);
}

/** What a screen reader hears once the results change. */
export function resultsSaid(groups: SearchGroup[], query: string): string {
  if (wordsIn(query).length === 0) {
    return "";
  }

  const shownCount = groups.reduce(
    (sum, group) => sum + group.results.length,
    0,
  );
  const total = shownCount + groups.reduce((sum, group) => sum + group.more, 0);

  if (total === 0) {
    return i18n.m.ask.search.resultsSaidNone;
  }

  return total > shownCount
    ? i18n.plural(i18n.m.ask.search.resultsSaidPartial, total, {
        shown: shownCount,
      })
    : i18n.plural(i18n.m.ask.search.resultsSaidAll, total);
}
