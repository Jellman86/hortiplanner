import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// A plant health check of a whole bench at once on a phone: every tray is recorded, one with a minor problem and one
// reported, and a tray that couldn't be saved is retried without being recorded twice.
test.use({ viewport: { width: 390, height: 844 } });

const site = "0193a6f0-0000-7000-8000-0000000000d0";
const bench = "0193a6f0-0000-7000-8000-0000000000d1";
const bay = "0193a6f0-0000-7000-8000-0000000000d2";
const trays = [
  "0193a6f0-0000-7000-8000-0000000000a1",
  "0193a6f0-0000-7000-8000-0000000000a2",
  "0193a6f0-0000-7000-8000-0000000000a3",
];

type Examination = {
  eventId: string;
  outcome: string;
  findings: string | null;
};

async function pretend(
  page: Page,
  sent: { tray: string; body: Examination }[],
  failFirst = true,
) {
  let failedOnce = !failFirst;

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const health = path.match(/^\/api\/containers\/([^/]+)\/plant-health$/);

    if (health && request.method() === "POST") {
      const tray = health[1];
      sent.push({ tray, body: request.postDataJSON() });
      // The third tray fails the first time, as on a poor signal at the far end of the tunnel.
      if (tray === trays[2] && !failedOnce) {
        failedOnce = true;
        await route.fulfill({ status: 500, body: "" });
        return;
      }
      await route.fulfill({ status: 201, json: { eventId: "x" } });
      return;
    }

    const place = (
      id: string,
      name: string,
      kind: string,
      parentId: string | null,
    ) => ({
      id,
      name,
      kind,
      parentId,
      archived: false,
      photoIds: [],
      askablePhotoIds: [],
      path: name,
      labelCode: `P00000${id.at(-1)}`,
      lastUsedAt: "2026-12-01T10:00:00Z",
    });
    const row = (
      containerId: string,
      labelCode: string,
      commonName: string,
      locationId: string,
      locationName: string,
    ) => ({
      containerId,
      labelCode,
      batchId: `${containerId.slice(0, -2)}b${containerId.at(-1)}`,
      traceabilityCode: `B-${labelCode}`,
      plantId: "0193a6f0-0000-7000-8000-0000000000c1",
      commonName,
      variety: null,
      botanicalName: null,
      quantity: 24,
      stage: "Germinated",
      stageSince: "2026-12-01",
      locationName,
      potSizeName: null,
      supplierName: null,
      hasPhoto: false,
      locationId,
      notCounted: false,
      purpose: "ForSale",
      containerKind: "Tray",
    });
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/assistant/status": { canAsk: false, setUp: false },
      "/api/settings/features": ["Passports"].map((feature) => ({
        feature,
        on: true,
      })),
      "/api/locations": [
        place(site, "Example Nursery", "Site", null),
        place(bench, "Bench 3", "Bench", site),
        place(bay, "Bay A", "Bay", bench),
      ],
      "/api/production": [
        row(trays[0], "C000101", "Basil", bench, "Bench 3"),
        row(trays[1], "C000102", "Lettuce", bench, "Bench 3"),
        row(trays[2], "C000103", "Chilli", bay, "Bay A"),
      ],
    };
    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });
}

