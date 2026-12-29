import { describe, expect, it } from "vitest";
import type { Feature } from "./features.svelte";
import { groupNewItems, newItems } from "./newItems";

const allOn = () => true;
const without =
  (...off: Feature[]) =>
  (feature: Feature) =>
    !off.includes(feature);
const ids = (items: { id: string }[]) => items.map((item) => item.id);

const owner = { isOwner: true, atBench: false };
const staff = { isOwner: false, atBench: false };
const growing = ["batch", "health-check", "treatment", "move-trays"];

describe("what + New offers", () => {
  it("offers an owner with everything on all fifteen, in order", () => {
    expect(ids(newItems(owner, allOn))).toEqual([
      ...growing,
      "supplier-invoice",
      "sale",
      "consignment",
      "takings",
      "plant",
      "place",
      "supplier",
      "customer",
      "seed-packet",
      "pot-size",
      "job",
    ]);
  });

  it("offers staff only the growing items", () => {
    expect(ids(newItems(staff, allOn))).toEqual(growing);
  });

  it("offers a bench station only the growing items, even signed in as the owner", () => {
    expect(ids(newItems({ isOwner: true, atBench: true }, allOn))).toEqual(
      growing,
    );
  });

  it("hides the health check and consignments while Plant passports is off", () => {
    const shown = ids(newItems(owner, without("Passports")));
    expect(shown).not.toContain("health-check");
    expect(shown).not.toContain("consignment");
    expect(shown).toContain("customer");
  });

  it("hides the supplier invoice, sale and job when their parts are off", () => {
    const shown = ids(
      newItems(owner, without("Purchases", "Invoices", "Jobs")),
    );
    expect(shown).not.toContain("supplier-invoice");
    expect(shown).not.toContain("sale");
    expect(shown).not.toContain("job");
  });

  it("keeps Customer while either trade invoices or plant passports is on", () => {
    expect(ids(newItems(owner, without("Invoices")))).toContain("customer");
    expect(
      ids(newItems(owner, without("Invoices", "Passports"))),
    ).not.toContain("customer");
  });

  it("gives every item a label, and the growing and office items a sentence", () => {
    for (const item of newItems(owner, allOn)) {
      expect(item.label.length).toBeGreaterThan(0);
      if (item.group !== "Lists") expect(item.hint).toMatch(/^[A-Z].*\.$/);
    }
  });
});

describe("groupNewItems", () => {
  it("groups under Growing, Office and Lists, leaving out empty groups", () => {
    expect(
      groupNewItems(newItems(owner, allOn)).map((group) => group.group),
    ).toEqual(["Growing", "Office", "Lists"]);
    expect(
      groupNewItems(newItems(staff, allOn)).map((group) => group.group),
    ).toEqual(["Growing"]);
  });
});
