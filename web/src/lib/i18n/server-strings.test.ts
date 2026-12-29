import { describe, expect, it } from "vitest";

/**
 * The server makes some of the messages people read: warnings, refusals and checks. Each one comes from
 * `src/Hortiplanner.Api/Localization/locales`, so this fails when English is written into the server's code instead.
 * Words that stay in English are listed here with the reason.
 */
const SOURCES = import.meta.glob<string>(
  [
    "../../../../src/Hortiplanner.Api/**/*.cs",
    "!../../../../src/Hortiplanner.Api/**/{bin,obj,Migrations}/**",
  ],
  { query: "?raw", import: "default", eager: true },
);

const fileName = (path: string) =>
  path.replace("../../../../src/Hortiplanner.Api/", "");

/** Folders and files whose words are never put in front of the person using the screens. */
const ENGLISH_ON_PURPOSE: readonly (readonly [RegExp, string])[] = [
  [/^Mcp\//, "Read by other programs that connect to Hortiplanner."],
  [
    /^Assistant\/(AssistantTools.*|AssistantHelpDocs|AssistantEndpoints.*|AssistantUnavailableException)\.cs$/,
    "Read by the model behind Ask Hortiplanner, which answers in the person's own language.",
  ],
  [/^Data\//, "Database rules and developers' errors."],
  [/^Localization\//, "The languages' own names and the shapes of dates."],
  [/^Demo\//, "Example records, which are never translated."],
  [
    /^Transfer\/(ExportEndpoints|Csv)\.cs$/,
    "Spreadsheets for an accountant or an inspector, with column names that never change.",
  ],
  [
    /^Passports\/PassportRegister(Endpoints|Reads)\.cs$/,
    "The plant health register, which is shown to an inspector.",
  ],
  [
    /^Email\/EmailContentBuilder\.cs$/,
    "Emails, which can go to an inspector or to several people with different languages.",
  ],
  [/^Selling\/InvoiceDocument\.cs$/, "Trade invoices and credit notes."],
  [
    /^Buying\/(InvoiceReader|InvoiceHeaderReader|InvoiceSupplierReader|SeedLineParser|SeedPlantSuggester|InvoiceLabels|InvoiceOcrClient|AiInvoiceReader)\.cs$/,
    "Words looked for on British suppliers' invoices, and what is copied from them into the records.",
  ],
  [/^Lookup\//, "Plant sources, their licences and what is read from them."],
  [
    /^(Printing\/|Labels\/(LabelPrinter|LabelStockTooSmallException|MultiPagePassportException)\.cs)/,
    "Developers' errors. Problems a person can put right have their own codes.",
  ],
  [
    /^(Program|SecurityHeadersMiddleware|Accounts\/(AccountServices|ApiTokenAuthenticationHandler|ProxyForwarding))\.cs$/,
    "Settings for whoever runs the server, and replies to other programs.",
  ],
];

/** Other words that stay in English, by file. */
const NOT_WORDS: Record<string, readonly string[]> = {
  // The names kept in the records for a shared sign-in and for someone who has been removed.
  "Accounts/SignInRules.cs": ["Nursery team"],
  "Accounts/StaffEndpoints.cs": ["Former staff member"],
  // Told to the model, not shown.
  "Assistant/AssistantConversations.cs": [
    "\\n(The person sent a photo with this, which isn't kept.)",
    "\\n(The person sent ",
    " photos with this, which aren't kept.)",
  ],
  // The names of example people.
  "Settings/ClearRecordsEndpoints.cs": [
    " DISABLE TRIGGER USER",
    " ENABLE TRIGGER USER",
    "Example Worker",
    "Sample Helper",
  ],
  // Spreadsheets for an accountant or an inspector.
  "Figures/MoneyFigures.cs": [
    "How it started",
    "Plants started",
    "Sold on invoices",
    "Sold from trays",
    "Still growing",
    "Cost known",
    "Seed or plants",
    "Pots and compost",
    "Other costs",
    "Total cost",
    "Cost for each plant",
    "Lost plants had cost",
    "Takings from invoices",
    "Takings from trays",
    "Profit worked out",
    "Before VAT",
    "With VAT",
    "{} with VAT",
    "{} before VAT",
    "Bought in",
    "Not known",
    "No answer yet",
  ],
  "Selling/MoneyEndpoints.cs": [
    "Till takings",
    "Credit note",
    "Date,Type,Who,Reference,Description,Net,VAT,Total,Paid on,For the nursery\\n",
  ],
  "Work/TreatmentEndpoints.cs": [
    "Date and time",
    "MAPP number",
    "Area treated",
    "Recorded by",
    "Date instructed",
    "Inspector instruction",
  ],
  // Printed on labels, and the example plants shown on them.
  "Labels/LabelEndpoints.cs": [
    "Consignment {}, package {}",
    "Lavandula angustifolia",
    "Rosmarinus officinalis",
    "Full sun · Well-drained soil · RHS H5",
    "Full sun",
    "Well-drained soil",
    "RHS H5",
    "Bench 1",
    "Consignment 1, package 1",
  ],
  "Labels/LabelSheets.cs": [
    "Avery L7651",
    "Avery L7159",
    "Avery L7160",
    "Avery L7163",
    "Avery L7165",
  ],
  // What the plant health register keeps.
  "Passports/ConsignmentEndpoints.cs": ["No pests or diseases seen"],
  "Passports/PassportEndpoints.cs": ["No pests or diseases seen"],
  "Work/WorkEndpoints.PlantHealth.cs": ["Reported by {} on {}."],
  // Used in the email about a plant health hold.
  "Passports/PlantHealthDetails.cs": ["Unknown tray"],
  "Passports/XylellaHostRules.cs": [
    "Coffea, Lavandula, Nerium oleander, Olea europaea, Polygala myrtifolia, Prunus dulcis and Salvia rosmarinus",
  ],
  // The document's title, set by law.
  "Production/LifecycleTimelineBuilder.cs": ["UK Plant Passport"],
  // Kept with the records, and read back only on the trace report for an inspector.
  "Production/SeedStockAccounting.cs": [
    "Supplier code: {}.",
    "Inline passport: {}.",
  ],
  "Production/SeedStockEndpoints.cs": [
    "Confirmed empty",
    "Confirmed remaining balance",
    "Seed used",
  ],
  "Production/SeedStockLinking.cs": [
    "Purchase line",
    "Merged unused placeholder",
    "Supplier reference",
  ],
  "Work/BatchEditEndpoints.cs": [
    "Seed used",
    "Lot or reference",
    "Mother plant",
    "Country of origin",
    "Sow by",
    "How many",
    "About {} seeds",
    "{} whole packets{}",
    "{} packet{}",
    "Not known",
    "Display or seed saving",
    "Personal use",
    "For sale",
  ],
  "Work/BatchSourceLinking.cs": [
    "Seed stock",
    "Seed used",
    "Lot or reference",
    "Sow by",
    "Purchase line",
  ],
};

type Literal = { line: number; text: string };

const CHARACTER = /'(\\.[0-9a-fA-F]*|[^\\'])'/y;
const OPENING = /(\$*@?\$*)("{3,}|")/y;

function matchAt(pattern: RegExp, source: string, at: number) {
  pattern.lastIndex = at;
  return pattern.exec(source);
}

/** Every string in a C# file, with what is filled in shown as {}. */
function literals(source: string): Literal[] {
  const found: { at: number; text: string }[] = [];

  /** Reads the string that opens at `at` and gives where it ends. */
  function read(at: number, prefix: string, quote: string): number {
    let end = at + prefix.length + quote.length;
    let text = "";
    if (quote.length > 2) {
      const close = source.indexOf(quote, end);
      found.push({ at, text: source.slice(end, close) });
      return close + quote.length;
    }
    const filled = prefix.includes("$");
    const verbatim = prefix.includes("@");
    while (end < source.length) {
      const next = source[end];
      if (next === '"') {
        if (!verbatim || source[end + 1] !== '"') break;
        text += next;
        end += 2;
      } else if (next === "\\" && !verbatim) {
        text += source.slice(end, end + 2);
        end += 2;
      } else if (filled && next === "{" && source[end + 1] === "{") {
        text += next;
        end += 2;
      } else if (filled && next === "{") {
        text += "{}";
        end = skipCode(end + 1, true) + 1;
      } else {
        text += next;
        end += 1;
      }
    }
    found.push({ at, text });
    return end + 1;
  }

  /** Reads code up to the end, or to the bracket that closes what is filled into a string. */
  function skipCode(at: number, inString: boolean): number {
    let depth = 0;
    while (at < source.length) {
      const next = source[at];
      if (inString && next === "}" && depth === 0) return at;
      if (!inString && source.startsWith("//", at)) {
        const end = source.indexOf("\n", at);
        at = end < 0 ? source.length : end;
      } else if (!inString && source.startsWith("/*", at)) {
        at = source.indexOf("*/", at) + 2;
      } else if (next === "'") {
        at += matchAt(CHARACTER, source, at)?.[0].length ?? 1;
      } else if (next === '"' || next === "$" || next === "@") {
        const opening = matchAt(OPENING, source, at);
        at = opening ? read(at, opening[1], opening[2]) : at + 1;
      } else {
        if (next === "{") depth += 1;
        if (next === "}") depth -= 1;
        at += 1;
      }
    }
    return at;
  }

  skipCode(0, false);

  let line = 1;
  let counted = 0;
  return found
    .sort((one, other) => one.at - other.at)
    .map(({ at, text }) => {
      for (; counted < at; counted += 1)
        if (source[counted] === "\n") line += 1;
      return { line, text };
    });
}

/** Whether a string reads as words for a person, rather than a code, a query or a pattern. */
function readsAsWords(text: string): boolean {
  const plain = text.replaceAll("{}", "1").replace(/\s+/g, " ").trim();
  if (/[<>=[\]]|::|\/\/|\b(SELECT|LOCK|ALTER|FOR UPDATE)\b/.test(plain)) {
    return false;
  }
  // Dates, headers for the browser, and lists of codes.
  if (/^[dMyHhmsz'. :,/-]+$/.test(plain)) return false;
  if (/^private, no-/.test(plain) || /^([A-Z]{2} )+/.test(plain)) return false;
  return (
    (/[A-Za-z]{2,}[,.:;!?'’…]? +[A-Za-z(£]/.test(plain) &&
      !/^[a-z0-9_-]+( [a-z0-9_-]+)*$/.test(plain)) ||
    /^[A-Z][a-z]+ 1\b/.test(plain) ||
    /\b1 [a-z]{3,}/.test(plain) ||
    /^[A-Z][a-z]+[.!?]$/.test(plain)
  );
}

/** Written for the log or for developers, so the line says so. */
const FOR_DEVELOPERS =
  /LoggerMessage|Exception\(|GeneratedRegex|Regex\(|ExecuteSql|FromSql|CustomSchemaIds|TypedResults\.File/;

function findEnglish(file: string, source: string): string[] {
  const allowed = new Set(NOT_WORDS[file] ?? []);
  const lines = source.split("\n");
  return literals(source)
    .filter(({ text }) => readsAsWords(text) && !allowed.has(text))
    .filter(({ line }) => !FOR_DEVELOPERS.test(lines[line - 1] ?? ""))
    .map(({ line, text }) => `${file}:${line}: ${text}`);
}

const checked = Object.entries(SOURCES)
  .map(([path, source]) => [fileName(path), source] as const)
  .filter(([file]) => !ENGLISH_ON_PURPOSE.some(([files]) => files.test(file)));

describe("the server's messages", () => {
  it("are read from the source", () => {
    expect(checked.length).toBeGreaterThan(100);
  });

  it("come from the message files, never from the code", () => {
    expect(
      checked.flatMap(([file, source]) => findEnglish(file, source)),
    ).toEqual([]);
  });

  it("notices a sentence written into the code", () => {
    expect(
      findEnglish(
        "Example.cs",
        'return new Refused($"{Plural(count, "tray")} is late.", "That tray can\'t be moved.");',
      ),
    ).toEqual([
      "Example.cs:1: {} is late.",
      "Example.cs:1: That tray can't be moved.",
    ]);
  });

  it("only makes exceptions for words that are still there", () => {
    const files = new Map(checked);
    const gone = Object.entries(NOT_WORDS).flatMap(([file, words]) => {
      const there = new Set(
        literals(files.get(file) ?? "").map(({ text }) => text),
      );
      return words
        .filter((text) => !there.has(text))
        .map((t) => `${file}: ${t}`);
    });
    expect(gone).toEqual([]);
  });
});
