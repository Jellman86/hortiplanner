<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import type { Snippet } from "svelte";
  import { i18n } from "../lib/i18n";
  import { reveal } from "../lib/reveal";

  // Shared finishing bar for long forms and wizards, taken from Plant health check:
  // primary button left, optional Back/secondary in the middle, Cancel right, with one line of status.
  // Stays in view above the phone's bottom bar, and yields to the virtual keyboard on short viewports.
  let {
    primaryLabel = "",
    primaryType = "button",
    primaryDisabled = false,
    saving = false,
    onPrimary,
    secondaryLabel = "",
    secondaryDisabled = false,
    onSecondary,
    backLabel = "",
    backDisabled = false,
    onBack,
    cancelLabel = "",
    cancelDisabled = false,
    onCancel,
    status = "",
    saved = "",
    problem = "",
    sticky = true,
    quiet = false,
    narrow = false,
    summary,
    confirming,
    extra,
  }: {
    primaryLabel?: string;
    primaryType?: "button" | "submit";
    primaryDisabled?: boolean;
    /** What the main button started is under way, so it says so rather than only going grey. */
    saving?: boolean;
    onPrimary?: () => void;
    secondaryLabel?: string;
    secondaryDisabled?: boolean;
    onSecondary?: () => void;
    backLabel?: string;
    backDisabled?: boolean;
    onBack?: () => void;
    cancelLabel?: string;
    cancelDisabled?: boolean;
    onCancel?: () => void;
    status?: string;
    /** What was just saved, for a form that stays open. Brought into view, and shown instead of the status. */
    saved?: string;
    problem?: string;
    sticky?: boolean;
    quiet?: boolean;
    narrow?: boolean;
    /** What the main button is about to do, such as who an invoice is for and its total. */
    summary?: Snippet;
    confirming?: Snippet;
    extra?: Snippet;
  } = $props();
  let footerEl = $state<HTMLDivElement | null>(null);
  let floating = $state(false);

  const compactEmpty = $derived(
    !confirming &&
      !primaryLabel &&
      !secondaryLabel &&
      !backLabel &&
      !extra &&
      Boolean(cancelLabel),
  );

  /** What follows the bar on the page. A Back button hidden on a desk, or anything lifted out of the flow, doesn't count. */
  function nextInFlow(from: Element) {
    let next = from.nextElementSibling;
    while (next) {
      if (next.getClientRects().length > 0) {
        const { position } = getComputedStyle(next);
        if (position !== "absolute" && position !== "fixed") return next;
      }
      next = next.nextElementSibling;
    }
    return null;
  }

  function syncFloating() {
    if (!footerEl || !sticky || quiet) {
      floating = false;
      return;
    }
    const style = getComputedStyle(footerEl);
    if (style.position !== "sticky") {
      floating = false;
      return;
    }
    const rect = footerEl.getBoundingClientRect();
    const bottomOffset = parseFloat(style.bottom) || 0;
    const parent = footerEl.parentElement;
    if (!parent) {
      floating = false;
      return;
    }
    // Held at the bottom of the window, or at the top of its form while the form is only just coming into view.
    const pStyle = getComputedStyle(parent);
    const parentRect = parent.getBoundingClientRect();
    const atStickyLine =
      Math.abs(window.innerHeight - bottomOffset - rect.bottom) <= 2;
    const atFormTop =
      Math.abs(
        parentRect.top +
          (parseFloat(pStyle.borderTopWidth) || 0) +
          (parseFloat(pStyle.paddingTop) || 0) -
          rect.top,
      ) <= 2;
    if (!atStickyLine && !atFormTop) {
      floating = false;
      return;
    }
    const next = nextInFlow(footerEl);
    if (next) {
      const gap = parseFloat(pStyle.rowGap) || 0;
      floating = next.getBoundingClientRect().top - rect.bottom > gap + 2;
      return;
    }
    const pBottom =
      parentRect.bottom -
      (parseFloat(pStyle.paddingBottom) || 0) -
      (parseFloat(pStyle.borderBottomWidth) || 0);
    floating = pBottom - rect.bottom > 2;
  }

  // The page leaves a set space for the bar, but long words make the bar taller, and Safari only scrolls
  // the line being typed into view. So a field that would sit partly behind the bar is brought clear of it.
  function keepClear(field: Element) {
    if (
      !footerEl ||
      footerEl.contains(field) ||
      !footerEl.parentElement?.contains(field) ||
      footerEl.closest("dialog") ||
      !field.matches(":focus-visible")
    ) {
      return;
    }
    const bar = footerEl.getBoundingClientRect();
    const box = field.getBoundingClientRect();
    if (box.bottom <= bar.top || box.top >= bar.bottom) return;
    // The top bar covers about 5rem, so a field too tall to fit still shows where it starts.
    const move = Math.min(box.bottom + 12 - bar.top, box.top - 80);
    if (move > 0) window.scrollBy(0, move);
  }

  $effect(() => {
    void sticky;
    void quiet;
    void problem;
    void saved;
    void status;
    if (!footerEl || !sticky || quiet) {
      floating = false;
      return;
    }
    syncFloating();
    const frame = requestAnimationFrame(syncFloating);
    let keepClearUntil = 0;
    const onScroll = () => {
      syncFloating();
      // Safari scrolls by itself a moment after a field is chosen, which can put it behind the bar again. A slow
      // phone takes longer over it, so this waits two seconds, or until somebody moves the page themselves.
      if (performance.now() < keepClearUntil && document.activeElement) {
        keepClear(document.activeElement);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    // A step slides into place, so where the bar sits is only known once it has stopped.
    document.addEventListener("animationend", onScroll);
    const movedByHand = () => (keepClearUntil = 0);
    window.addEventListener("pointerdown", movedByHand, { passive: true });
    window.addEventListener("wheel", movedByHand, { passive: true });
    const form = footerEl.parentElement;
    const onFocus = ({ target }: FocusEvent) => {
      keepClearUntil = performance.now() + 2_000;
      requestAnimationFrame(() => keepClear(target as Element));
    };
    form?.addEventListener("focusin", onFocus);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncFloating);
      ro.observe(footerEl);
      if (footerEl.parentElement) ro.observe(footerEl.parentElement);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("animationend", onScroll);
      window.removeEventListener("pointerdown", movedByHand);
      window.removeEventListener("wheel", movedByHand);
      form?.removeEventListener("focusin", onFocus);
      ro?.disconnect();
    };
  });
