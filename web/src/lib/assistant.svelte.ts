import { api } from "../api/client";
import { isOn } from "./features.svelte";
import type { Schemas } from "./types";

// Whether this person can use Ask Hortiplanner, and whether its model reads photos, for screens to offer it.
/** What a question is asked from, with words to show for it. */
export type AskAbout = {
  title: string;
  kind?: AskKind;
  trayLabel?: string | null;
  plantId?: string | null;
  placeId?: string | null;
  /** A batch's photo. */
  photoId?: string | null;
  /** One of the plant's own photos, rather than a batch's. */
  plantPhotoId?: string | null;
  /** One of a place's photos. */
  placePhotoId?: string | null;
  /** The photo asked about, shown small beside what the question is about. */
  photoUrl?: string | null;
  /** For a photo, what it's of, such as the plant or place. */
  subject?: string | null;
  seedStockId?: string | null;
  lifecycleKind?: "seed-stock" | "batch" | null;
  lifecycleId?: string | null;
  batchId?: string | null;
  topic?: "money" | "figures" | null;
  purchaseId?: string | null;
  supplierId?: string | null;
};
export type AskKind =
  | "tray"
  | "plant"
  | "place"
  | "photo"
  | "seed-stock"
  | "lifecycle"
  | "batch"
  | "money"
  | "figures"
  | "purchase"
  | "supplier";

/** Asking about a tray, by its label code. */
export const aboutTray = (label: string): AskAbout => ({
  kind: "tray",
  title: `tray ${label}`,
  trayLabel: label,
});

/** Asking about a plant, by name. */
export const aboutPlant = (plantId: string, name: string): AskAbout => ({
  kind: "plant",
  title: name,
  plantId,
});

/** Asking about a place, by name. */
export const aboutPlace = (placeId: string, name: string): AskAbout => ({
  kind: "place",
  title: name,
  placeId,
});

/** Asking about a seed stock packet or lot. */
export const aboutSeedStock = (
  seedStockId: string,
  name: string,
): AskAbout => ({
  kind: "seed-stock",
  title: name,
  seedStockId,
});

/** Asking about a unified plant lifecycle timeline. */
export const aboutLifecycle = (
  lifecycleKind: "seed-stock" | "batch",
  lifecycleId: string,
  name: string,
): AskAbout => ({
  kind: "lifecycle",
  title: name,
  lifecycleKind,
  lifecycleId,
});

/** Asking about a traced batch by its code. */
export const aboutBatch = (batchId: string, code: string): AskAbout => ({
  kind: "batch",
  title: `batch ${code}`,
  batchId,
});

/** Asking about the Money ledger. */
export const aboutMoney = (): AskAbout => ({
  kind: "money",
  title: "Money ledger",
  topic: "money",
});

/** Asking about growing and costing Figures. */
export const aboutFigures = (): AskAbout => ({
  kind: "figures",
  title: "Figures",
  topic: "figures",
});

/** Asking about one supplier purchase. */
export const aboutPurchase = (purchaseId: string, label: string): AskAbout => ({
  kind: "purchase",
  title: label,
  purchaseId,
});

/** Asking about a nursery supplier. */
export const aboutSupplier = (supplierId: string, name: string): AskAbout => ({
  kind: "supplier",
  title: name,
  supplierId,
});

/** Asking about a photo of a plant or a place, which goes with the question. */
export const aboutPhoto = (
  of: string,
  photo: Omit<AskAbout, "title" | "kind">,
): AskAbout => ({
  kind: "photo",
  title: `a photo of ${of}`,
  subject: of,
  ...photo,
});

export type AskSource = Schemas["AskSource"];

export const assistant = $state({
  canAsk: false,
  readsImages: false,
  // Whether this person's conversations are kept for them: only when signed in as themselves.
  savesConversations: false,
  // Whether Ask Hortiplanner can read owner financial and buying records in this session.
  canAskBusinessData: false,
  // What this person's questions have cost the nursery, in US dollars as OpenRouter charges.
  spentThisMonth: null as number | null,
  spentInAll: null as number | null,
});

