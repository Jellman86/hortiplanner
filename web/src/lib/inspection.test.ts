import { describe, expect, it } from "vitest";
import {
  appendRecipient,
  checkStatusLabel,
  deliveryKindLabel,
  emailPreviewGroups,
  isEmailSettings,
  isInspectionReport,
  overallHeadline,
  parseEmailList,
  todoActionCount,
  urgentChecks,
  whereButtonLabel,
  type InspectionReadinessReport,
} from "./inspection";

const sampleReport: InspectionReadinessReport = {
  overallStatus: "ActionNeeded",
  readyCount: 5,
  attentionCount: 2,
  actionNeededCount: 1,
  generatedAt: "2026-12-06T10:00:00Z",
  nurseryName: "Croft View Nursery",
  registrationNumber: "123456",
  authorisationRenewsOn: "2027-04-01",
  passportsOn: true,
  checks: [
    {
      key: "operator-registration",
      title: "Operator registration",
      status: "Pass",
      priority: "Required",
      summary: "Registered as operator 123456.",
      count: 0,
      where: "nursery",
      items: [],
      basis: "Law",
    },
    {
      key: "botanical-names",
      title: "Botanical names on growing batches",
      status: "Fail",
      priority: "Required",
      summary: "2 active batches need a full botanical name.",
      count: 2,
      where: "plants",
      basis: "Law",
      items: [
        {
          label: "Lavender 'Hidcote'",
          detail: "Botanical name only gives one word.",
          code: "B000012",
        },
        {
          label: "Salvia 'Hot Lips'",
          detail: "Botanical name is missing.",
          code: "B000013",
        },
      ],
    },
    {
      key: "purchase-receipts",
      title: "Supplier purchase receipts",
      status: "Warn",
      priority: "Recommended",
      summary: "1 supplier purchase has no receipt attached.",
      count: 1,
      where: "purchases",
      basis: "GoodPractice",
      items: [
        {
          label: "Premier Seeds Direct Ltd",
          detail: "Purchased on 1 Nov 2026 with no receipt attached.",
          code: "INV-44",
        },
      ],
    },
  ],
};

describe("inspection readiness helpers", () => {
  it("parses and deduplicates email lists cleanly", () => {
    expect(
      parseEmailList(
        "steve@example.com, ALEX@EXAMPLE.COM; steve@example.com\nbad-address",
      ),
    ).toEqual({
      valid: ["steve@example.com", "ALEX@EXAMPLE.COM"],
      invalid: ["bad-address"],
    });
  });

  it("appends quick-pick recipient emails without duplicating existing ones", () => {
    expect(appendRecipient("", "steve@example.com")).toBe("steve@example.com");
    expect(appendRecipient("steve@example.com", "STEVE@example.com")).toBe(
      "steve@example.com",
    );
    expect(appendRecipient("steve@example.com", "alex@example.com")).toBe(
      "steve@example.com, alex@example.com",
    );
  });

  it("formats readiness headlines, status labels, destinations and delivery kinds", () => {
    expect(todoActionCount(sampleReport)).toBe(3);
    expect(overallHeadline(sampleReport)).toBe("3 things to look at");
    expect(
      overallHeadline({
        ...sampleReport,
        overallStatus: "Ready",
        actionNeededCount: 0,
        attentionCount: 0,
      }),
    ).toBe("Hortiplanner's checks are clear");

    expect(checkStatusLabel("Pass")).toBe("Clear");
    expect(checkStatusLabel("Warn")).toBe("Worth checking");
    expect(checkStatusLabel("Fail")).toBe("Action needed");
    expect(whereButtonLabel("nursery")).toBe("Nursery details");
    expect(whereButtonLabel("seed-stock")).toBe("Seed store");
    expect(whereButtonLabel("lifecycles")).toBe("Production");
    expect(whereButtonLabel("purchases")).toBe("Supplier invoices");
    expect(whereButtonLabel("register")).toBe("Examinations");
    expect(deliveryKindLabel("InspectionReadiness")).toBe(
      "Inspection checklist",
    );
    expect(deliveryKindLabel("AlertDigest")).toBe("Alert digest");
  });

  it("groups email preview checks based on optional tidy-up toggle", () => {
    const withOptional = emailPreviewGroups(sampleReport, true);
    expect(withOptional.requiredTodo).toHaveLength(1);
    expect(withOptional.optionalTodo).toHaveLength(1);
    expect(withOptional.alreadyGood).toHaveLength(1);

    const requiredOnly = emailPreviewGroups(sampleReport, false);
    expect(requiredOnly.requiredTodo).toHaveLength(1);
    expect(requiredOnly.optionalTodo).toHaveLength(0);
    expect(requiredOnly.alreadyGood).toHaveLength(1);
  });

  it("guards against non-report fallback arrays in tests", () => {
    expect(isInspectionReport([])).toBe(false);
    expect(isInspectionReport(sampleReport)).toBe(true);
    expect(isEmailSettings([])).toBe(false);
    expect(
      isEmailSettings({
        configured: false,
        recentDeliveries: [],
      }),
    ).toBe(true);
  });
});

describe("checks that stay in view", () => {
  const withHealth = (status: string) => ({
    ...sampleReport,
    checks: [
      ...sampleReport.checks,
      {
        key: "health-examinations",
        title: "Crop health checks",
        status,
        priority: "Required",
        summary: "2 trays are currently on a plant health hold.",
        count: 2,
        where: "register",
        items: [],
        basis: "GoodPractice",
      },
    ],
  });

  it("keeps holds and overdue checks, and leaves the rest to the checklist", () => {
    const keys = (status: string) =>
      urgentChecks(withHealth(status)).map((check) => check.key);
    expect(keys("Fail")).toEqual(["health-examinations"]);
    expect(keys("Warn")).toEqual(["health-examinations"]);
    expect(keys("Pass")).toEqual([]);
    expect(urgentChecks(sampleReport)).toEqual([]);
  });
});