</script>

<div
  bind:this={footerEl}
  class="card form-footer no-print"
  class:sticky={sticky && !quiet}
  class:floating={sticky && !quiet && floating}
  class:quiet
  class:narrow
  class:compact-empty={compactEmpty}
  data-sticky={sticky && !quiet ? "true" : undefined}
>
  {#if confirming}
    {@render confirming()}
  {:else}
    {#if summary}
      <div class="form-footer-status form-footer-summary">
        {@render summary()}
      </div>
    {/if}
    {#if problem}
      <p class="problem form-footer-status" role="alert" use:reveal={problem}>
        {problem}
      </p>
    {:else if saved}
      <p
        class="form-footer-status form-footer-saved"
        role="status"
        use:reveal={saved}
      >
        <CircleCheck size={18} aria-hidden="true" />
        <span>{saved}</span>
      </p>
    {:else if status}
      <p class="muted form-footer-status" role="status">{status}</p>
    {/if}

    <div class="row form-footer-actions">
      {#if primaryLabel}
        {#if primaryType === "submit"}
          <button
            type="submit"
            class="form-footer-primary"
            disabled={primaryDisabled || saving}
          >
            {saving ? i18n.m.common.saving : primaryLabel}
          </button>
        {:else}
          <button
            type="button"
            class="form-footer-primary"
            disabled={primaryDisabled || saving}
            onclick={onPrimary}
          >
            {saving ? i18n.m.common.saving : primaryLabel}
          </button>
        {/if}
      {/if}

      {#if secondaryLabel && onSecondary}
        <button
          type="button"
          class="secondary"
          disabled={secondaryDisabled}
          onclick={onSecondary}
        >
          {secondaryLabel}
        </button>
      {/if}

      {@render extra?.()}

      {#if backLabel && onBack}
        <button
          type="button"
          class="secondary"
          disabled={backDisabled}
          onclick={onBack}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {backLabel}
        </button>
      {/if}

      {#if cancelLabel && onCancel}
        <button
          type="button"
          class="secondary form-footer-cancel"
          disabled={cancelDisabled}
          onclick={onCancel}
        >
          {cancelLabel}
        </button>
      {/if}
    </div>
  {/if}
</div>

<style>
  /* The bar reaches past the form by its own edge, so its buttons line up with the fields above them whether it is
     resting or floating, and nothing moves sideways between the two. */
  .form-footer {
    --bar-inset: 0.85rem;
    gap: 0.5rem;
    margin-inline: calc(-1px - var(--bar-inset));
    padding: 0.7rem var(--bar-inset);
    border-color: transparent;
    background: var(--background);
    box-shadow: none;
    transition:
      border-color 0.14s ease,
      box-shadow 0.14s ease;
  }

  /* Always solid, in the colour of the page or card it rests on, so the form never shows through it. */
  :global(:is(.card, .form-card)) .form-footer {
    background: var(--surface);
  }

  .form-footer.sticky {
    position: sticky;
    bottom: calc(
      var(--bottom-nav-height) + 0.4rem + env(safe-area-inset-bottom)
    );
    z-index: 4;
  }

  .form-footer.sticky.floating {
    border-color: var(--line);
    background: var(--surface);
    box-shadow: var(--paper-edge);
  }

  /* On a phone the bar runs from one edge of the screen, or of its card, to the other, and never past it. */
  @media (max-width: 899.98px) {
    .form-footer {
      --bar-inset: calc(var(--page-inset, 1rem) - 1px);
    }

    :global(:is(.card, .form-card)) > .form-footer,
    :global(:is(.card, .form-card) > form) > .form-footer {
      --bar-inset: var(--card-pad);
    }

    .form-footer.sticky.floating {
      border-bottom-color: transparent;
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;
    }

    /* The bar carries on down to the phone bottom bar, so scrolled text never shows between the two. */
    .form-footer.sticky.floating::after {
      content: "";
      position: absolute;
      top: 100%;
      left: -1px;
      right: -1px;
      height: 1.5rem;
      background: var(--surface);
      pointer-events: none;
    }
  }

  .form-footer.narrow {
    max-width: var(--page-focused);
  }

  /* Before there's anything to finish, a phone has the message and Cancel on one line. */
  @media (max-width: 899.98px) {
    .form-footer.compact-empty {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 0.75rem;
      padding-block: 0.55rem;
    }

    .form-footer.compact-empty .form-footer-status {
      flex: 1 1 10rem;
      order: 0;
      text-align: left;
    }

    .form-footer.compact-empty .form-footer-actions {
      flex: 0 0 auto;
      order: 1;
    }

    .form-footer.compact-empty .form-footer-cancel {
      flex: 0 0 auto;
      min-height: 2.75rem;
      padding: 0.35rem 0.9rem;
    }
  }

  /* One that never floats has no edge of its own, so it takes no room for one. */
  .form-footer:not(.sticky) {
    margin-inline: 0;
    padding: 0;
    border: 0;
    background: none;
  }

  .form-footer-status {
    margin: 0;
    font-size: 0.92rem;
  }

  .form-footer-saved {
    display: flex;
    align-items: flex-start;
    gap: 0.4rem;
    color: var(--success);
    font-weight: 600;
  }

  .form-footer-saved > :global(svg) {
    flex: none;
    margin-top: 0.12em;
  }

  .form-footer-summary {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .form-footer-actions {
    align-items: center;
  }

  .form-footer-primary {
    flex: 2 1 auto;
  }

  .form-footer-actions :global(.secondary),
  .form-footer-actions :global(.danger) {
    flex: 1 1 auto;
  }

  /* On a phone the main button takes the room that's left, so it's always the largest thing to press. */
  @media (max-width: 639.98px) {
    .form-footer-actions:has(> .form-footer-primary) > :global(.secondary) {
      flex: 0 1 auto;
      padding-inline: 0.6rem;
    }
  }

  .form-footer.quiet .form-footer-actions :global(button) {
    flex: 0 1 auto;
  }

  /* When the window is short for the person's text size (on-screen keyboard or 200% text),
     let the bar rest in place so it never covers half the form or pushes Cancel off screen. */
  @media (max-height: 34rem) {
    .form-footer.sticky {
      position: static;
      border-color: transparent;
      background: transparent;
      box-shadow: none;
    }

    .form-footer.sticky::after {
      display: none;
    }
  }

  @media (min-width: 900px) {
    .form-footer {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem 1rem;
    }

    .form-footer.sticky {
      bottom: 0.9rem;
    }

    .form-footer-status {
      flex: 1 1 14rem;
      order: 2;
      text-align: right;
    }

    .form-footer-saved {
      justify-content: flex-end;
    }

    .form-footer-actions {
      flex: 0 1 auto;
      order: 1;
    }

    .form-footer-actions :global(button) {
      flex: 0 1 auto;
    }
  }
</style>
