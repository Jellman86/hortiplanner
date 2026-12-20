import type { ResolveCategory } from "./resolve";
import { GB_HIGH_RISK_XYLELLA_SUMMARY } from "./xylella";

export interface ResolveGuidePhoto {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  sourceUrl: string;
}

export interface ResolveGuideLink {
  label: string;
  href: string;
}

export interface ResolveGuide {
  title: string;
  summary: string;
  whyItMatters: string;
  howToResolve: readonly string[];
  urgentNote?: string;
  photos?: readonly ResolveGuidePhoto[];
  links?: readonly ResolveGuideLink[];
}

export const resolveCategoryGuides: Record<ResolveCategory, ResolveGuide> = {
  SeedBalanceUncertain: {
    title: "Confirming sown seed packet balances",
    summary:
      "Check packets that were sown without measuring out seeds or grams so Seed store stays accurate.",
    whyItMatters:
      "When seeds are sown by the packet or without counting, Hortiplanner waits for a stock check before writing off the packet or sharing its cost across sown batches.",
    howToResolve: [
      "Look at the physical seed packet in the seed store to see whether anything usable is left.",
      "Choose Empty (0 left) if the packet is finished, or enter the approximate packets or grams remaining.",
      "Where several single packets were completely sown, use the bulk confirmation bar at the top of this list to mark them all empty together.",
    ],
  },

  SeedPlantUnmatched: {
    title: "Matching sown seed packets to your plant list",
    summary:
      "Link each sown seed packet to a plant record so botanical names, care tips and passport rules follow the crop.",
    whyItMatters:
      "Supplier invoices often print catalogue codes alongside abbreviated names. Matching the packet to a catalogue plant attaches the correct botanical name and tells Hortiplanner whether UK Plant Passport or Xylella checks apply.",
    howToResolve: [
      "Use the inline plant search on each row to pick the matching plant from your catalogue.",
      "If the variety is not in your catalogue yet, add it straight from the picker with its botanical name and VAT band.",
      "Check the description carefully for species and cultivar names when supplier invoice text includes extra packaging codes.",
    ],
  },

  SeedPassportMissing: {
    title: "Recording received UK Plant Passports",
    summary:
      "Copy parts A to D from the supplier's plant label, seed packet or delivery note so incoming stock carries lawful provenance.",
    whyItMatters:
      "Bought-in plants for planting and certain regulated seeds (such as tomato, pepper, chilli, annual sunflower, onion, leek, pea, bean and brassica crops) require a UK Plant Passport when traded in Great Britain. Hortiplanner checks incoming records for APHA inspection readiness.",
    howToResolve: [
      "Check the plant label, seed packet or supplier delivery paperwork for the UK Plant Passport box (parts A, B, C and D).",
      "Enter the botanical name (Part A), supplier APHA registration number without a GB prefix (Part B), lot or traceability code (Part C, if shown), and two-letter ISO country of origin (Part D).",
      "Save once per bought-in batch or seed lot. Every batch sown from a seed lot inherits its passport link automatically.",
    ],
    links: [
      {
        label:
          "GOV.UK: Issuing plant passports to trade plants in Great Britain",
        href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
      },
      {
        label: "GOV.UK: List of plants and seeds needing a UK Plant Passport",
        href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
      },
    ],
  },

  TrayUncounted: {
    title: "Counting uncounted germinated trays",
    summary:
      "Give germinated seed trays a count once seedlings are big enough to assess so stock figures stay reliable.",
    whyItMatters:
      "Trays sown by weight, by packet or without counting have no plant count until someone counts them. Giving a count updates live crop totals, germination rates and batch unit costs.",
    howToResolve: [
      "If seedlings are easy to count now, enter the count or toggle Rough estimate if you only have an approximate figure.",
      "If you are pricking out part of a tray from Record work, count what you move and choose Leave uncounted if it is too soon to count the seedlings left behind.",
      "If all seeds failed to come up, record a count of 0 or mark them lost in Record work so the tray closes cleanly.",
    ],
  },

  BatchProvenanceGap: {
    title: "Filling in batch provenance and origin details",
    summary:
      "Connect each batch to its supplier, purchase invoice or own-seed confirmation so traceability is unbroken.",
    whyItMatters:
      "APHA plant health inspections and UK Plant Passport country-of-origin rules rely on knowing where starting material came from and when it entered the nursery.",
    howToResolve: [
      "For seed or bought-in plugs from a supplier, link the batch to its Seed stock lot or logged purchase invoice line.",
      "If the batch came from home-saved or leftover uninvoiced seed on the nursery, record that explicitly with its country of origin (usually GB).",
      "Once linked, check that Part D country of origin is set so future plant passports calculate residence periods accurately.",
    ],
  },

  BatchCostMissing: {
    title: "Adding missing batch costs",
    summary:
      "Record what the seed or bought-in plants cost so propagation costings and margins stay accurate.",
    whyItMatters:
      "Hortiplanner calculates unit growing cost and batch profitability from starting seed or plug spend plus pots, compost and labels. Uncosted batches leave money figures incomplete.",
    howToResolve: [
      "Enter the total spend (including VAT where charged) for the seed or bought-in plants that started this batch.",
      "If the seed or plants came from your own stock at zero cost, or the original invoice is lost, mark it free or unknown so it clears from this queue.",
      "Where an invoice is already logged under Buying, link the batch directly instead of typing a duplicate cost.",
    ],
  },

  PlantBotanicalMissing: {
    title: "Adding botanical names for UK Plant Passports",
    summary:
      "Record the scientific genus and species for each active crop so passports print a valid Part A.",
    whyItMatters:
      "Every UK Plant Passport must state the botanical name in Part A (genus and species, or genus followed by 'sp.' if the species is mixed or unknown). Botanical names also allow Hortiplanner to flag Xylella host genera and regulated seed crops automatically.",
    howToResolve: [
      "Use Auto-fill botanical names to look up verified scientific names from your seed packet wording and taxonomic databases.",
      "Where a match is ambiguous or missing, open the inline species matcher on that row and type the genus or common name to pick the right species.",
      "Save carefully so spellings match standard Latin binomial format such as Solanum lycopersicum or Lavandula angustifolia.",
    ],
    links: [
      {
        label:
          "GOV.UK: Issuing plant passports to trade plants in Great Britain",
        href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
      },
      {
        label: "GOV.UK: List of plants needing a UK Plant Passport",
        href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
      },
    ],
  },

  PlantXylellaUnchecked: {
    title: "Checking Xylella fastidiosa host status",
    summary:
      "Confirm whether each active plant is a regulated host so Hortiplanner applies the correct UK Plant Passport origin rules.",
    whyItMatters: `Xylella fastidiosa is a serious bacterial plant disease not present in the UK. It infects and blocks the water-carrying xylem vessels inside stems and leaves, causing severe scorching, wilting and dieback across hundreds of ornamental, herb and tree species. It spreads between plants via sap-feeding xylem insects such as the meadow froghopper (Philaenus spumarius). Under GB Plant Passport rules, regulated high-risk host genera (${GB_HIGH_RISK_XYLELLA_SUMMARY}) have strict one-year UK residency and movement checks before GB origin can be shown.`,
    howToResolve: [
      "Hortiplanner checks clear botanical names automatically against the GB high-risk host list; tap Auto-check Xylella hosts if older unchecked plants already have botanical names.",
      "Manual review is only needed when a plant's botanical name is missing or ambiguous (for example Salvia sp. or Prunus sp.).",
      "If a plant belongs to a high-risk host genus or species, confirm Yes, Xylella host so Hortiplanner enforces the one-year GB growth check on outgoing passports; otherwise tap No, not a host or use the bulk confirmation bar for non-high-risk entries.",
    ],
    urgentNote:
      "If you ever spot unexplained leaf scorch, marginal browning, wilting or shoot dieback on a host species, isolate the batch immediately, do not move, sell or spray it, and report it to APHA on 0300 1000 313 or through the Defra Plant Health Portal.",
    photos: [
      {
        src: "/guides/xylella/oleander-leaf-scorch.jpg",
        alt: "Nerium oleander leaves showing brown scorching advancing inward from tips and margins caused by Xylella fastidiosa.",
        caption:
          "Marginal leaf scorch on Nerium oleander: blocked xylem vessels starve the leaf edges of water, creating sharp scorch bands.",
        credit: "Photo: Pompilid (CC BY-SA 3.0)",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:OleanderLeafScorch.jpg",
      },
      {
        src: "/guides/xylella/olive-dieback.jpg",
        alt: "Olive trees with dry, withered foliage and bare shoots caused by Xylella fastidiosa dieback.",
        caption:
          "Shoot dieback and dry scorched foliage on olive trees (Olea europaea), one of the GB high-risk host species.",
        credit: "Photo: Sjor (CC BY-SA 4.0)",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Olivenhain_mit_Xylella_fastidiosa_bei_Surano_LE_190710.jpg",
      },
      {
        src: "/guides/xylella/meadow-froghopper.jpg",
        alt: "Close-up of a meadow froghopper (Philaenus spumarius), a common sap-feeding insect that spreads Xylella fastidiosa.",
        caption:
          "Meadow froghopper (Philaenus spumarius), a common UK spittlebug and xylem feeder capable of spreading Xylella between hosts.",
        credit: "Photo: Charles J. Sharp (CC BY-SA 4.0)",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Meadow_froghopper_(Philaenus_spumarius).JPG",
      },
    ],
    links: [
      {
        label:
          "GOV.UK: Issuing plant passports to trade plants in Great Britain",
        href: "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain",
      },
      {
        label: "GOV.UK: Regulated plants needing a UK Plant Passport",
        href: "https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain",
      },
      {
        label: "Defra Plant Health Portal: Xylella fastidiosa",
        href: "https://planthealthportal.defra.gov.uk/pests-and-diseases/high-profile-pests-and-diseases/xylella",
      },
      {
        label: "Defra Plant Health Portal: Report a suspect pest or disease",
        href: "https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease",
      },
      {
        label: "Wikipedia: Xylella fastidiosa",
        href: "https://en.wikipedia.org/wiki/Xylella_fastidiosa",
      },
    ],
  },
};
