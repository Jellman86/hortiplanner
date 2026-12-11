import { api } from "../api/client";
import {
  askRefusals,
  assistant,
  type AskAbout,
  type AskSource,
} from "./assistant.svelte";
import { isOn } from "./features.svelte";
import { currentPage, type WhereAsked } from "./pageContext.svelte";
import type { Schemas } from "./types";

// One conversation with Ask Hortiplanner, shared by the panel and the full page, so moving between them or from screen
// to screen keeps it. Signed in as themselves, a person's conversations are kept on the server for them alone;
// otherwise the conversation stays on this device for the session.

/** A question or an answer, as the conversation shows it. */
export type AskLine = {
  role: "user" | "assistant";
  text: string;
  photos?: string[];
  /** Photos sent with a kept question, which aren't kept themselves. */
  photoCount?: number;
  sources?: AskSource[];
  cost?: number;
  /** For a question, the screen it was asked from. */
  askedFrom?: string | null;
};

const longestPage = 80;
const longestShowing = 400;
export const mostPhotos = 4;

const cantReach =
  "This device can't reach Hortiplanner. Please check the connection and try again.";
const couldntDelete =
  "That couldn't be deleted. Please check the connection and try again.";

/** What a subject is, to tell when the page has moved on to another. */
const subjectKey = (about: AskAbout | null) => JSON.stringify(about);

/** Text for the server, trimmed and kept within what it takes, or null when there's none. */
function plain(text: string | null | undefined, longest: number) {
  const trimmed = text?.trim().slice(0, longest);
  return trimmed ? trimmed : null;
}

/** What the server needs to look a subject up, without the words and pictures the screen shows for it. */
const aboutBody = (about: AskAbout): Schemas["AskAbout"] => ({
  trayLabel: about.trayLabel ?? null,
  plantId: about.plantId ?? null,
  photoId: about.photoId ?? null,
  plantPhotoId: about.plantPhotoId ?? null,
  placeId: about.placeId ?? null,
  placePhotoId: about.placePhotoId ?? null,
  seedStockId: about.seedStockId ?? null,
  lifecycleKind: about.lifecycleKind ?? null,
  lifecycleId: about.lifecycleId ?? null,
  batchId: about.batchId ?? null,
  topic: about.topic ?? null,
  purchaseId: about.purchaseId ?? null,
  supplierId: about.supplierId ?? null,
});

export class AskSession {
  lines = $state<AskLine[]>([]);
  conversationId = $state<string | null>(null);
  title = $state("");
  conversations = $state<Schemas["ConversationSummary"][]>([]);
  listLoaded = $state(false);
  question = $state("");
  photos = $state<string[]>([]);
  busy = $state(false);
  problem = $state("");
  /** What an "Ask about this…" button named, until it's been asked. */
  pinned = $state<AskAbout | null>(null);
  /** The page's subject the person took off the next question, if they did. */
  removed = $state<string | null>(null);

  #me: { id: string };
  #where: () => WhereAsked;
  // Late replies are dropped once the person signs out.
  #alive = true;
  #started = false;
  #historyGeneration = 0;

  constructor(me: { id: string }, where: () => WhereAsked = currentPage) {
    this.#me = me;
    this.#where = where;
    this.lines = assistant.savesConversations ? [] : this.#remembered();
  }

  /** Whether this person's conversations are kept on the server for them. */
  get saving() {
    return assistant.savesConversations;
  }

  /** What the next question is about: what a button named, or else what the page is about, unless it's been removed. */
  get subject(): AskAbout | null {
    if (this.pinned) {
      return this.pinned;
    }

    const about = this.#where().about;
    return this.#hidden(about) ? null : about;
  }

