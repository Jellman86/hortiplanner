import { afterEach, describe, expect, it, vi } from "vitest";
import { refusalWords, stopUsing } from "./archive";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("refusals", () => {
  it("names the places still inside", () => {
    expect(refusalWords("HasPlaces", 2)).toBe(
      "It still has 2 places inside it. Move them, or stop using them, first.",
    );
  });

  it("names a single tray still there", () => {
    expect(refusalWords("HasTrays", 1)).toBe(
      "It still has a tray on it. Move the tray somewhere else first.",
    );
  });
});

describe("stopUsing", () => {
  it("reports cancelled without calling the server when the confirmation is dismissed", async () => {
    const confirmMock = vi.fn(() => false);
    const fetchMock = vi.fn();
    vi.stubGlobal("confirm", confirmMock);
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await stopUsing("locations", "place-1", "Bench A");

    expect(outcome).toEqual({ status: "cancelled" });
    expect(confirmMock).toHaveBeenCalledOnce();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports archived when confirmed and the server succeeds", async () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await stopUsing("plants", "plant-1", "Tomato");

    expect(outcome).toEqual({ status: "archived" });
    expect(fetchMock).toHaveBeenCalledWith("/api/plants/plant-1/archive", {
      method: "POST",
    });
  });

  it("reports refused with plain-English reason on a 409 conflict", async () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ problem: "HasTrays", count: 3 }), {
            status: 409,
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );

    const outcome = await stopUsing("locations", "place-1", "Bench A");

    expect(outcome).toEqual({
      status: "refused",
      reason:
        "You can't stop using Bench A yet. It still has 3 trays on it. Move them somewhere else first.",
    });
  });

  it("reports refused with a retry message when the server returns another error", async () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 500 })),
    );

    const outcome = await stopUsing("suppliers", "sup-1", "Moles Seeds");

    expect(outcome).toEqual({
      status: "refused",
      reason: "That didn't work. Please try again.",
    });
  });
});
