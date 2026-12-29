import { api } from "../api/client";
import {
  askRefusals,
  assistant,
  type AskAbout,
  type AskSource,
} from "./assistant.svelte";
import { isOn } from "./features.svelte";
import { i18n } from "./i18n";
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

const cantReach = () => i18n.m.common.offline;
const couldntDelete = () => i18n.m.ask.errors.couldntDelete;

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
      const { data, response } = await api.GET("/api/assistant/conversations");
      if (response.ok && data) {
        this.conversations = data;
        this.listLoaded = true;
      } else {
        this.problem ||=
          i18n.m.ask.askSession.pastConversationsCouldntBeLoadedJust;
      }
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
      const { data, response } = await api.GET(
        "/api/assistant/conversations/{id}",
        {
          params: { path: { id } },
        },
      );

      if (!this.#alive || generation !== this.#historyGeneration) return false;

      if (response.status === 404) {
        this.problem = i18n.m.ask.errors.conversationGone;
        this.conversationId = null;
        this.#keep();
        await this.loadList();
        return false;
      }

      if (!response.ok || !data) {
        this.problem =
          i18n.m.ask.askSession.thatConversationCouldntBeLoadedJust;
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
        this.problem = cantReach();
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

      this.problem = i18n.m.ask.errors.renameFailed;
    } catch {
      this.problem = i18n.m.ask.errors.renameOffline;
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
        this.problem = couldntDelete();
        return false;
      }
    } catch {
      this.problem = couldntDelete();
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
        this.problem = couldntDelete();
        return false;
      }
    } catch {
      this.problem = couldntDelete();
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

      this.problem = cantReach();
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
        ? i18n.m.ask.errors.staffForbidden
        : gone && this.conversationId
          ? i18n.m.ask.errors.conversationGoneKeepQuestion
          : i18n.m.ask.errors.genericFailed);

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
  const s = i18n.m.ask.suggestions;
  const questions = ((): (string | null | false)[] => {
    switch (subject?.kind) {
      case "tray":
        return [s.tray1, s.tray2];
      case "plant":
        return [s.plant1, s.plant2];
      case "place":
        return [s.place1, s.place2, isOn("Climate") && s.placeClimate];
      case "seed-stock":
        return [s.seed1, s.seed2];
      case "lifecycle":
        return [s.lifecycle1, s.lifecycle2];
      case "batch":
        return [s.batch1, s.batch2];
      case "supplier":
        return [s.supplier1, business && s.supplier2];
      case "purchase":
        return business ? [s.purchase1, s.purchase2] : [];
      case "money":
        return business ? [s.money1, s.money2] : [];
      case "figures":
        return [business && isOn("Costs") && s.figures1, s.figures2];
      case "photo":
        return [subject.placePhotoId ? s.photoPlace : s.photoPlant];
      default:
        return [
          s.default1,
          s.default2,
          s.default3,
          isOn("Climate") && s.defaultClimate,
          business && s.defaultBusiness,
          s.defaultGeneral,
        ];
    }
  })();

  return questions.filter((question): question is string => !!question);
}
