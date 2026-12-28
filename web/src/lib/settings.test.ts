import { describe, expect, it } from "vitest";
import {
  canOpen,
  movedToSettings,
  settingsGroups,
  settingsLabel,
} from "./settings";

describe("settings", () => {
  it("gives staff their own account, privacy and About only", () => {
    const pages = settingsGroups(false).flatMap((group) =>
      group.items.map((item) => item.page),
    );

    expect(pages).toEqual(["account", "privacy", "about"]);
    expect(canOpen("staff", false)).toBe(false);
  });

  it("gives the owner everything, each page once", () => {
    const pages = settingsGroups(true).flatMap((group) =>
      group.items.map((item) => item.page),
    );

    expect(new Set(pages).size).toBe(pages.length);
    expect(pages).toContain("signingIn");
    expect(pages).toContain("apiAccess");
    expect(pages).toContain("email");
    expect(canOpen("data", true)).toBe(true);
    expect(canOpen("apiAccess", true)).toBe(true);
    expect(canOpen("apiAccess", false)).toBe(false);
    expect(canOpen("email", true)).toBe(true);
    expect(canOpen("email", false)).toBe(false);
  });

  it("keeps the list to four groups, with printing in the order it's set up", () => {
    const groups = settingsGroups(true);
    expect(groups.map((group) => group.heading)).toEqual([
      "You",
      "The nursery",
      "Printing",
      "People",
    ]);
    expect(groups[2].items.map((item) => item.label)).toEqual([
      "Printers",
      "Label rolls",
      "Labels",
    ]);
    expect(groups[1].items.map((item) => item.page)).toContain("data");
    expect(settingsLabel("labelRolls")).toBe("Label rolls");
    expect(canOpen("labelRolls", false)).toBe(false);
  });

  it("finds the screens that used to be under Manage", () => {
    expect(movedToSettings("signIn")).toBe("signingIn");
    expect(movedToSettings("staff")).toBe("staff");
    expect(movedToSettings("plants")).toBeNull();
    expect(movedToSettings(undefined)).toBeNull();
  });
});
