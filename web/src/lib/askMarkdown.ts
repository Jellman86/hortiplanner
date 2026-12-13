import DOMPurify from "dompurify";
import { Marked, Renderer, type Tokens } from "marked";

// Ask Hortiplanner's answers, read as Markdown. What the model writes is never trusted: raw HTML is shown as text, the
// result is sanitised again, and the only links kept are https ones and links to the nursery's own records, which
// become buttons that open them.

/** A record an answer can link to: a tray by its label code, or a plant, place or seed stock item by its id. */
export type AskRecord = {
  kind: "tray" | "plant" | "place" | "seed";
  key: string;
};

const trayCode = /^C\d{6}$/;
const id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const trayCodesInText = /\bC\d{6}\b/g;

/** The record an in-app link such as "tray:C000012" or "plant:<id>" points at, or null for anything else. */
export function readRecord(href: string): AskRecord | null {
  const match = /^(tray|plant|place|seed):(.+)$/.exec(href.trim());

  if (!match) {
    return null;
  }

  const kind = match[1] as AskRecord["kind"];
  const key = match[2];
  return (kind === "tray" ? trayCode : id).test(key) ? { kind, key } : null;
}

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!,
  );

const recordButton = (record: AskRecord, inner: string) =>
  `<button type="button" class="ask-record link-button" data-record="${record.kind}:${escape(record.key)}">${inner}</button>`;

const markdown = new Marked({
  gfm: true,
  async: false,
  renderer: {
    // HTML the model writes is shown as it was typed, never as markup.
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return escape(text);
    },
    // Pictures aren't shown: only their words.
    image({ text }: Tokens.Image) {
      return escape(text);
    },
    link(this: Renderer, token: Tokens.Link) {
      const inner = this.parser.parseInline(token.tokens);
      const record = readRecord(token.href);

      if (record) {
        return recordButton(record, inner);
      }

      return /^https:\/\//i.test(token.href)
        ? `<a class="small-button" href="${escape(token.href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : inner;
    },
    // A table scrolls sideways inside the answer rather than widening the page.
    table(this: Renderer, token: Tokens.Table) {
      return `<div class="ask-table">${Renderer.prototype.table.call(this, token)}</div>`;
    },
  },
});

const allowedTags = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "em",
  "del",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "div",
  "a",
  "button",
];

/** Turns tray codes written plainly, such as C000012, into buttons, except in links, buttons and code. */
function linkTrayCodes(root: DocumentFragment) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest("a, button, code, pre")) {
      texts.push(node as Text);
    }
  }

  for (const text of texts) {
    const words = text.data;
    const found = [...words.matchAll(trayCodesInText)];

    if (found.length === 0) {
      continue;
    }

    const page = text.ownerDocument;
    const replacement = page.createDocumentFragment();
    let from = 0;

    for (const code of found) {
      replacement.append(words.slice(from, code.index));
      const button = page.createElement("button");
      button.type = "button";
      button.className = "ask-record link-button";
      button.dataset.record = `tray:${code[0]}`;
      button.textContent = code[0];
      replacement.append(button);
      from = code.index + code[0].length;
    }

    replacement.append(words.slice(from));
    text.replaceWith(replacement);
  }
}

/**
 * Makes sure every link and record button left is one this module made: https links and known records only, and no
 * data attributes but a record button's own.
 */
function checkLinks(root: DocumentFragment) {
  for (const element of root.querySelectorAll("*")) {
    for (const name of element.getAttributeNames()) {
      if (
        name.startsWith("data-") &&
        !(name === "data-record" && element.localName === "button")
      ) {
        element.removeAttribute(name);
      }
    }
  }

  for (const link of root.querySelectorAll("a")) {
    if (!/^https:\/\//i.test(link.getAttribute("href") ?? "")) {
      link.replaceWith(...link.childNodes);
    } else {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }

  for (const button of root.querySelectorAll("button")) {
    if (!readRecord(button.dataset.record ?? "")) {
      button.replaceWith(...button.childNodes);
    } else {
      button.type = "button";
    }
  }
}

/** An answer as safe HTML: Markdown rendered, sanitised, and links to records made into buttons. */
export function renderAnswer(text: string): string {
  const html = markdown.parse(text) as string;
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: [
      "href",
      "target",
      "rel",
      "type",
      "class",
      "data-record",
      "align",
      "start",
    ],
    ALLOWED_URI_REGEXP: /^https:/i,
    RETURN_DOM_FRAGMENT: true,
  });

  if (!clean) return "";

  checkLinks(clean);
  linkTrayCodes(clean);
  const holder = document.createElement("div");
  holder.append(clean);
  return holder.innerHTML;
}
