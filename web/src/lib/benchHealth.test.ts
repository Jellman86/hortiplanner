import { describe, expect, it } from "vitest";
import {
  benchCheckResult,
  saveBenchChecks,
  unexplained,
  type BenchCheck,
} from "./benchHealth";
import type { Schemas } from "./types";

type PlantHealthRequest = Schemas["PlantHealthRequest"];

describe("benchCheckResult", () => {
  it("says how many trays were checked when all were clear", () => {
    expect(benchCheckResult({ trays: 12, minor: 0, held: 0 }, 0)).toBe(
      "The plant health check is saved for 12 trays.",
    );
  });

  it("counts minor problems and holds separately", () => {
    expect(benchCheckResult({ trays: 5, minor: 2, held: 1 }, 0)).toBe(
      "The plant health check is saved for 5 trays. 2 minor problems were noted. 1 tray is now on a plant health hold, so report it to APHA on 0300 1000 313.",
    );
    expect(benchCheckResult({ trays: 2, minor: 0, held: 1 }, 0, false)).toBe(
      "The plant health check is saved for 2 trays. 1 tray is now on a plant health hold, so tell the owner right away so they can report to APHA.",
    );
  });

  it("says what is still to save", () => {
    expect(benchCheckResult({ trays: 1, minor: 1, held: 0 }, 2)).toBe(
      "The plant health check is saved for 1 tray. A minor problem was noted. 2 trays couldn’t be saved and are still listed, so try again when you have a signal.",
    );
    expect(benchCheckResult({ trays: 0, minor: 0, held: 0 }, 1)).toBe(
      "1 tray couldn’t be saved and is still listed, so try again when you have a signal.",
    );
  });
});

describe("saveBenchChecks", () => {
  const check = (
    id: string,
    outcome: BenchCheck["outcome"] = "Clear",
    findings = "",
  ): BenchCheck => ({
    id,
    labelCode: `C${id}`,
    plants: [],
    placeName: "Bench 3",
    outcome,
    findings,
    problem: "",
  });

  it("sends one examination per tray and counts what was saved", async () => {
    const sent: [string, PlantHealthRequest][] = [];
    const result = await saveBenchChecks(
      [
        check("1"),
        check("2", "MinorProblem", " Aphids "),
        check("3", "Suspected", "Scorch"),
      ],
      {},
      async (id, body) => {
        sent.push([id, body]);
        return { ok: true, status: 201 };
      },
    );

    expect(sent.map(([id, body]) => [id, body.outcome, body.findings])).toEqual(
      [
        ["1", "Clear", null],
        ["2", "MinorProblem", "Aphids"],
        ["3", "Suspected", "Scorch"],
      ],
    );
    expect(result).toEqual({
      done: ["1", "2", "3"],
      trays: 3,
      minor: 1,
      held: 1,
    });
  });

  it("keeps a tray that failed, says why, and sends the same examination when retried", async () => {
    const pending: Record<string, PlantHealthRequest> = {};
    const checks = [check("1"), check("2"), check("3")];
    const sent: PlantHealthRequest[] = [];
    let answer = 500;
    const post = async (id: string, body: PlantHealthRequest) => {
      if (id === "2") sent.push(body);
      return id === "2"
        ? { ok: answer < 300, status: answer }
        : { ok: true, status: 201 };
    };

    const first = await saveBenchChecks(checks, pending, post);
    expect(first.done).toEqual(["1", "3"]);
    expect(checks[1].problem).toBe(
      "This tray’s examination couldn’t be saved. Please check the note and try again.",
    );

    answer = 201;
    const second = await saveBenchChecks([checks[1]], pending, post);
    expect(second.done).toEqual(["2"]);
    expect(checks[1].problem).toBe("");
    expect(sent[1].eventId).toBe(sent[0].eventId);
  });

  it("makes a new examination when the answer changed after a failure", async () => {
    const pending: Record<string, PlantHealthRequest> = {};
    const tray = check("1", "MinorProblem", "Aphids");
    const sent: PlantHealthRequest[] = [];
    const post = async (_: string, body: PlantHealthRequest) => {
      sent.push(body);
      return { ok: false, status: 500 };
    };

    await saveBenchChecks([tray], pending, post);
    tray.findings = "Aphids and whitefly";
    await saveBenchChecks([tray], pending, post);
    expect(sent[1].eventId).not.toBe(sent[0].eventId);
  });

  it("says a tray couldn't be found, or that there's no connection", async () => {
    const gone = check("1");
    const offline = check("2");
    await saveBenchChecks([gone, offline], {}, async (id) => {
      if (id === "2") throw new TypeError("Failed to fetch");
      return { ok: false, status: 404 };
    });
    expect(gone.problem).toBe(
      "This tray couldn’t be found. It may have been emptied or moved since the list opened.",
    );
    expect(offline.problem).toBe(
      "There’s no connection, so this tray hasn’t been saved yet.",
    );
  });
});

describe("unexplained", () => {
  it("lists the trays with a problem but no note", () => {
    const base = { plants: [], placeName: "B", problem: "" };
    expect(
      unexplained([
        { ...base, id: "1", labelCode: "C1", outcome: "Clear", findings: "" },
        {
          ...base,
          id: "2",
          labelCode: "C2",
          outcome: "MinorProblem",
          findings: "  ",
        },
        {
          ...base,
          id: "3",
          labelCode: "C3",
          outcome: "Suspected",
          findings: "Scorch",
        },
      ]).map((check) => check.labelCode),
    ).toEqual(["C2"]);
  });
});
