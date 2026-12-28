import { untrack } from "svelte";
import {
  parts as formatParts,
  plural as formatPlural,
  pluralParts as formatPluralParts,
  t as formatTemplate,
  type MessageParams,
  type RichPart,
} from "./interpolate";
import { en } from "./locales/en";
import {
  AVAILABLE_LOCALES,
  LOCALE_CATALOG,
  OFFERED_LOCALE_CODES,
  type LocaleCode,
  type MessageTree,
  type PluralMessage,
} from "./types";

export type Messages = MessageTree<typeof en>;

export const LANGUAGE_STORAGE_KEY = "hortiplanner.language";
export const TEST_LANGUAGE_STORAGE_KEY = "hortiplanner.testLanguage";

const LOADERS: Partial<Record<LocaleCode, () => Promise<Messages>>> = {
  en: async () => en,
  de: () => import("./locales/de").then((m) => m.de),
  es: () => import("./locales/es").then((m) => m.es),
  fr: () => import("./locales/fr").then((m) => m.fr),
  it: () => import("./locales/it").then((m) => m.it),
  ja: () => import("./locales/ja").then((m) => m.ja),
  pl: () => import("./locales/pl").then((m) => m.pl),
  pt: () => import("./locales/pt").then((m) => m.pt),
  ru: () => import("./locales/ru").then((m) => m.ru),
  vi: () => import("./locales/vi").then((m) => m.vi),
  zh: () => import("./locales/zh").then((m) => m.zh),
};

export function isSupportedLocale(code: unknown): code is LocaleCode {
  return typeof code === "string" && code in LOADERS;
}

export function isOfferedLocale(code: unknown): code is LocaleCode {
  return (
    typeof code === "string" &&
    (OFFERED_LOCALE_CODES as readonly string[]).includes(code) &&
    code in LOADERS
  );
}

export function normalizeLocale(value: unknown): LocaleCode | null {
  if (typeof value !== "string") {
    return null;
  }
  const base = value.trim().split(/[-_]/)[0]?.toLowerCase();
  if (!base) {
    return null;
  }
  return isOfferedLocale(base) ? base : null;
}

export function detectBrowserLocale(
  languages?: readonly string[] | string,
): LocaleCode {
  const candidates =
    typeof languages === "string"
      ? [languages]
      : Array.isArray(languages)
        ? languages
        : typeof navigator !== "undefined"
          ? Array.isArray(navigator.languages) && navigator.languages.length > 0
            ? navigator.languages
            : [navigator.language]
          : [];

  for (const candidate of candidates) {
    const match = normalizeLocale(candidate);
    if (match) {
      return match;
    }
  }

  return "en";
}

function readSavedLocale(): LocaleCode | null {
  try {
    return normalizeLocale(localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveLocale(code: LocaleCode): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch {
    // Private browsing or restricted storage: in-memory choice still works.
  }
}

function readTestLocale(): LocaleCode | null {
  try {
    const raw = sessionStorage.getItem(TEST_LANGUAGE_STORAGE_KEY);
    if (typeof raw !== "string") {
      return null;
    }
    const base = raw.trim().split(/[-_]/)[0]?.toLowerCase();
    return isSupportedLocale(base) ? base : null;
  } catch {
    return null;
  }
}

export function detectInitialLocale(): LocaleCode {
  return readTestLocale() ?? readSavedLocale() ?? detectBrowserLocale();
}

function setDocumentLanguage(code: LocaleCode): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = LOCALE_CATALOG[code].bcp47;
  }
}

function notifyServiceWorker(code: LocaleCode): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }
  const message = { type: "SET_LANGUAGE", locale: code };
  try {
    navigator.serviceWorker.controller?.postMessage(message);
  } catch {
    // Best-effort offline sync.
  }
  void navigator.serviceWorker.ready
    .then((registration) => {
      registration.active?.postMessage(message);
    })
    .catch(() => {});
}

