import { parse } from "svelte/compiler";
import { describe, expect, it } from "vitest";

// Every word a person can see comes from the message files, so every language has it. This reads each screen and each
// library file as code and fails on any English left in it: words between tags, labels and other attributes, and text
// in the script that reads as a sentence or fills a name people see, such as `label` or `title`.

const SOURCES: Record<string, string> = {
  ...import.meta.glob<string>("../../**/*.svelte", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
  ...import.meta.glob<string>(
    [
      "../../**/*.ts",
      "!../../**/*.test.ts",
      "!../../**/*.d.ts",
      "!../../lib/i18n/**",
      "!../../api/schema.ts",
      "!../../test/**",
    ],
    { eager: true, query: "?raw", import: "default" },
  ),
};

/** "../../screens/Home.svelte" as "screens/Home.svelte", and "../trace.ts" as "lib/trace.ts". */
const fileName = (path: string) =>
  path.startsWith("../../")
    ? path.slice(6)
    : `lib/${path.replace(/^\.\.\//, "")}`;

/** Files whose English is meant, and why. */
const ENGLISH_ON_PURPOSE: Record<string, string> = {
  "lib/trace.ts": "the trace report, which is given to an inspector",
  "screens/manage/Trace.svelte":
    "the trace report, which is given to an inspector",
  "lib/register.ts": "the plant health register's own headings",
  "lib/apiCallGuard.ts": "messages for whoever is writing the code",
};

/** Words that are the same in every language, or aren't words on the screen at all, file by file. */
const NOT_WORDS: Record<string, readonly string[]> = {
  // The passport's title is set by law, and millimetres are written the same way everywhere.
  "*": ["Hortiplanner", "UK Plant Passport", "mm"],
  // Notes and choices kept in the records in English, whichever language the person was using.
  "screens/manage/LifecycleTimeline.svelte": ["Confirmed empty on lifecycle"],
  "screens/manage/SeedStock.svelte": ["Type of plant"],
  "lib/seedDisplay.ts": ["Type of plant"],
  "screens/manage/SeedStockAdjustForm.svelte": [
    "Extra packet found",
    "Marked finished",
    "Recount correction",
    "Remaining seed discarded",
    "Spilt or damaged seed",
    "Stock count adjustment",
  ],
  "screens/manage/SeedStockDetail.svelte": [
    "Confirmed empty in Seed store",
    "Marked discarded in Seed store",
    "Marked finished in Seed store",
  ],
  // The answer the server gives, not the words shown for it.
  "screens/work/ManyTrays.svelte": ["BelowZero"],
  // The names of things made by other people.
  "screens/settings/About.svelte": [".NET and ASP.NET Core"],
  // The other languages take country names from the browser.
  "lib/countries.ts": ["Great Britain"],
  // Botanical names.
  "lib/work.ts": ["{} sp."],
  "lib/xylella.ts": [
    "Coffea, Lavandula, Nerium oleander, Olea europaea, Polygala myrtifolia, Prunus dulcis and Salvia rosmarinus",
  ],
  // A message copied to send to a supplier in this country.
  "lib/resolve.ts": [
    "Hi {}, could you please send us the UK plant passport details (Parts A, B, C and D) for {}{}? We need them for our plant health register.",
  ],
};

/** Attributes that never hold words for a person. */
const CODE_ATTRIBUTES = new Set([
  "accept",
  "action",
  "autocapitalize",
  "autocomplete",
  "class",
  "d",
  "decoding",
  "enterkeyhint",
  "entry",
  "for",
  "form",
  "headers",
  "href",
  "id",
  "inputmode",
  "lang",
  "loading",
  "method",
  "name",
  "pattern",
  "points",
  "rel",
  "role",
  "scope",
  "sizes",
  "src",
  "style",
  "tabindex",
  "target",
  "transform",
  "type",
  "value",
  "viewBox",
  "xmlns",
]);

/** Names in the code that hold words a person reads, so even one word in them needs translating. */
const NAMES_FOR_WORDS =
  /^(label|title|heading|caption|message|hint|detail|note|text|words|summary|description|placeholder|noun|tooltip|problem|notice|said|saved|warning)$|(Label|Title|Heading|Caption|Message|Hint|Detail|Note|Text|Words|Placeholder|Problem|Notice)$/;

/** Calls whose text is read by the browser or a developer. */
const CODE_CALLS =
  /^(querySelector|querySelectorAll|closest|matches|matchMedia|getItem|setItem|removeItem|addEventListener|removeEventListener|setAttribute|getAttribute|removeAttribute|createElement|createElementNS|RegExp|Error|TypeError|DOMException|Symbol|log|warn|error|info|debug|isOn|append|set|get|has|request|setRequestHeader|setData|getData|DateTimeFormat|NumberFormat|localeCompare)$/;

type Node = {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
};
type Found = { line: number; text: string };

const isNode = (value: unknown): value is Node =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Node).type === "string";

