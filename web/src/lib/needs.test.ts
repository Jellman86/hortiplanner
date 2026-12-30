import { describe, expect, it } from "vitest";
import {
  alertMeta,
  announcement,
  badgeText,
  bellName,
  complianceCoveredAlertKeys,
  forRecordWork,
  isSetupNotice,
  isUrgent,
  levelClass,
  withRefused,
  type Alert,
} from "./needs";

const alert = (kind: string, title = kind): Alert => ({
  kind,
  title,
  why: "Because.",
  where: "production",
  count: 1,
  level: "Tidy",
});

describe("the bell", () => {
  it("says how many things there are in its name", () => {
    expect(bellName(0)).toBe("Needs a look, nothing just now");
    expect(bellName(1)).toBe("Needs a look, 1 thing");
    expect(bellName(12)).toBe("Needs a look, 12 things");
  });

  it("shows no number at nought, and 9+ above nine", () => {
    expect(badgeText(0)).toBe("");
    expect(badgeText(3)).toBe("3");
    expect(badgeText(9)).toBe("9");
    expect(badgeText(10)).toBe("9+");
  });
});

describe("work this device couldn't save", () => {
  it("comes first, as one item saying how many", () => {
    const list = withRefused([alert("JobsDue")], 2);
    expect(list.map((item) => item.kind)).toEqual(["Refused", "JobsDue"]);
    expect(list[0].title).toBe("2 things you recorded couldn't be saved");
    expect(list[0].level).toBe("Problem");
    expect(list[0].where).toBe("record");
  });

  it("isn't there when everything saved", () => {
    expect(withRefused([alert("JobsDue")], 0)).toHaveLength(1);
    expect(withRefused([], 1)[0].title).toBe(
      "1 thing you recorded couldn't be saved",
    );
  });
});

describe("Record work", () => {
  it("leaves out jobs due, which it lists to tick off", () => {
    expect(
      forRecordWork([alert("JobsDue"), alert("NotCountedLong")]).map(
        (item) => item.kind,
      ),
    ).toEqual(["NotCountedLong"]);
  });

  it("deduplicates passport duties already covered by the compliance bar while keeping other reminders", () => {
    const covered = complianceCoveredAlertKeys([
      { id: "hold-1", kind: "Hold" },
      { id: "reg-missing", kind: "Registration" },
      { id: "auth-overdue", kind: "Registration" },
      { id: "consignment-1", kind: "ConsignmentPassport" },
      { id: "received-seed-1", kind: "ReceivedPassport" },
      { id: "botanical-names", kind: "BotanicalNames" },
      { id: "xylella-growing", kind: "Xylella" },
      { id: "legal-provenance", kind: "Provenance" },
    ]);

    const remaining = forRecordWork(
      [
        { ...alert("PlantHealthHold"), level: "Problem" },
        { ...alert("OperatorRegistrationMissing"), level: "Problem" },
        { ...alert("OperatorRegistrationMissing"), level: "Soon" },
        { ...alert("Authorisation"), level: "Problem" },
        { ...alert("Authorisation"), level: "Soon" },
        { ...alert("ConsignmentPassportMissing"), level: "Problem" },
        { ...alert("SeedPassportMissing"), level: "Soon" },
        { ...alert("BotanicalNamesMissing"), level: "Soon" },
        { ...alert("XylellaChecksMissing"), level: "Soon" },
        { ...alert("BatchProvenanceGap"), level: "Tidy" },
        { ...alert("CropHealthCheckDue"), level: "Soon" },
        { ...alert("InvoicesOverdue"), level: "Soon" },
      ],
      covered,
    );

    expect(remaining.map((a) => `${a.kind}:${a.level}`)).toEqual([
      "OperatorRegistrationMissing:Soon",
      "Authorisation:Soon",
      "CropHealthCheckDue:Soon",
      "InvoicesOverdue:Soon",
    ]);
  });
});

describe("what is said when the list changes", () => {
  it("says nothing on first loading", () => {
    expect(announcement(null, [alert("JobsDue")])).toBeNull();
  });

  it("names a single new thing", () => {
    expect(
      announcement([], [alert("InvoicesOverdue", "1 invoice is overdue")]),
    ).toBe("Something new needs a look: 1 invoice is overdue.");
  });

  it("counts several new things", () => {
    expect(announcement([], [alert("A"), alert("B")])).toBe(
      "2 more things need a look.",
    );
  });

  it("says nothing when the list stays the same or shrinks", () => {
    expect(announcement([alert("A")], [alert("A")])).toBeNull();
    expect(announcement([alert("A"), alert("B")], [alert("A")])).toBeNull();
  });
});

