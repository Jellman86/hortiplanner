import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WhereAsked } from "./pageContext.svelte";

// A pretend server: what was asked, and an answer given when the test says so.
type Sent = { path: string; body?: Record<string, unknown> };
const sent: Sent[] = [];
let reply: (sent: Sent) => Promise<{
  data?: unknown;
  error?: unknown;
  status: number;
}> = async () => ({ data: undefined, status: 200 });

const call =
  (method: string) =>
  async (path: string, options?: { body?: Record<string, unknown> }) => {
    const one = { path: `${method} ${path}`, body: options?.body };
    sent.push(one);
    const { data, error, status } = await reply(one);
    return { data, error, response: { ok: status < 400, status } };
  };

vi.mock("../api/client", () => ({
  api: {
    GET: call("GET"),
    POST: call("POST"),
    PUT: call("PUT"),
    DELETE: call("DELETE"),
  },
}));

const stored = new Map<string, string>();
vi.stubGlobal("sessionStorage", {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => stored.set(key, value),
  removeItem: (key: string) => stored.delete(key),
});

const { aboutPlant, aboutTray, assistant } = await import("./assistant.svelte");
const { AskSession } = await import("./askSession.svelte");

const answer = {
  answer: "It's doing well.",
  sources: [],
  cost: 0.001,
  spentThisMonth: 0.1,
  spentInAll: 0.2,
};

let where: WhereAsked;
const session = () => new AskSession({ id: "me" }, () => where);

beforeEach(() => {
  sent.length = 0;
  stored.clear();
  assistant.savesConversations = false;
  where = { page: "Seed store", about: null, showing: null };
  reply = async () => ({ data: answer, status: 200 });
});