function createI18n() {
  let locale = $state<LocaleCode>("en");
  let messages = $state<Messages>(en);
  let loading = $state(false);
  let error = $state("");
  let loadSequence = 0;

  async function apply(code: LocaleCode, persist: boolean): Promise<boolean> {
    const loader = LOADERS[code];
    if (!loader) {
      return false;
    }

    const sequence = ++loadSequence;
    error = "";

    if (code === "en") {
      locale = "en";
      messages = en;
      loading = false;
      setDocumentLanguage("en");
      if (persist) {
        saveLocale("en");
      }
      notifyServiceWorker("en");
      return true;
    }

    loading = true;
    try {
      const loaded = await loader();
      if (sequence !== loadSequence) {
        return false;
      }
      locale = code;
      messages = loaded;
      setDocumentLanguage(code);
      if (persist) {
        saveLocale(code);
      }
      notifyServiceWorker(code);
      return true;
    } catch {
      if (sequence === loadSequence) {
        error = messages.common.language.loadFailed;
      }
      return false;
    } finally {
      if (sequence === loadSequence) {
        loading = false;
      }
    }
  }

  const initial = detectInitialLocale();
  setDocumentLanguage(initial);

  const ready: Promise<void> =
    initial !== "en"
      ? apply(initial, false).then((ok) => {
          if (!ok) {
            setDocumentLanguage("en");
          }
        })
      : Promise.resolve();

  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      notifyServiceWorker(untrack(() => locale));
    });
  }

  return {
    get locale(): LocaleCode {
      return locale;
    },
    get bcp47(): string {
      return LOCALE_CATALOG[locale].bcp47;
    },
    get m(): Messages {
      return messages;
    },
    get loading(): boolean {
      return loading;
    },
    get error(): string {
      return error;
    },
    get available() {
      return AVAILABLE_LOCALES;
    },
    ready,
    set(code: string): Promise<boolean> {
      const normalized = normalizeLocale(code);
      if (!normalized) {
        return Promise.resolve(false);
      }
      return apply(normalized, true);
    },
    /** A label put inside a sentence: "Plant labels" as "plant labels". German keeps its capitals. */
    inSentence(label: string): string {
      return locale === "de"
        ? label
        : locale === "en"
          ? label.toLowerCase()
          : label.charAt(0).toLocaleLowerCase(LOCALE_CATALOG[locale].bcp47) +
            label.slice(1);
    },
    t(template: string, params?: MessageParams): string {
      return formatTemplate(template, params);
    },
    parts(template: string, params: MessageParams): RichPart[] {
      return formatParts(template, params);
    },
    plural(
      forms: PluralMessage,
      count: number | string,
      params?: MessageParams,
    ): string {
      return formatPlural(locale, forms, Number(count), params);
    },
    pluralParts(
      forms: PluralMessage,
      count: number | string,
      params?: MessageParams,
    ): RichPart[] {
      return formatPluralParts(locale, forms, Number(count), params);
    },
    /** Test helper: resets active language cleanly without touching storage. */
    async _useForTest(code: LocaleCode, customMessages?: Messages) {
      loadSequence += 1;
      error = "";
      loading = false;
      if (customMessages) {
        locale = code;
        messages = customMessages;
        setDocumentLanguage(code);
        return;
      }
      const loader = LOADERS[code];
      if (!loader) {
        locale = "en";
        messages = en;
        setDocumentLanguage("en");
        return;
      }
      const loaded = await loader();
      locale = code;
      messages = loaded;
      setDocumentLanguage(code);
    },
  };
}

export const i18n = createI18n();

if (typeof window !== "undefined") {
  (
    window as unknown as {
      __hortiplannerSetTestLocale?: (code: LocaleCode) => Promise<void>;
    }
  ).__hortiplannerSetTestLocale = (code: LocaleCode) => i18n._useForTest(code);
}

/** Untracked active locale for outgoing HTTP headers without subscribing effects. */
export function currentLocale(): LocaleCode {
  return untrack(() => i18n.locale);
}

/** Untracked BCP-47 tag for Accept-Language headers. */
export function currentAcceptLanguage(): string {
  return LOCALE_CATALOG[currentLocale()].bcp47;
}
