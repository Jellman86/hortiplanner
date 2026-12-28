import { describe, expect, it } from "vitest";
import { ALL_LOCALE_CODES, i18n } from "./i18n";
import { chooseWorkDay, withRecordedDay, workDayFor } from "./workDays";

describe("workDays", () => {
  const now = new Date(2026, 11, 25, 10, 30, 0); // 2026-12-25 local time

  it("is remembered for a tray for half an hour, then goes back to today, without affecting other trays", () => {
    const start = new Date("2026-11-12T10:00:00");
    chooseWorkDay("C000001", "2026-11-09", start);
    expect(workDayFor("C000001", new Date("2026-11-12T10:20:00"))).toBe(
      "2026-11-09",
    );
    expect(workDayFor("C000002", start)).toBe("2026-11-12");
    expect(workDayFor("C000001", new Date("2026-11-12T10:31:00"))).toBe(
      "2026-11-12",
    );
  });

  it("forgets the day when today is chosen again", () => {
    const start = new Date("2026-11-12T10:00:00");
    chooseWorkDay("C000003", "2026-11-10", start);
    chooseWorkDay("C000003", "2026-11-12", start);
    expect(workDayFor("C000003", start)).toBe("2026-11-12");
  });

  it("leaves confirmations unchanged when recording for today (UD-03)", () => {
    expect(
      withRecordedDay(
        "Lost 1 Lavender 'Hidcote' (Damping off).",
        "2026-12-25",
        now,
      ),
    ).toBe("Lost 1 Lavender 'Hidcote' (Damping off).");
  });

  it("adds yesterday to confirmations for an earlier day (UD-03)", () => {
    expect(
      withRecordedDay(
        "Lost 1 Lavender 'Hidcote' (Damping off).",
        "2026-12-24",
        now,
      ),
    ).toBe("Lost 1 Lavender 'Hidcote' (Damping off), dated yesterday.");

    expect(
      withRecordedDay(
        "Moved C000001 to Greenhouse 1, Bench A",
        "2026-12-24",
        now,
      ),
    ).toBe("Moved C000001 to Greenhouse 1, Bench A, dated yesterday.");
  });

  it("adds a calendar date for days before yesterday and preserves trailing notes (UD-03)", () => {
    expect(
      withRecordedDay(
        "Lost 1 Lavandula sp. (Damping off). The tray was counted after then, so its number stays as counted.",
        "2026-12-20",
        now,
      ),
    ).toBe(
      "Lost 1 Lavandula sp. (Damping off), dated Sun 20 Dec. The tray was counted after then, so its number stays as counted.",
    );

    expect(
      withRecordedDay(
        "Potted on 10 Lavender 'Hidcote'. New label: C000015.",
        "2026-12-24",
        now,
      ),
    ).toBe(
      "Potted on 10 Lavender 'Hidcote', dated yesterday. New label: C000015.",
    );
  });

  it("puts the day with the work, not with the new label, in every language", async () => {
    try {
      for (const code of ALL_LOCALE_CODES) {
        await i18n._useForTest(code);
        const m = i18n.m.work.transfer;
        const dated = i18n.t(i18n.m.work.workDays.datedSuffix, { day: "" });
        for (const message of [
          m.donePotOnSingleStored,
          m.donePotOnMultiQueued,
          m.donePotOnSingleQueued,
        ]) {
          const said = i18n.t(message, {
            count: "10",
            plant: "Lavandula",
            sizes: "2",
            remaining: "",
            label: "C000015",
            countedNote: "",
          });
          const withDay = withRecordedDay(said, "2026-12-24", now);
          const stop = said.search(/[.。]/u);
          expect(withDay.indexOf(dated.trimEnd()), `${code}: ${withDay}`).toBe(
            stop,
          );
        }
      }

      await i18n._useForTest("ja");
      expect(withRecordedDay("移動しました。", "2026-12-24", now)).toBe(
        "移動しました、日付：昨日。",
      );
    } finally {
      await i18n._useForTest("en");
    }
  });
});