  #hidden(about: AskAbout | null) {
    return this.removed !== null && this.removed === subjectKey(about);
  }

  /** Asks about something a button named, rather than what the page is about. */
  pin(about: AskAbout) {
    this.pinned = about;
    this.removed = null;
  }

  /** Takes what the next question is about off it, for that one question. */
  removeSubject() {
    this.pinned = null;
    this.removed = subjectKey(this.#where().about);
  }

  /** Called once it's known that conversations are kept: lists them, and reopens the one open on this device. */
  async start() {
    if (this.#started) {
      return;
    }

    this.#started = true;
    const generation = this.#historyGeneration;
    await this.loadList();
    let open: string | null;
    try {
      open = sessionStorage.getItem(this.#openKey);
    } catch {
      open = null;
    }

    if (
      this.#alive &&
      generation === this.#historyGeneration &&
      open &&
      this.lines.length === 0 &&
      !this.busy
    ) {
      await this.openConversation(open);
    }
  }

  async loadList() {
    try {
      const { data } = await api.GET("/api/assistant/conversations");
      this.conversations = data ?? [];
      this.listLoaded = true;
    } catch {
      // Without a connection the list waits; the conversation open still works.
    }
  }

  /** Opens a kept conversation. Nothing changes conversation while an answer is on its way. */
  async openConversation(id: string): Promise<boolean> {
    if (this.busy) {
      return false;
    }

    const generation = ++this.#historyGeneration;
    this.problem = "";

    try {
      const { data } = await api.GET("/api/assistant/conversations/{id}", {
        params: { path: { id } },
      });

      if (!this.#alive || generation !== this.#historyGeneration) return false;

      if (!data) {
        this.problem =
          "That conversation isn't here any more. It may have been deleted.";
        this.conversationId = null;
        this.#keep();
        await this.loadList();
        return false;
      }

      this.conversationId = data.id;
      this.title = data.title;
      this.lines = data.messages.map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        text: message.text,
        photoCount: Number(message.photoCount),
        sources: message.sources,
        cost: message.cost == null ? undefined : Number(message.cost),
        askedFrom: message.askedFrom,
      }));
      this.pinned = null;
      this.#keep();
      return true;
    } catch {
      if (this.#alive && generation === this.#historyGeneration) {
        this.problem = cantReach;
      }
      return false;
    }
  }

  /** Renames the conversation open. Says whether it was saved. */
  async rename(title: string): Promise<boolean> {
    const wanted = title.trim();

    if (!this.conversationId || !wanted) {
      return false;
    }

    try {
      const { response } = await api.PUT(
        "/api/assistant/conversations/{id}/title",
        {
          params: { path: { id: this.conversationId } },
          body: { title: wanted },
        },
      );

      if (response.ok) {
        this.title = wanted;
        this.problem = "";
        await this.loadList();
        return true;
      }

      this.problem = "That name couldn't be saved. Please try again.";
    } catch {
      this.problem =
        "That name couldn't be saved. Please check the connection and try again.";
    }

    return false;
  }

  /** Deletes the conversation open, for good. The person has been asked first. */
  async deleteThis(): Promise<boolean> {
    if (this.busy || !this.conversationId) {
      return false;
    }

    try {
      const { response } = await api.DELETE(
        "/api/assistant/conversations/{id}",
        { params: { path: { id: this.conversationId } } },
      );

      if (!response.ok && response.status !== 404) {
        this.problem = couldntDelete;
        return false;
      }
    } catch {
      this.problem = couldntDelete;
      return false;
    }

    this.startAgain();
    await this.loadList();
    return true;
  }

  /** Deletes every conversation, for good. The person has been asked first. */
  async deleteAll(): Promise<boolean> {
    if (this.busy) {
      return false;
    }

    try {
      const { response } = await api.DELETE("/api/assistant/conversations");

      if (!response.ok) {
        this.problem = couldntDelete;
        return false;
      }
    } catch {
      this.problem = couldntDelete;
      return false;
    }

    this.startAgain();
    await this.loadList();
    return true;
  }

  async ask(text = this.question) {
    const wanted = text.trim();

    if (!wanted || this.busy) {
      return;
    }

    this.problem = "";
    this.#historyGeneration++;
    this.busy = true;
    const sent = this.photos;
    const where = this.#where();
    const subject = this.subject;
    // Taking the subject off takes what the page shows with it: the question isn't about the page.
    const hidden = !this.pinned && this.#hidden(where.about);
    const page = plain(where.page, longestPage);
    this.lines = [
      ...this.lines,
      { role: "user", text: wanted, photos: sent, askedFrom: page },
    ];
    this.question = "";
    this.photos = [];

    try {
      const { data, response, error } = await api.POST("/api/assistant/ask", {
        body: {
          // A kept conversation's history is on the server, so only the new question goes. Otherwise the latest
          // lines are enough for the model to follow, and keep a long conversation working.
          messages: (this.saving
            ? this.lines.slice(-1)
            : this.lines.slice(-12)
          ).map((line) => ({
            role: line.role,
            text: line.text.slice(0, 4000),
          })),
          conversationId: this.saving ? this.conversationId : null,
          images: sent.length > 0 ? sent : null,
          about: subject ? aboutBody(subject) : null,
          page,
          screenKind: where.screenKind,
          showing: hidden ? null : plain(where.showing, longestShowing),
        },
      });

      if (!this.#alive) {
        return;
      }

      if (data) {
        this.lines = [
          ...this.lines,
          {
            role: "assistant",
            text: data.answer,
            sources: data.sources,
            cost: Number(data.cost),
          },
        ];
        assistant.spentThisMonth = Number(data.spentThisMonth ?? 0);
        assistant.spentInAll = Number(data.spentInAll ?? 0);
        this.pinned = null;
        this.removed = null;

        if (data.conversationId) {
          this.conversationId = data.conversationId;
          this.title = data.title ?? this.title;
          void this.loadList();
        }

        this.#keep();
      } else {
        this.#refused(response.status, error, wanted, sent);
      }
    } catch {
      if (!this.#alive) {
        return;
      }

      this.problem = cantReach;
      this.lines = this.lines.slice(0, -1);
      this.question = wanted;
      this.photos = sent;
    } finally {
      this.busy = false;
    }
  }

  /** Why it couldn't be answered, with the question put back in the box so it isn't lost. */
  #refused(status: number, error: unknown, wanted: string, photos: string[]) {
    const reason = (error as { problem?: string } | undefined)?.problem;
    const gone = status === 404;
    this.problem =
      (reason && askRefusals[reason]) ??
      (status === 403
        ? "The owner hasn't let staff use Ask Hortiplanner."
        : gone && this.conversationId
          ? "That conversation isn't here any more. It may have been deleted. Your question is still in the box, so you can ask it in a new conversation."
          : "That couldn't be asked. Please try again.");

    // A conversation that has gone takes its lines with it.
    this.lines = gone ? [] : this.lines.slice(0, -1);

    if (gone) {
      this.conversationId = null;
      this.title = "";
      this.#keep();
    }

    this.question = wanted;
    this.photos = photos;
  }

  /** Starts a new conversation. */
  startAgain() {
    if (this.busy) {
      return;
    }

    this.#historyGeneration++;
    this.lines = [];
    this.pinned = null;
    this.removed = null;
    this.problem = "";
    this.conversationId = null;
    this.title = "";
    this.#keep();
  }

  /** The person has signed out: anything still on its way is dropped. */
  dispose() {
    this.#alive = false;
  }

  get #storageKey() {
    return `hortiplanner.ask.${this.#me.id}`;
  }

  get #openKey() {
    return `hortiplanner.ask.open.${this.#me.id}`;
  }

  #remembered(): AskLine[] {
    try {
      const kept: unknown = JSON.parse(
        sessionStorage.getItem(this.#storageKey) ?? "[]",
      );
      return Array.isArray(kept) ? (kept as AskLine[]) : [];
    } catch {
      return [];
    }
  }

  #keep() {
    try {
      // A kept conversation is on the server: this device only remembers which one is open.
      if (this.saving) {
        if (this.conversationId) {
          sessionStorage.setItem(this.#openKey, this.conversationId);
        } else {
          sessionStorage.removeItem(this.#openKey);
        }
        return;
      }

      // Photos are left out: they're large, and the answer already says what was in them.
      sessionStorage.setItem(
        this.#storageKey,
        JSON.stringify(
          this.lines.map((line) => ({ ...line, photos: undefined })),
        ),
      );
    } catch {
      // Without storage the conversation lasts until the app is left.
    }
  }
}

