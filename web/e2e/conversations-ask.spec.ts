import type { Locator } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// How a conversation in the list looks with the pointer on it: whether it has taken a green button's hover fill,
// and how well its title and date stand out from what is behind them.
async function hovered(row: Locator) {
  await row.hover();
  return row.evaluate((element) => {
    for (const animation of element.getAnimations()) animation.finish();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const rgb = (colour: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    const luminance = (channels: number[]) => {
      const [r, g, b] = channels.map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = rgb(getComputedStyle(element).backgroundColor);
    const contrast = (selector: string) => {
      const text = luminance(
        rgb(getComputedStyle(element.querySelector(selector)!).color),
      );
      const behind = luminance(background);
      return (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05);
    };
    const probe = document.createElement("span");
    probe.style.color = "var(--primary-hover)";
    document.body.append(probe);
    const primaryHover = rgb(getComputedStyle(probe).color);
    probe.remove();
    return {
      greenFill: background.join() === primaryHover.join(),
      title: contrast("strong"),
      date: contrast(".muted"),
    };
  });
}

// Kept conversations against a pretend server: asked, carried on with only the new question sent, renamed, reopened
// from the list, and deleted one at a time or all at once.
test("conversations are kept, carried on, renamed, reopened and deleted on a phone", async ({
  page,
}) => {
  type Summary = {
    id: string;
    title: string;
    updatedAt: string;
    aboutKind: string | null;
    aboutLabel: string | null;
  };
  const first = "0193a6f0-0000-7000-8000-00000000c0a1";
  const older = "0193a6f0-0000-7000-8000-00000000c0a2";
  const asked: { messages: unknown[]; conversationId: string | null }[] = [];
  let kept: Summary[] = [
    {
      id: older,
      title: "Vine weevil in the heucheras",
      updatedAt: "2026-11-12T10:00:00Z",
      aboutKind: "plant",
      aboutLabel: "Heuchera 'Palace Purple'",
    },
  ];

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();

    if (path === "/api/assistant/ask") {
      const body = request.postDataJSON();
      asked.push(body);
      if (!body.conversationId) {
        kept = [
          {
            id: first,
            title: "What needs attention this week?",
            updatedAt: "2026-11-19T10:00:00Z",
            aboutKind: null,
            aboutLabel: null,
          },
          ...kept,
        ];
      }
      await route.fulfill({
        json: {
          answer: "Water the benches, and check the vents.",
          sources: [],
          cost: 0.001,
          spentThisMonth: 0.1,
          spentInAll: 0.1,
          conversationId: body.conversationId ?? first,
          title: "What needs attention this week?",
        },
      });
      return;
    }

    if (path === "/api/assistant/conversations") {
      if (method === "DELETE") {
        kept = [];
        await route.fulfill({ status: 204 });
      } else {
        await route.fulfill({ json: kept });
      }
      return;
    }

    const one = /^\/api\/assistant\/conversations\/([^/]+)(\/title)?$/.exec(
      path,
    );
    if (one) {
      const summary = kept.find((item) => item.id === one[1]);
      if (method === "PUT") {
        summary!.title = request.postDataJSON().title;
        await route.fulfill({ status: 204 });
      } else if (method === "DELETE") {
        kept = kept.filter((item) => item !== summary);
        await route.fulfill({ status: 204 });
      } else if (!summary) {
        await route.fulfill({ status: 404 });
      } else {
        await route.fulfill({
          json: {
            ...summary,
            messages: [
              {
                id: "m1",
                role: "user",
                text: "What's eating the heucheras?",
                photoCount: 1,
                sources: [],
                cost: null,
                at: summary.updatedAt,
              },
              {
                id: "m2",
                role: "assistant",
                text: "That looks like vine weevil grubs.",
                photoCount: 0,
                sources: [],
                cost: 0.002,
                at: summary.updatedAt,
              },
            ],
          },
        });
      }
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/assistant/status": {
        canAsk: true,
        setUp: true,
        readsImages: true,
        savesConversations: true,
        spent: { thisMonth: 0.1, inAll: 0.1 },
      },
    };
    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });

  await page.goto("/");
  await page
    .locator(".topbar")
    .getByRole("button", { name: "Ask Hortiplanner" })
    .click();

  // Told once that conversations are now kept.
  await expect(
    page.getByText("Hortiplanner now keeps your conversations"),
  ).toBeVisible();
  await expectAccessible(page, "Ask Hortiplanner, conversations are kept");
  await page.getByRole("button", { name: "I understand" }).click();
  await expect(
    page.getByText("Hortiplanner now keeps your conversations"),
  ).toHaveCount(0);

  // Asked, then carried on: only the new question goes, with the conversation it belongs to.
  await page
    .getByRole("button", { name: "What needs attention this week?" })
    .click();
  await expect(
    page.getByText("Water the benches, and check the vents."),
  ).toBeVisible();
  expect(asked[0].conversationId).toBeNull();
  await page.getByLabel("Your question").fill("And next week?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect.poll(() => asked.length).toBe(2);
  expect(asked[1].conversationId).toBe(first);
  expect(asked[1].messages).toHaveLength(1);

  // Renamed.
  await page.getByRole("button", { name: "Rename" }).click();
  await page.getByLabel("Name of this conversation").fill("Weekly jobs");
  await expectAccessible(page, "Ask Hortiplanner, renaming a conversation");
  await page.getByRole("button", { name: "Save the name" }).click();
  await expect(
    page.getByRole("heading", { name: "Weekly jobs" }),
  ).toBeVisible();

  // Reopened from the list, saying a photo was sent but not kept.
  await page.getByRole("button", { name: "Your conversations" }).click();
  const list = page.locator(
    "[aria-labelledby=your-conversations] .ask-conversation-list",
  );
  await expect(list).toContainText("Weekly jobs");
  await expect(list).toContainText("About Heuchera 'Palace Purple'");
  await expectAccessible(page, "Ask Hortiplanner, your conversations");

  // Still readable with the pointer on it, in light and dark, rather than dark words on a green fill.
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const name of [/Vine weevil/, /Weekly jobs/]) {
      const look = await hovered(list.getByRole("button", { name }));
      expect(look.greenFill, `${colorScheme}, ${name}`).toBe(false);
      expect(look.title, `${colorScheme}, ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(look.date, `${colorScheme}, ${name}`).toBeGreaterThanOrEqual(4.5);
    }
  }
  await page.emulateMedia({ colorScheme: null });
  await expect(
    list.getByRole("button", { name: /Weekly jobs/ }),
  ).toHaveAttribute("aria-current", "true");

  await list.getByRole("button", { name: /Vine weevil/ }).click();
  await expect(
    page.getByText("That looks like vine weevil grubs."),
  ).toBeVisible();
  await expect(
    page.getByText(
      "You sent a photo with this question. Hortiplanner doesn't keep photos.",
    ),
  ).toBeVisible();

  // Deleted, after asking.
  page.once("dialog", (dialog) => {
    expect(dialog.message()).toBe(
      "Delete this conversation? It can't be brought back.",
    );
    void dialog.accept();
  });
  await page.getByRole("button", { name: "Delete this conversation" }).click();
  await expect.poll(() => kept.length).toBe(1);

  // All deleted, ending on the empty list.
  await page.getByRole("button", { name: "Your conversations" }).click();
  page.once("dialog", (dialog) => void dialog.accept());
  await page
    .getByRole("button", { name: "Delete all your conversations" })
    .click();
  await expect(
    page
      .locator("[aria-labelledby=your-conversations]")
      .getByText("You haven't any conversations yet."),
  ).toBeVisible();
  await expectAccessible(page, "Ask Hortiplanner, no conversations yet");

  // What is sent and what is kept, readable on a phone.
  await page.getByRole("button", { name: "Back to asking" }).click();
  await page
    .getByRole("button", { name: "What is sent and what is kept" })
    .click();
  await expect(
    page
      .locator(".mobile-only")
      .getByText("Only you can open them: nobody else who uses Hortiplanner"),
  ).toBeVisible();
  await expectAccessible(
    page,
    "Ask Hortiplanner, what is sent and what is kept",
  );

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
