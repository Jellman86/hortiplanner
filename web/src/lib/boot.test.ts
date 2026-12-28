import { describe, expect, it, vi } from "vitest";
import {
  chooseStart,
  readInvite,
  resolveMeResponse,
  type Probes,
  externalSignInProblem,
} from "./boot";

const probes = (overrides: Partial<Probes> = {}): Probes => ({
  me: async () => null,
  benchPeople: async () => null,
  setupStatus: async () => ({ needsSetup: false, setupCodeConfigured: false }),
  teamSignIn: async () => false,
  ...overrides,
});

const me = {
  id: "0190a0b2-0000-7000-8000-000000000001",
  name: "Sam",
  isOwner: true,
};
const people = [{ id: "1", name: "Alex" }];

describe("chooseStart", () => {
  it("goes home when someone is signed in, even on a bench station", async () => {
    const start = await chooseStart(
      probes({ me: async () => me, benchPeople: async () => people }),
      null,
    );

    expect(start).toEqual({ screen: "home", me, atBench: true });
  });

  it("knows a signed-in person on their own device isn't at a bench", async () => {
    expect(await chooseStart(probes({ me: async () => me }), null)).toEqual({
      screen: "home",
      me,
      atBench: false,
    });
  });

  it("shows the name list on a bench station with nobody signed in", async () => {
    expect(
      await chooseStart(probes({ benchPeople: async () => people }), null),
    ).toEqual({ screen: "bench", people });
  });

  it("shows setup on a new system", async () => {
    expect(
      await chooseStart(
        probes({
          setupStatus: async () => ({
            needsSetup: true,
            setupCodeConfigured: true,
          }),
        }),
        null,
      ),
    ).toEqual({ screen: "setup", setupCodeConfigured: true });
  });

  it("tells setup when no setup code has been configured", async () => {
    expect(
      await chooseStart(
        probes({
          setupStatus: async () => ({
            needsSetup: true,
            setupCodeConfigured: false,
          }),
        }),
        null,
      ),
    ).toEqual({ screen: "setup", setupCodeConfigured: false });
  });

  it("shows sign-in otherwise", async () => {
    expect(await chooseStart(probes(), null)).toEqual({ screen: "signIn" });
  });

  it("puts an invitation first, without asking the server anything", async () => {
    const invite = { userId: "1", token: "t" };
    const meProbe = vi.fn(async () => me);

    expect(await chooseStart(probes({ me: meProbe }), invite)).toEqual({
      screen: "invite",
      invite,
    });
    expect(meProbe).not.toHaveBeenCalled();
  });
  it("asks for me and benchPeople in parallel (SW-02)", async () => {
    const started: string[] = [];
    let releaseMe!: () => void;
    let releaseBench!: () => void;

    const pending = chooseStart(
      probes({
        me: () => {
          started.push("me");
          return new Promise((resolve) => (releaseMe = () => resolve(me)));
        },
        benchPeople: () => {
          started.push("benchPeople");
          return new Promise((resolve) => (releaseBench = () => resolve(null)));
        },
      }),
      null,
    );

    // Both probes must already have started before either resolves.
    expect(started).toEqual(["me", "benchPeople"]);
    releaseMe();
    releaseBench();
    expect(await pending).toEqual({ screen: "home", me, atBench: false });
  });
});

describe("readInvite", () => {
  it("reads the person and token from the link fragment", () => {
    expect(readInvite("/invite", "", "#user=abc&token=x%2By")).toEqual({
      userId: "abc",
      token: "x+y",
    });
  });

  it("still reads older invitation links that put parameters in the query string", () => {
    expect(readInvite("/invite", "?user=abc&token=x%2By", "")).toEqual({
      userId: "abc",
      token: "x+y",
    });
  });

  it("ignores other pages and incomplete links", () => {
    expect(readInvite("/", "", "#user=abc&token=x")).toBeNull();
    expect(readInvite("/", "?user=abc&token=x", "")).toBeNull();
    expect(readInvite("/invite", "", "#user=abc")).toBeNull();
    expect(readInvite("/invite", "?user=abc", "")).toBeNull();
  });
});

describe("externalSignInProblem", () => {
  it("says nothing when there was no problem", () => {
    expect(externalSignInProblem("")).toBe("");
    expect(externalSignInProblem("?user=1")).toBe("");
  });

  it("explains a name that's already in use", () => {
    expect(externalSignInProblem("?sso=name-taken")).toContain(
      "already has that name",
    );
  });

  it("has a plain answer for anything unexpected", () => {
    expect(externalSignInProblem("?sso=whatever")).toBe(
      "Signing in didn't work. Please try again.",
    );
  });
});

describe("no signing in", () => {
  it("goes straight in as the nursery team where the nursery chose that", async () => {
    let signedIn = false;
    const team = {
      id: "t",
      name: "Nursery team",
      isOwner: false,
      isTeam: true,
    };

    const start = await chooseStart(
      probes({
        me: async () => (signedIn ? team : null),
        teamSignIn: async () => (signedIn = true),
      }),
      null,
    );

    expect(start).toEqual({ screen: "home", me: team, atBench: false });
  });

  it("asks someone to sign in when the nursery wants that", async () => {
    expect(await chooseStart(probes(), null)).toEqual({ screen: "signIn" });
  });
});

describe("resolveMeResponse (SW-07, UD-02)", () => {
  it("remembers the signed-in person on 200", () => {
    const remember = vi.fn();
    const remembered = vi.fn(() => null);

    expect(
      resolveMeResponse({ data: me, status: 200 }, remember, remembered),
    ).toEqual(me);
    expect(remember).toHaveBeenCalledWith(me);
  });

  it("forgets the remembered person only on 401", () => {
    const remember = vi.fn();
    const remembered = vi.fn(() => me);

    expect(
      resolveMeResponse({ data: undefined, status: 401 }, remember, remembered),
    ).toBeNull();
    expect(remember).toHaveBeenCalledWith(null);
  });

  it.each([500, 502, 503, 504, 429])(
    "keeps and returns the remembered person on %i during a restart or outage",
    (status) => {
      const remember = vi.fn();
      const remembered = vi.fn(() => me);

      expect(
        resolveMeResponse({ data: undefined, status }, remember, remembered),
      ).toEqual(me);
      expect(remember).not.toHaveBeenCalled();
    },
  );
});