/** Questions to start with, to suit what's being asked about. */
export function suggestionsFor(subject: AskAbout | null): string[] {
  const business = assistant.canAskBusinessData;
  const questions = ((): (string | null | false)[] => {
    switch (subject?.kind) {
      case "tray":
        return [
          "How is this tray doing?",
          "What should I do with this tray next?",
        ];
      case "plant":
        return [
          "How do I look after this plant?",
          "When and how should I propagate this plant?",
        ];
      case "place":
        return [
          "What needs doing here this week?",
          "Has anything here been waiting too long?",
          isOn("Climate") && "Has it been too cold or too hot here?",
        ];
      case "seed-stock":
        return [
          "Should we sow or check this seed soon?",
          "Which batches have already been sown from this seed lot?",
        ];
      case "lifecycle":
        return [
          "Summarise this crop's progress and any gaps.",
          "What should happen next in this lifecycle?",
        ];
      case "batch":
        return [
          "Trace where this batch came from and what is growing now.",
          "Have any losses or treatments been recorded on this batch?",
        ];
      case "supplier":
        return [
          "What seed stock and trays do we have from this supplier?",
          business &&
            "Summarise recent purchases and totals for this supplier.",
        ];
      case "purchase":
        return business
          ? [
              "Summarise this bill and whether its lines are linked to seed store or batches.",
              "Are any items on this purchase still missing provenance links?",
            ]
          : [];
      case "money":
        return business
          ? [
              "Summarise cash position, income vs spending mix, and unpaid totals.",
              "Which months had the largest deficit or break-even point?",
            ]
          : [];
      case "figures":
        return [
          business &&
            isOn("Costs") &&
            "Which plants have the best margin and which batches still lack costs?",
          "Which plants have the highest germination and propagation survival rates?",
        ];
      case "photo":
        return [
          subject.placePhotoId
            ? "What can you see in this photo?"
            : "What can you see in this photo, and is anything wrong?",
        ];
      default:
        return [
          "What needs attention this week?",
          "Which sown trays have waited longest without germinating?",
          "What did we lose in the last month, and why?",
          isOn("Climate") && "How cold did the greenhouses get this week?",
          business &&
            "Summarise income, spending and unpaid bills for the last 12 months.",
          "How do I take lavender cuttings, and when?",
        ];
    }
  })();

  return questions.filter((question): question is string => !!question);
}