describe("alert presentation helpers", () => {
  it("maps every level to its card class", () => {
    expect(levelClass({ ...alert("Refused"), level: "Problem" })).toBe(
      "level-problem",
    );
    expect(levelClass({ ...alert("JobsLate"), level: "Soon" })).toBe(
      "level-soon",
    );
    expect(levelClass({ ...alert("BatchesNoCost"), level: "Tidy" })).toBe(
      "level-tidy",
    );
  });

  it("maps all 21 alert kinds and unknown fallback with icons, kickers, urgency and action labels", () => {
    const cases: Array<[string, string, string, string, string, boolean]> = [
      [
        "Refused",
        "Problem",
        "record",
        "triangle-alert",
        "Review unsaved work",
        true,
      ],
      [
        "BackupsStopped",
        "Problem",
        "data",
        "database-backup",
        "Check backups",
        true,
      ],
      [
        "PlantHealthHold",
        "Problem",
        "register",
        "triangle-alert",
        "View held trays",
        true,
      ],
      [
        "OperatorRegistrationMissing",
        "Problem",
        "nursery",
        "stamp",
        "Update nursery details",
        true,
      ],
      [
        "OperatorRegistrationMissing",
        "Soon",
        "nursery",
        "calendar-clock",
        "Update nursery details",
        true,
      ],
      [
        "Authorisation",
        "Soon",
        "nursery",
        "calendar-clock",
        "Update renewal date",
        true,
      ],
      [
        "CropHealthCheckDue",
        "Soon",
        "register",
        "clipboard-check",
        "Check plant health",
        true,
      ],
      [
        "SeedPassportMissing",
        "Soon",
        "resolve",
        "scroll-text",
        "Record passports",
        true,
      ],
      [
        "BotanicalNamesMissing",
        "Soon",
        "resolve",
        "sprout",
        "Add botanical names",
        true,
      ],
      [
        "XylellaChecksMissing",
        "Soon",
        "resolve",
        "bug",
        "Check Xylella hosts",
        true,
      ],
      [
        "SeedSowBy",
        "Tidy",
        "seed-stock",
        "calendar-clock",
        "Check seed store",
        false,
      ],
      ["JobsLate", "Soon", "jobs", "calendar-clock", "View late jobs", true],
      [
        "JobsDue",
        "Tidy",
        "record",
        "clipboard-check",
        "Open Record work",
        false,
      ],
      [
        "BatchProvenanceGap",
        "Soon",
        "resolve",
        "link-2",
        "Say where they came from",
        true,
      ],
      [
        "BatchesNoCost",
        "Tidy",
        "costs",
        "pound-sterling",
        "Fill in costs",
        false,
      ],
      [
        "InvoicesOverdue",
        "Soon",
        "invoices",
        "receipt",
        "View overdue trade invoices",
        true,
      ],
      [
        "NotCountedLong",
        "Tidy",
        "production",
        "sprout",
        "Count seedlings",
        false,
      ],
      [
        "ReadyTooLong",
        "Tidy",
        "production",
        "package",
        "Review ready trays",
        false,
      ],
      [
        "SeedDetailsMissing",
        "Tidy",
        "resolve",
        "package",
        "Check seed packets",
        false,
      ],
      [
        "ClimateFrost",
        "Problem",
        "climate",
        "thermometer",
        "Open Climate",
        true,
      ],
      ["ClimateHot", "Soon", "climate", "thermometer", "Open Climate", true],
      ["ClimateStale", "Soon", "climate", "thermometer", "Open Climate", true],
    ];

    for (const [
      kind,
      level,
      where,
      expectedIcon,
      expectedAction,
      expectedUrgent,
    ] of cases) {
      const meta = alertMeta({ ...alert(kind), level, where });
      expect(meta.icon).toBe(expectedIcon);
      expect(meta.actionLabel).toBe(expectedAction);
      expect(meta.urgent).toBe(expectedUrgent);
      expect(meta.kicker.length).toBeGreaterThan(0);
    }

    const fallback = alertMeta({
      ...alert("SomethingNew"),
      level: "Tidy",
      where: "plants",
    });
    expect(fallback).toEqual({
      icon: "bell",
      kicker: "Other",
      actionLabel: "Go to Plants",
      urgent: false,
    });
  });
});

describe("what comes before the day's jobs", () => {
  const at = (kind: string, level: string): Alert => ({
    ...alert(kind),
    level,
  });

  it("puts holds, frost and an overdue renewal first", () => {
    expect(isUrgent(at("PlantHealthHold", "Problem"))).toBe(true);
    expect(isUrgent(at("ClimateHot", "Soon"))).toBe(true);
    expect(isUrgent(at("CropHealthCheckDue", "Soon"))).toBe(true);
    expect(isUrgent(at("Authorisation", "Problem"))).toBe(true);
  });

  it("leaves the owner's setting up until after them", () => {
    expect(isSetupNotice(at("OperatorRegistrationMissing", "Problem"))).toBe(
      true,
    );
    expect(isUrgent(at("OperatorRegistrationMissing", "Problem"))).toBe(false);
    expect(isUrgent(at("Authorisation", "Soon"))).toBe(false);
    expect(isUrgent(at("SeedSowBy", "Soon"))).toBe(false);
    expect(isSetupNotice(at("PlantHealthHold", "Problem"))).toBe(false);
  });
});