test("a whole bench is checked at once, with problems noted on single trays", async ({
  page,
}) => {
  const sent: { tray: string; body: Examination }[] = [];
  await pretend(page, sent);

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name: "Places" }).click();
  await page.locator(".place-row strong", { hasText: "Bench 3" }).click();
  await expect(page.getByRole("heading", { name: "Bench 3" })).toBeVisible();

  await page.getByRole("button", { name: "Check plant health here" }).click();
  // The wizard opens at its second step, with this place already chosen.
  await expect(
    page.getByRole("heading", { name: "What did you find?" }),
  ).toBeVisible();
  await expect(
    page.getByText("You're checking 3 trays in Bench 3."),
  ).toBeVisible();
  // A tray in a place inside the bench is checked too, under that place's name.
  await expect(page.getByRole("heading", { name: "Bay A" })).toBeVisible();

  await page.getByRole("button", { name: "Change C000102" }).click();
  const lettuce = page.getByRole("group", {
    name: "What you found on C000102",
  });
  await lettuce.getByRole("button", { name: "Minor problem" }).click();
  await page.getByRole("button", { name: "Change C000103" }).click();
  const chilli = page.getByRole("group", {
    name: "What you found on C000103",
  });
  const suspected = chilli.getByRole("button", {
    name: "I suspect a serious pest or disease that must be reported",
  });
  const wordsThatDoNotFit = await suspected.evaluate((button) => {
    const label = button.firstChild!;
    const range = document.createRange();
    const bounds = button.getBoundingClientRect();
    return [...(label.textContent ?? "").matchAll(/\S+/g)]
      .filter(({ 0: word, index }) => {
        range.setStart(label, index);
        range.setEnd(label, index + word.length);
        const wordBounds = range.getBoundingClientRect();
        return (
          range.getClientRects().length > 1 ||
          wordBounds.left < bounds.left ||
          wordBounds.right > bounds.right
        );
      })
      .map(([word]) => word);
  });
  expect(wordsThatDoNotFit).toEqual([]);
  await suspected.click();
  await expect(page.getByText(/Report what you found to APHA/)).toBeVisible();
  await expectAccessible(page, "A bench plant health check");

  // A problem needs a note before going on.
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Please write down what you found on C000102 and C000103.",
  );
  expect(sent).toHaveLength(0);

  await page
    .getByLabel("What did you see on C000102?")
    .fill("Aphids on the new growth.");
  await page
    .getByLabel("What did you see on C000103?")
    .fill("Leaf scorch on several plants.");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByText(
      "3 trays checked: 1 with no concerns, 1 minor problem (aphids on the new growth on C000102) and 1 suspected serious pest or disease that must be reported (leaf scorch on several plants on C000103).",
    ),
  ).toBeVisible();
  await expect(page.getByText(/Report what you found to APHA/)).toBeVisible();
  await expect(
    page.getByText(
      "Tick the box above to confirm you've looked at the plants before saving.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save the check for 3 trays" }),
  ).toBeDisabled();
  await page.getByLabel("I've looked at the plants in these places.").check();
  await expectAccessible(page, "A bench plant health check, before saving");
  await page
    .getByRole("button", { name: "Save the check for 3 trays" })
    .click();

  // The two that saved drop off the list; the one that didn't stays to try again.
  await expect(page.getByRole("alert")).toContainText(
    "The plant health check is saved for 2 trays. A minor problem was noted. 1 tray couldn’t be saved and is still listed",
  );
  await expect(page.getByText("C000101")).toHaveCount(0);
  await page.getByRole("button", { name: "Save the check for 1 tray" }).click();

  await expect(
    page.getByText(
      "The plant health check is saved for 3 trays. A minor problem was noted. 1 tray is now on a plant health hold, so report it to APHA on 0300 1000 313.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bench 3" })).toBeVisible();

  expect(
    sent.map(({ tray, body }) => [tray, body.outcome, body.findings]),
  ).toEqual([
    [trays[0], "Clear", null],
    [trays[1], "MinorProblem", "Aphids on the new growth."],
    [trays[2], "Suspected", "Leaf scorch on several plants."],
    [trays[2], "Suspected", "Leaf scorch on several plants."],
  ]);
  // The retry is the same examination, so the server can't record it twice.
  expect(sent[3].body.eventId).toBe(sent[2].body.eventId);

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("marking trays one by one keeps each where it was on the screen", async ({
  page,
}) => {
  await pretend(page, [], false);

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name: "Places" }).click();
  await page.locator(".place-row strong", { hasText: "Bench 3" }).click();
  await page.getByRole("button", { name: "Check plant health here" }).click();

  const shared = page.getByLabel("A note for every tray still without one");
  const markMinor = async (code: string) => {
    await page.getByRole("button", { name: `Change ${code}` }).click();
    const minor = page
      .getByRole("group", { name: `What you found on ${code}` })
      .getByRole("button", { name: "Minor problem" });
    await minor.scrollIntoViewIfNeeded();
    const before = (await minor.boundingBox())!.y;
    await minor.click();
    await expect(page.getByLabel(`What did you see on ${code}?`)).toBeVisible();
    return Math.abs((await minor.boundingBox())!.y - before);
  };

  // One tray has its own box for a note, so a second box further up isn't offered.
  expect(await markMinor("C000101")).toBeLessThan(2);
  await expect(shared).toHaveCount(0);

  // With two, one note can do for both. It opens above them without moving the tray being answered.
  expect(await markMinor("C000102")).toBeLessThan(2);
  await expect(shared).toHaveCount(1);

  // Writing a tray's own note doesn't take the shared one away, which would move the page while they type.
  await page
    .getByLabel("What did you see on C000102?")
    .fill("Aphids on the new growth.");
  await expect(shared).toHaveCount(1);
});

test("every tray can be marked at once, given one note, and the odd one changed back", async ({
  page,
}) => {
  const sent: { tray: string; body: Examination }[] = [];
  await pretend(page, sent, false);

  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("button", { name: "Places" }).click();
  await page.locator(".place-row strong", { hasText: "Bench 3" }).click();
  await page.getByRole("button", { name: "Check plant health here" }).click();

  await page
    .getByRole("group", {
      name: "Give every tray the same answer, then change any that differ.",
    })
    .getByRole("button", { name: "Minor problem" })
    .click();
  await page
    .getByLabel("A note for every tray still without one")
    .fill("Aphids seen across the bench.");
  await page.getByRole("button", { name: "Use this note on 3 trays" }).click();
  await expect(
    page.getByLabel("A note for every tray still without one"),
  ).toHaveCount(0);
  // Every tray shares the same answer and note, so each sits on one line showing its note.
  await expect(page.locator(".bench-health-compact")).toHaveCount(3);
  await expect(
    page.locator(".bench-health-compact", { hasText: "C000101" }),
  ).toContainText("Aphids seen across the bench.");

  // The chilli in the bay was fine after all.
  await page.getByRole("button", { name: "Change C000103" }).click();
  await page
    .getByRole("group", { name: "What you found on C000103" })
    .getByRole("button", { name: "No concerns" })
    .click();
  await expectAccessible(page, "A bench check with every tray marked at once");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByText(
      "Tick the box above to confirm you've looked at the plants before saving.",
    ),
  ).toBeVisible();
  await page.getByLabel("I've looked at the plants in these places.").check();
  await page
    .getByRole("button", { name: "Save the check for 3 trays" })
    .click();
  await expect(
    page.getByText(
      "The plant health check is saved for 3 trays. 2 minor problems were noted.",
    ),
  ).toBeVisible();

  expect(
    sent.map(({ tray, body }) => [tray, body.outcome, body.findings]),
  ).toEqual([
    [trays[0], "MinorProblem", "Aphids seen across the bench."],
    [trays[1], "MinorProblem", "Aphids seen across the bench."],
    [trays[2], "Clear", null],
  ]);
});