/** Why Ask Hortiplanner couldn't answer, in words, by the reason the server gives. */
export const askRefusals: Record<string, string> = {
  NotSetUp:
    "Ask Hortiplanner isn't set up yet. The owner adds an OpenRouter key and chooses a model under Settings, AI assistant.",
  TooMany:
    "That's a lot of questions this hour. Please wait a while before asking more.",
  KeyRefused:
    "OpenRouter turned the key away: it may be out of credit or past its limit. The owner can check it at openrouter.ai.",
  ModelUnavailable:
    "The chosen AI model can't answer questions here. The owner can choose another under Settings, AI assistant.",
  Unavailable: "The AI service didn't answer. Please try again in a minute.",
  ConversationFull:
    "This conversation is as long as it can be. Please start a new one to carry on.",
  CantReadPhotos:
    "The chosen AI model can't read photos. The owner can choose one that can under Settings, AI assistant.",
};

/** A cost in US dollars, as OpenRouter charges, in words a person can take in at a glance. */
export function dollars(amount: number): string {
  if (amount <= 0) {
    return "$0.00";
  }

  return amount < 0.01 ? "under 1 cent" : `$${amount.toFixed(2)}`;
}

/** Clears temporary Ask Hortiplanner state kept in sessionStorage, such as on sign-out. */
export function clearTemporaryAskState(
  store: Pick<Storage, "length" | "key" | "removeItem"> = sessionStorage,
) {
  try {
    const keys: string[] = [];
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index);
      if (key?.startsWith("hortiplanner.ask.")) {
        keys.push(key);
      }
    }
    for (const key of keys) {
      store.removeItem(key);
    }
  } catch {
    // Storage may be unavailable.
  }
}

export function clearAssistant() {
  assistant.canAsk = false;
  assistant.readsImages = false;
  assistant.savesConversations = false;
  assistant.canAskBusinessData = false;
  assistant.spentThisMonth = null;
  assistant.spentInAll = null;
}

export async function loadAssistant() {
  if (!isOn("Assistant")) {
    clearAssistant();
    return;
  }

  try {
    const { data } = await api.GET("/api/assistant/status");
    assistant.canAsk = !!data?.canAsk;
    assistant.readsImages = !!data?.readsImages;
    assistant.savesConversations = !!data?.savesConversations;
    assistant.canAskBusinessData = !!data?.canAskBusinessData;
    assistant.spentThisMonth =
      data?.spent != null ? Number(data.spent.thisMonth) : null;
    assistant.spentInAll =
      data?.spent != null ? Number(data.spent.inAll) : null;
  } catch {
    // Offline: it can't be asked anyway.
    clearAssistant();
  }
}

/** An answer as paragraphs and lists, read as plain text: nothing from the model is ever treated as markup. */
export function answerBlocks(
  text: string,
): ({ kind: "p"; text: string } | { kind: "list"; items: string[] })[] {
  const blocks: (
    { kind: "p"; text: string } | { kind: "list"; items: string[] }
  )[] = [];

  for (const chunk of text.replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = chunk
      .split("\n")
      .map((line) => line.replace(/\*\*(.+?)\*\*/g, "$1").trimEnd())
      .filter((line) => line.trim().length > 0);
    const listed = lines.filter((line) => /^\s*([-*•]|\d+[.)])\s+/.test(line));

    if (lines.length > 0 && listed.length === lines.length) {
      blocks.push({
        kind: "list",
        items: lines.map((line) => line.replace(/^\s*([-*•]|\d+[.)])\s+/, "")),
      });
    } else if (lines.length > 0) {
      blocks.push({
        kind: "p",
        text: lines.join("\n").replace(/^#+\s*/gm, ""),
      });
    }
  }

  return blocks;
}
