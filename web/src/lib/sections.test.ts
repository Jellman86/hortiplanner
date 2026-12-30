import { beforeEach, describe, expect, it, vi } from "vitest";

// Every part of Hortiplanner on, unless a test turns one off.
const off = new Set<string>();
vi.mock("./features.svelte", () => ({
  anyOn: (...features: string[]) => features.some((item) => !off.has(item)),
}));

const {
  firstPage,
  hubOf,
  hubs,
  isManageSectionOn,
  listedPages,
  pageItem,
  visibleHubs,
} = await import("./sections");

const names = (isOwner: boolean) =>
  visibleHubs(isOwner).map((hub) => hub.label);

describe("places in the sidebar", () => {
  beforeEach(() => off.clear());

  it("gives the owner nine places after Record work (including Jobs), and staff four", () => {
    expect(names(true)).toEqual([
      "Jobs",
      "Production",
      "Seed store",
      "Plants",
      "Places",
      "Selling",
      "Buying",
      "Plant passports",
      "Money and figures",
    ]);
    expect(names(false)).toEqual([
      "Production",
      "Seed store",
      "Plants",
      "Places",
    ]);
    off.add("Jobs");
    expect(names(true)).not.toContain("Jobs");
  });

  it("shows both Places and Climate to staff and owners while Climate is on, and only Places when Climate is off", () => {
    expect(listedPages(hubOf("places"), true).map((item) => item.page)).toEqual(
      ["places", "climate"],
    );
    expect(
      listedPages(hubOf("places"), false).map((item) => item.page),
    ).toEqual(["places", "climate"]);
    expect(firstPage(hubOf("places"), false)).toBe("places");

    off.add("Climate");
    expect(listedPages(hubOf("places"), true).map((item) => item.page)).toEqual(
      ["places"],
    );
    expect(
      listedPages(hubOf("places"), false).map((item) => item.page),
    ).toEqual(["places"]);
    expect(names(false)).toContain("Places");
  });

  it("gives staff no owner-only pages, and keeps Production as one unified view without a tab bar", () => {
    for (const hub of hubs) {
      expect(listedPages(hub, false).every((item) => !item.ownerOnly)).toBe(
        true,
      );
    }
    expect(
      listedPages(hubOf("production"), false).map((item) => item.page),
    ).toEqual(["lifecycles"]);
    expect(
      listedPages(hubOf("production"), true).map((item) => item.page),
    ).toEqual(["lifecycles"]);
    expect(firstPage(hubOf("production"), true)).toBe("lifecycles");
    expect(
      listedPages(hubOf("register"), true).map((item) => item.page),
    ).toEqual(["where-we-stand", "register", "consignments"]);
    expect(firstPage(hubOf("register"), true)).toBe("where-we-stand");
    expect(
      listedPages(hubOf("invoices"), true).map((item) => item.page),
    ).toEqual(["invoices", "customers"]);
  });

  it("hides a place with no page left on, and opens one on its first page that's on", () => {
    off.add("Invoices");
    expect(firstPage(hubOf("invoices"), true)).toBe("customers");
    expect(names(true)).toContain("Plant passports");
    off.add("Passports");
    expect(names(true)).not.toContain("Selling");
    expect(names(true)).not.toContain("Plant passports");
    off.add("Purchases");
    expect(
      listedPages(hubOf("suppliers"), true).map((item) => item.page),
    ).toEqual(["suppliers"]);
  });

  it("keeps the spray records in reach under Plants while Plant passports is off", () => {
    expect(hubOf("treatments").hub).toBe("passports");
    expect(pageItem("treatments")?.parent).toBe("register");
    expect(listedPages(hubOf("plants"), true).map((item) => item.page)).toEqual(
      ["plants", "mothers"],
    );

    off.add("Passports");
    expect(isManageSectionOn("treatments")).toBe(true);
    expect(hubOf("treatments").hub).toBe("plants");
    expect(pageItem("treatments")?.parent).toBeUndefined();
    expect(listedPages(hubOf("plants"), true).map((item) => item.page)).toEqual(
      ["plants", "mothers", "treatments"],
    );
    expect(
      listedPages(hubOf("plants"), false).map((item) => item.page),
    ).toEqual(["plants"]);
  });

  it("lists no page that's reached from elsewhere", () => {
    const listed = hubs.flatMap((hub) =>
      listedPages(hub, true).map((item) => item.page),
    );
    expect(listed).not.toContain("costs");
    expect(listed).toContain("jobs");
    expect(listed).not.toContain("trace");
    expect(listed).not.toContain("production");
    expect(hubOf("costs").hub).toBe("money");
    expect(hubOf("jobs").hub).toBe("jobs");
    expect(hubOf("seed-stock").hub).toBe("seed-stock");
    expect(hubOf("where-we-stand").hub).toBe("passports");
    expect(hubOf("register").hub).toBe("passports");
    expect(hubOf("consignments").hub).toBe("passports");
  });
});