describe("a question", () => {
  it("says where it was asked and what that page shows", async () => {
    where = {
      page: "Tray C000012",
      about: aboutTray("C000012"),
      showing: "Filtered to growing",
    };
    const asking = session();
    await asking.ask("How is this tray doing?");

    expect(sent[0].path).toBe("POST /api/assistant/ask");
    expect(sent[0].body).toMatchObject({
      messages: [{ role: "user", text: "How is this tray doing?" }],
      page: "Tray C000012",
      showing: "Filtered to growing",
      about: { trayLabel: "C000012" },
    });
    expect(asking.lines).toHaveLength(2);
    expect(asking.lines[0].askedFrom).toBe("Tray C000012");
    expect(asking.lines[1].text).toBe("It's doing well.");
  });

  it("sends nothing about where when a screen says nothing", async () => {
    where = { page: " ", about: null, showing: "" };
    await session().ask("Anything?");
    expect(sent[0].body).toMatchObject({
      page: null,
      showing: null,
      about: null,
    });
  });

  it("keeps long names within what the server takes", async () => {
    where = { page: "P".repeat(90), about: null, showing: "s".repeat(450) };
    await session().ask("Anything?");
    const body = sent[0].body as { page: string; showing: string };
    expect(body.page).toHaveLength(80);
    expect(body.showing).toHaveLength(400);
  });

  it("puts the question back when it couldn't be asked", async () => {
    reply = async () => ({ error: { problem: "TooMany" }, status: 409 });
    const asking = session();
    await asking.ask("Anything?");
    expect(asking.lines).toEqual([]);
    expect(asking.question).toBe("Anything?");
    expect(asking.problem).toContain("a lot of questions");
  });

  it("lands even when the person has moved to another page", async () => {
    let answerNow!: () => void;
    reply = () =>
      new Promise((resolve) => {
        answerNow = () => resolve({ data: answer, status: 200 });
      });
    const asking = session();
    const waiting = asking.ask("Anything?");
    where = { page: "Plants", about: null, showing: null };
    answerNow();
    await waiting;
    expect(asking.lines.map((line) => line.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(asking.lines[0].askedFrom).toBe("Seed store");
  });

  it("is dropped when the person signs out", async () => {
    let answerNow!: () => void;
    reply = () =>
      new Promise((resolve) => {
        answerNow = () => resolve({ data: answer, status: 200 });
      });
    const asking = session();
    const waiting = asking.ask("Anything?");
    asking.dispose();
    answerNow();
    await waiting;
    expect(asking.lines.map((line) => line.role)).toEqual(["user"]);
  });
});

describe("what a question is about", () => {
  it("follows the page", () => {
    const asking = session();
    expect(asking.subject).toBe(null);
    where = { page: "Tray", about: aboutTray("C000012"), showing: null };
    expect(asking.subject).toEqual(aboutTray("C000012"));
  });

  it("is what an Ask about button named, until it's asked", async () => {
    where = { page: "Tray", about: aboutTray("C000012"), showing: null };
    const asking = session();
    asking.pin(aboutPlant("p1", "Lavender"));
    where = { page: "Plants", about: null, showing: null };
    expect(asking.subject).toEqual(aboutPlant("p1", "Lavender"));

    await asking.ask("How do I look after it?");
    expect(sent[0].body).toMatchObject({ about: { plantId: "p1" } });
    expect(asking.subject).toBe(null);
  });

  it("stays when asking failed", async () => {
    reply = async () => ({ error: {}, status: 500 });
    const asking = session();
    asking.pin(aboutPlant("p1", "Lavender"));
    await asking.ask("How do I look after it?");
    expect(asking.subject).toEqual(aboutPlant("p1", "Lavender"));
  });

  it("can be removed for one question, with how the page is filtered", async () => {
    where = {
      page: "Tray C000012",
      about: aboutTray("C000012"),
      showing: "Filtered to growing",
    };
    const asking = session();
    asking.removeSubject();
    expect(asking.subject).toBe(null);

    await asking.ask("What's the best compost for lavender?");
    expect(sent[0].body).toMatchObject({
      page: "Tray C000012",
      showing: null,
      about: null,
    });
    expect(asking.subject).toEqual(aboutTray("C000012"));
  });

  it("comes back when the person moves to something else", () => {
    where = { page: "Tray", about: aboutTray("C000012"), showing: null };
    const asking = session();
    asking.removeSubject();
    where = { page: "Tray", about: aboutTray("C000013"), showing: null };
    expect(asking.subject).toEqual(aboutTray("C000013"));
  });
});

describe("kept conversations", () => {
  it("are carried on with only the new question, saying where it's asked from", async () => {
    assistant.savesConversations = true;
    reply = async ({ path }) =>
      path === "POST /api/assistant/ask"
        ? {
            data: { ...answer, conversationId: "c1", title: "Trays" },
            status: 200,
          }
        : { data: [], status: 200 };
    const asking = session();
    await asking.ask("First?");
    await asking.ask("Second?");
    const asks = sent.filter((one) => one.path === "POST /api/assistant/ask");
    expect(asks[1].body).toMatchObject({
      messages: [{ role: "user", text: "Second?" }],
      conversationId: "c1",
      page: "Seed store",
    });
    expect(asking.title).toBe("Trays");
  });

  it.each(["ask", "start again", "open another"])(
    "ignores a delayed history response after the user chooses to %s",
    async (action) => {
      assistant.savesConversations = true;
      const old = { id: "old", title: "Old conversation", messages: [] };
      const next = { id: "next", title: "Next conversation", messages: [] };
      let finishOld!: () => void;
      reply = () =>
        new Promise((resolve) => {
          finishOld = () => resolve({ data: old, status: 200 });
        });
      const asking = session();
      const pending = asking.openConversation(old.id);

      reply = async ({ path }) => ({
        data: path.startsWith("POST") ? answer : next,
        status: 200,
      });
      if (action === "ask") await asking.ask("A new question?");
      if (action === "start again") asking.startAgain();
      if (action === "open another") await asking.openConversation(next.id);

      finishOld();
      expect(await pending).toBe(false);
      expect(asking.conversationId).toBe(
        action === "open another" ? next.id : null,
      );
      expect(asking.lines.map((line) => line.text)).toEqual(
        action === "ask" ? ["A new question?", answer.answer] : [],
      );
    },
  );

  it("open with where each question was asked from", async () => {
    assistant.savesConversations = true;
    reply = async () => ({
      data: {
        id: "c1",
        title: "Trays",
        messages: [
          {
            role: "user",
            text: "How is it?",
            photoCount: 0,
            sources: [],
            cost: null,
            askedFrom: "Tray C000012",
          },
        ],
      },
      status: 200,
    });
    const asking = session();
    await asking.openConversation("c1");
    expect(asking.lines[0].askedFrom).toBe("Tray C000012");
    expect(asking.conversationId).toBe("c1");
  });
});

describe("a conversation on this device", () => {
  it("is there again after a reload, without its photos", async () => {
    const asking = session();
    asking.photos = ["data:image/jpeg;base64,AAAA"];
    await asking.ask("What's this?");
    const again = session();
    expect(again.lines.map((line) => line.text)).toEqual([
      "What's this?",
      "It's doing well.",
    ]);
    expect(again.lines[0].photos).toBeUndefined();
  });

  it("starts again with nothing", async () => {
    const asking = session();
    await asking.ask("Anything?");
    asking.startAgain();
    expect(asking.lines).toEqual([]);
    expect(session().lines).toEqual([]);
  });
});