const hasWord = (text: string) => /[A-Za-z]{2,}/.test(text);

/** Whether text reads as words rather than a class name, an address, a key or a media query. */
function readsAsWords(text: string): boolean {
  const clean = text.replace(/\s+/g, " ").trim();
  return (
    /[A-Za-z]{2,}[,.:;!?'’…]? +[A-Za-z(£]/.test(clean) &&
    !/^[a-z0-9_-]+( [a-z0-9_-]+)*$/.test(clean) &&
    !/[{}<[\]=]|::|\/\/|^\(|^[MmLl][\d ]/.test(clean)
  );
}

const nameOf = (node: unknown): string =>
  !isNode(node)
    ? ""
    : node.type === "Identifier"
      ? String(node.name)
      : node.type === "Literal"
        ? String(node.value)
        : node.type === "MemberExpression"
          ? nameOf(node.property)
          : "";

function findEnglish(file: string, source: string): string[] {
  const isScreen = file.endsWith(".svelte");
  const code = isScreen ? source : `<script lang="ts">${source}</script>`;
  const tree = parse(code, { modern: true }) as unknown as Node;
  const allowed = new Set([...NOT_WORDS["*"], ...(NOT_WORDS[file] ?? [])]);
  const found: Found[] = [];

  const add = (node: Node, text: string) => {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!allowed.has(clean)) {
      found.push({
        line: code.slice(0, node.start).split("\n").length,
        text: clean,
      });
    }
  };

  /** `named` says the text goes somewhere people read, so one word is enough to count. */
  function walk(node: Node, named: boolean) {
    switch (node.type) {
      case "Text":
        if (hasWord(String(node.data))) add(node, String(node.data));
        return;
      case "Comment":
      case "StyleSheet":
      case "ImportDeclaration":
      case "TSTypeAliasDeclaration":
      case "TSInterfaceDeclaration":
      case "TSTypeAnnotation":
      case "TSTypeParameterInstantiation":
      case "StyleDirective":
      case "ClassDirective":
        return;
      case "Attribute": {
        const name = String(node.name);
        if (CODE_ATTRIBUTES.has(name) || name.startsWith("data-")) {
          return;
        }
        for (const part of [node.value].flat()) {
          if (!isNode(part)) continue;
          if (part.type === "Text") {
            const text = String(part.data);
            // A plain word given to a component is often a choice it takes, so only names for words count there.
            if (
              name.startsWith("aria-")
                ? /^aria-(label|description|roledescription|placeholder)$/.test(
                    name,
                  ) && hasWord(text)
                : NAMES_FOR_WORDS.test(name) || name === "alt"
                  ? hasWord(text)
                  : readsAsWords(text)
            ) {
              add(part, text);
            }
          } else {
            walk(part, name === "aria-label" || NAMES_FOR_WORDS.test(name));
          }
        }
        return;
      }
      case "Literal":
        if (typeof node.value === "string") {
          const text = node.value;
          if (readsAsWords(text) || (named && /^[A-Z][a-z]/.test(text))) {
            add(node, text);
          }
        }
        return;
      case "TemplateLiteral": {
        const pieces = (node.quasis as Node[]).map(
          (part) => (part.value as { cooked: string }).cooked,
        );
        const text = pieces.join("1");
        if (
          readsAsWords(text) ||
          /(^| )1 [a-z]{2,}( |$|\.|,)/.test(text) ||
          /^[A-Z][a-z]+ 1$/.test(text) ||
          /[a-z]{3,}[.!?]$/.test(text)
        ) {
          add(node, pieces.join("{}"));
        }
        for (const part of node.expressions as Node[]) walk(part, false);
        return;
      }
      case "BinaryExpression":
        if (/^[!=]=/.test(String(node.operator)) || node.operator === "in") {
          for (const side of [node.left, node.right]) {
            if (isNode(side) && side.type !== "Literal") walk(side, false);
          }
          return;
        }
        break;
      case "SwitchCase":
        for (const line of node.consequent as Node[]) walk(line, named);
        return;
      case "MemberExpression":
        walk(node.object as Node, false);
        return;
      case "Property":
        walk(
          node.value as Node,
          (NAMES_FOR_WORDS.test(nameOf(node.key)) ||
            nameOf(node.key) === "page") &&
            !node.computed,
        );
        return;
      case "VariableDeclarator":
      case "PropertyDefinition":
        if (isNode(node.init ?? node.value)) {
          walk(
            (node.init ?? node.value) as Node,
            NAMES_FOR_WORDS.test(nameOf(node.id ?? node.key)),
          );
        }
        return;
      case "AssignmentExpression":
        walk(node.right as Node, NAMES_FOR_WORDS.test(nameOf(node.left)));
        return;
      case "CallExpression":
      case "NewExpression": {
        const called = nameOf(node.callee);
        walk(node.callee as Node, false);
        if (!CODE_CALLS.test(called)) {
          for (const argument of node.arguments as Node[]) {
            walk(
              argument,
              /^(confirm|alert|push)$|Problem$|onSaved|onDone/.test(called),
            );
          }
        }
        return;
      }
    }

    for (const [key, value] of Object.entries(node)) {
      if (key === "typeAnnotation" || key === "returnType" || key === "loc")
        continue;
      for (const child of [value].flat(2)) {
        if (isNode(child)) {
          walk(child, named && !/Function|Declaration|Block/.test(node.type));
        }
      }
    }
  }

  walk(tree, false);
  return found.map(({ line, text }) => `${file}:${line}: ${text}`);
}

describe("words on the screen", () => {
  it("come from the message files, never from the code", () => {
    const failures = Object.entries(SOURCES)
      .map(([path, source]) => [fileName(path), source])
      .filter(([file]) => !(file in ENGLISH_ON_PURPOSE))
      .flatMap(([file, source]) => findEnglish(file, source));

    expect(failures).toEqual([]);
  });

  it("are found wherever they're hidden", () => {
    const screen = `<script lang="ts">
      const label = "Save";
      let problem = $state("");
      function check(count: number) {
        problem = "Please try again.";
        return \`\${count} trays\`;
      }
      const columns = [{ title: "Plant", width: 3 }];
    </script>
    <h1>Trays</h1>
    <button aria-label="Close" title={open ? "Shut" : i18n.m.common.open}>{label}</button>
    <PageHeader heading="Money" kind="Plain" />
    <p class="muted row">{ready ? "It's ready now." : ""}</p>`;

    expect(
      findEnglish("Example.svelte", screen).map((line) =>
        line.replace(/^.*?:\d+: /, ""),
      ),
    ).toEqual([
      "Trays",
      "Close",
      "Shut",
      "Money",
      "It's ready now.",
      "Save",
      "Please try again.",
      "{} trays",
      "Plant",
    ]);
  });

  it("are only left in English in files that still exist", () => {
    const files = new Set(Object.keys(SOURCES).map(fileName));
    const listed = [
      ...Object.keys(ENGLISH_ON_PURPOSE),
      ...Object.keys(NOT_WORDS).filter((file) => file !== "*"),
    ];
    expect(listed.filter((file) => !files.has(file))).toEqual([]);
  });
});
