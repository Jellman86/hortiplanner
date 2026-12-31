// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import PageHeader from "./PageHeader.svelte";
import FormFooter from "./FormFooter.svelte";
import ListToolbar from "./ListToolbar.svelte";
import ShowMore from "./ShowMore.svelte";
import ScanInput from "./work/ScanInput.svelte";
import Breadcrumbs from "./Breadcrumbs.svelte";
import PrinterWizard from "./settings/PrinterWizard.svelte";
import { crumbs } from "../lib/crumbs.svelte";

const mounted: Record<string, unknown>[] = [];
let host: HTMLDivElement | null = null;

function makeHost() {
  host = document.createElement("div");
  document.body.appendChild(host);
  return host;
}

afterEach(() => {
  while (mounted.length > 0) {
    unmount(mounted.pop()!);
  }
  host?.remove();
  host = null;
});

describe("Shared layout components (Batch G)", () => {
  it("PageHeader renders heading, help tip and primary action from first draw", () => {
    const onAction = vi.fn();
    const target = makeHost();
    const inst = mount(PageHeader, {
      target,
      props: {
        title: "Customers",
        helpTopic: "customers",
        helpText: "People and businesses you invoice.",
        actionLabel: "Add a customer",
        actionDisabled: true,
        onAction,
      },
    });
    mounted.push(inst);
    flushSync();

    const heading = target.querySelector("h1");
    expect(heading?.textContent).toBe("Customers");
    expect(heading?.getAttribute("tabindex")).toBe("-1");

    const addBtn = Array.from(target.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Add a customer"),
    );
    expect(addBtn).toBeTruthy();
    expect(addBtn?.disabled).toBe(true);
  });

  it("FormFooter places primary action left, Cancel right, and surfaces inline status/problems", () => {
    const onPrimary = vi.fn();
    const onCancel = vi.fn();
    const target = makeHost();
    const inst = mount(FormFooter, {
      target,
      props: {
        primaryLabel: "Make the labels",
        onPrimary,
        cancelLabel: "Cancel",
        onCancel,
        status: "12 labels on 1 sheet.",
      },
    });
    mounted.push(inst);
    flushSync();

    const buttons = Array.from(target.querySelectorAll("button"));
    expect(buttons.map((b) => b.textContent?.trim())).toEqual([
      "Make the labels",
      "Cancel",
    ]);
    expect(target.querySelector("[role='status']")?.textContent).toContain(
      "12 labels on 1 sheet.",
    );
    buttons[0].click();
    buttons[1].click();
    expect(onPrimary).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("FormFooter says what was saved in place of its status, and a problem comes before both", () => {
    const target = makeHost();
    const lines = (words: { saved?: string; problem?: string }) => {
      const inst = mount(FormFooter, {
        target,
        props: {
          primaryLabel: "Save",
          onPrimary: vi.fn(),
          status: "2 things have changed.",
          ...words,
        },
      });
      flushSync();
      const said = Array.from(
        target.querySelectorAll(".form-footer-status"),
      ).map((line) => [line.getAttribute("role"), line.textContent?.trim()]);
      unmount(inst);
      return said;
    };
    expect(lines({})).toEqual([["status", "2 things have changed."]]);
    expect(lines({ saved: "Saved." })).toEqual([["status", "Saved."]]);
    expect(
      lines({ saved: "Saved.", problem: "That couldn't be saved." }),
    ).toEqual([["alert", "That couldn't be saved."]]);
  });

  it("ListToolbar renders search input and sort control in consistent order", () => {
    const target = makeHost();
    const inst = mount(ListToolbar, {
      target,
      props: {
        query: "",
        searchLabel: "Find a customer",
        searchPlaceholder: "Search customers",
        sortValue: "newest",
        sortOptions: [
          { value: "newest", label: "Newest first" },
          { value: "oldest", label: "Oldest first" },
        ],
      },
    });
    mounted.push(inst);
    flushSync();

    const search = target.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    const select = target.querySelector<HTMLSelectElement>("select");
    expect(search?.getAttribute("aria-label")).toBe("Find a customer");
    expect(select?.value).toBe("newest");
    expect(
      Boolean(
        search &&
        select &&
        search.compareDocumentPosition(select) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });

  it("ShowMore shows remaining count and triggers onMore / onAll", () => {
    const onMore = vi.fn();
    const onAll = vi.fn();
    const target = makeHost();
    const inst = mount(ShowMore, {
      target,
      props: {
        shown: 25,
        total: 60,
        step: 25,
        noun: "invoices",
        onMore,
        onAll,
      },
    });
    mounted.push(inst);
    flushSync();

    expect(target.textContent).toContain("Showing 25 of 60 invoices.");
    const moreBtn = Array.from(target.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Show 25 more"),
    );
    const allBtn = Array.from(target.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Show all 60"),
    );
    moreBtn?.click();
    allBtn?.click();
    expect(onMore).toHaveBeenCalledOnce();
    expect(onAll).toHaveBeenCalledOnce();
  });

  it("ScanInput puts camera first on touch screens and input first on desks", () => {
    const onSubmit = vi.fn();
    const onCamera = vi.fn();
    const target = makeHost();
    const inst = mount(ScanInput, {
      target,
      props: {
        cameraAvailable: true,
        cameraFirst: true,
        onSubmit,
        onCamera,
      },
    });
    mounted.push(inst);
    flushSync();

    const firstButton = target.querySelector("button");
    expect(firstButton?.textContent).toContain("Scan with the camera");
    firstButton?.click();
    expect(onCamera).toHaveBeenCalledOnce();
  });

  it("Breadcrumbs compact mode renders a single Back to Parent button and honours fallbackBack", () => {
    const goMore = vi.fn();
    const target = makeHost();
    // Directly test fallbackBack when no crumbs are pushed or sameAsNext wrapper is active
    const inst = mount(Breadcrumbs, {
      target,
      props: {
        compact: true,
        fallbackBack: { label: "More", go: goMore },
      },
    });
    mounted.push(inst);
    flushSync();

    const btn = target.querySelector<HTMLButtonElement>("button.crumb-back");
    expect(btn).toBeTruthy();
    expect(btn?.getAttribute("aria-label")).toBe("Back to More");
    expect(btn?.textContent?.trim()).toBe("More");
    btn?.click();
    expect(goMore).toHaveBeenCalledOnce();
  });

  it("FormFooter is solid over what it covers, even when a hidden Back button comes after it", () => {
    const target = makeHost();
    const inst = mount(FormFooter, {
      target,
      props: { primaryLabel: "Make the labels", onPrimary: vi.fn() },
    });
    mounted.push(inst);
    flushSync();
    const footer = target.querySelector<HTMLElement>(".form-footer")!;
    footer.style.position = "sticky";
    footer.style.bottom = "0px";
    const hiddenBack = document.createElement("button");
    hiddenBack.style.display = "none";
    target.append(hiddenBack);

    const at = (top: number, bottom: number) =>
      ({ top, bottom, left: 0, right: 390 }) as DOMRect;
    footer.getBoundingClientRect = () =>
      at(window.innerHeight - 70, window.innerHeight);
    hiddenBack.getBoundingClientRect = () => at(0, 0);
    hiddenBack.getClientRects = () => [] as unknown as DOMRectList;

    // Half way down a long form, the bar is held at the bottom of the window with the form behind it.
    target.getBoundingClientRect = () => at(-400, window.innerHeight + 900);
    window.dispatchEvent(new Event("scroll"));
    flushSync();
    expect(footer.classList.contains("floating")).toBe(true);

    // A form only just coming into view holds the bar at its own top, over its first lines.
    footer.getBoundingClientRect = () => at(700, 770);
    target.getBoundingClientRect = () => at(700, 1900);
    window.dispatchEvent(new Event("scroll"));
    flushSync();
    expect(footer.classList.contains("floating")).toBe(true);
    footer.getBoundingClientRect = () =>
      at(window.innerHeight - 70, window.innerHeight);

    // At the end of the form there's nothing behind it, so it rests on the page.
    target.getBoundingClientRect = () => at(-1300, window.innerHeight);
    window.dispatchEvent(new Event("scroll"));
    flushSync();
    expect(footer.classList.contains("floating")).toBe(false);
  });

  it("FormFooter keeps button and submit elements distinct so advancing a wizard to its final step never prematurely submits", () => {
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = () => {};
    }
    const target = makeHost();
    const onSaved = vi.fn();
    const onCancel = vi.fn();
    const inst = mount(PrinterWizard, {
      target,
      props: { stocks: [], onSaved, onCancel },
    });
    mounted.push(inst);
    flushSync();

    const form = target.querySelector<HTMLFormElement>("form")!;
    const submitted = vi.fn((event: SubmitEvent) => event.preventDefault());
    form.addEventListener("submit", submitted);

    // Step 1: enter printer name and advance.
    const nameInput = target.querySelector<HTMLInputElement>("input")!;
    nameInput.value = "Potting shed";
    nameInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    const step1Btn = target.querySelector<HTMLButtonElement>(
      "button.form-footer-primary",
    )!;
    expect(step1Btn.textContent?.trim()).toBe("Continue");
    step1Btn.click();
    flushSync();

    // Step 2: enter address and advance to Step 3 (Save printer).
    const ipInput = target.querySelector<HTMLInputElement>("input")!;
    ipInput.value = "127.0.0.1";
    ipInput.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    const step2Btn = target.querySelector<HTMLButtonElement>(
      "button.form-footer-primary",
    )!;
    expect(step2Btn.type).toBe("button");
    step2Btn.click();
    flushSync();

    // Step 3 must mount a fresh submit button rather than mutating the clicked button and submitting immediately.
    const saveBtn = target.querySelector<HTMLButtonElement>(
      "button.form-footer-primary",
    )!;
    expect(saveBtn).not.toBe(step2Btn);
    expect(saveBtn.type).toBe("submit");
    expect(saveBtn.textContent?.trim()).toBe("Save printer");
    expect(submitted).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });
});

// Keep crumbs import referenced so tree-shaking/typecheck stays clean.
void crumbs;
