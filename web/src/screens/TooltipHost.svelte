<script lang="ts">
  import { onMount } from "svelte";
  import {
    computeTooltipPosition,
    dismissIfOutside,
    handleTooltipScroll,
    hideTooltip,
    notePress,
    tooltipState,
  } from "../lib/tooltip.svelte";

  const TOPBAR_SAFE_MARGIN = 64;
  const BOTTOM_NAV_SAFE_MARGIN = 76;
  const WIDE_BREAKPOINT = 900;

  let hostEl = $state<HTMLElement | null>(null);
  let measured = $state({ width: 280, height: 72 });
  let viewportTick = $state(0);
  let promotedTrigger: HTMLElement | null = null;

  function readViewportMetrics() {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return {
        viewportWidth: 1280,
        viewportHeight: 900,
        viewportOffsetTop: 0,
        viewportOffsetLeft: 0,
        safeTop: 0,
        safeBottom: 0,
      };
    }

    const vv = window.visualViewport;
    const viewportWidth =
      vv?.width || document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight =
      vv?.height || document.documentElement.clientHeight || window.innerHeight;
    const viewportOffsetTop = vv?.offsetTop ?? 0;
    const viewportOffsetLeft = vv?.offsetLeft ?? 0;

    // A tooltip inside a top-layer modal dialog sits above fixed page chrome,
    // so only the visual viewport bounds apply there.
    if (tooltipState.trigger?.closest("dialog[open]")) {
      return {
        viewportWidth,
        viewportHeight,
        viewportOffsetTop,
        viewportOffsetLeft,
        safeTop: 0,
        safeBottom: 0,
      };
    }

    const topbar = document.querySelector<HTMLElement>(".topbar");
    let safeTop = 0;
    if (topbar && getComputedStyle(topbar).display !== "none") {
      const topbarRect = topbar.getBoundingClientRect();
      safeTop = Math.max(TOPBAR_SAFE_MARGIN, Math.ceil(topbarRect.bottom) + 8);
    }

    const bottomNav = document.querySelector<HTMLElement>(".bottom-nav");
    let safeBottom = 0;
    if (
      viewportWidth < WIDE_BREAKPOINT &&
      bottomNav &&
      getComputedStyle(bottomNav).display !== "none"
    ) {
      const navRect = bottomNav.getBoundingClientRect();
      safeBottom = Math.max(
        BOTTOM_NAV_SAFE_MARGIN,
        Math.ceil(navRect.height) + 8,
      );
    }

    return {
      viewportWidth,
      viewportHeight,
      viewportOffsetTop,
      viewportOffsetLeft,
      safeTop,
      safeBottom,
    };
  }

  const shown = $derived(
    tooltipState.open && !!tooltipState.rect && !!tooltipState.text,
  );

  const position = $derived.by(() => {
    void viewportTick;
    if (!tooltipState.open || !tooltipState.rect) {
      return { top: -9999, left: -9999, placement: "top" as const };
    }
    const metrics = readViewportMetrics();
    return computeTooltipPosition({
      anchor: tooltipState.rect,
      tooltipWidth: measured.width,
      tooltipHeight: measured.height,
      side: tooltipState.side,
      ...metrics,
    });
  });

  $effect(() => {
    const el = hostEl;
    const open =
      tooltipState.open && !!tooltipState.rect && !!tooltipState.text;
    const trigger = tooltipState.trigger;
    void tooltipState.rect;
    void tooltipState.text;
    void tooltipState.name;

    if (!el || !open) {
      promotedTrigger = null;
      return;
    }

    // Promote into the browser top layer so tooltips render above native <dialog>.showModal() modals.
    if (typeof el.showPopover === "function") {
      try {
        const isOpen = el.matches(":popover-open");
        if (!isOpen) {
          el.showPopover();
        } else if (
          promotedTrigger !== trigger &&
          trigger?.closest("dialog[open]")
        ) {
          el.hidePopover();
          el.showPopover();
        }
      } catch {
        // Fall back to fixed positioning if top-layer promotion is unavailable.
      }
    }
    promotedTrigger = trigger;

    const box = el.getBoundingClientRect();
    if (
      box.width > 0 &&
      box.height > 0 &&
      (Math.abs(box.width - measured.width) > 0.5 ||
        Math.abs(box.height - measured.height) > 0.5)
    ) {
      measured = { width: box.width, height: box.height };
    }
  });

  $effect(() => {
    const el = hostEl;
    if (!el) return;
    return () => {
      promotedTrigger = null;
      if (typeof el.hidePopover === "function") {
        try {
          if (el.matches(":popover-open")) {
            el.hidePopover();
          }
        } catch {
          // Element may already be detached or closed.
        }
      }
    };
  });

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      notePress("key");
      if (event.key === "Escape" && tooltipState.open) {
        event.preventDefault();
        hideTooltip();
      }
    };
    const onScroll = (event: Event) => {
      // Reading on down a long tip isn't leaving it.
      if (
        hostEl &&
        event.target instanceof Node &&
        hostEl.contains(event.target)
      )
        return;
      handleTooltipScroll(event);
    };
    const onResize = () => {
      if (tooltipState.open) {
        hideTooltip();
      }
    };
    const onVisualViewportChange = () => {
      if (!tooltipState.open) return;
      if (tooltipState.trigger?.isConnected) {
        const rect = tooltipState.trigger.getBoundingClientRect();
        tooltipState.rect = {
          top: rect.top,
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        };
      }
      viewportTick += 1;
    };
    const onPointerDown = (event: PointerEvent) => {
      notePress("pointer");
      dismissIfOutside(event.target, hostEl);
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointerdown", onPointerDown, true);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", onVisualViewportChange);
    vv?.addEventListener("scroll", onVisualViewportChange);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onPointerDown, true);
      vv?.removeEventListener("resize", onVisualViewportChange);
      vv?.removeEventListener("scroll", onVisualViewportChange);
    };
  });
</script>

{#snippet tip()}
  <div
    bind:this={hostEl}
    id={tooltipState.id}
    class="hp-tooltip"
    class:is-interactive={tooltipState.source === "tap"}
    role="tooltip"
    popover="manual"
    data-placement={position.placement}
    style:top="{position.top}px"
    style:left="{position.left}px"
  >
    {#if tooltipState.name}
      <!-- A screen reader has already said the button's name. -->
      <strong class="hp-tooltip-name" aria-hidden="true">
        {tooltipState.name}
      </strong>
    {/if}
    {tooltipState.text}
  </div>
{/snippet}

<!-- A tip opened by tapping its ? is read out when it appears, as the person's place on the page doesn't move to it. -->
<div aria-live="polite">
  {#if shown && tooltipState.source === "tap"}{@render tip()}{/if}
</div>
{#if shown && tooltipState.source !== "tap"}{@render tip()}{/if}

<style>
  .hp-tooltip {
    position: fixed;
    inset: auto;
    z-index: 100;
    margin: 0;
    box-sizing: border-box;
    width: max-content;
    height: auto;
    max-width: min(19rem, calc(100vw - 24px));
    max-height: calc(100dvh - 24px);
    padding: 0.55rem 0.78rem;
    border: 1px solid color-mix(in srgb, var(--border) 78%, var(--line));
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-lift);
    font-family: inherit;
    font-size: 0.86rem;
    font-weight: 450;
    line-height: 1.45;
    text-align: left;
    white-space: normal;
    overflow: hidden auto;
    overflow-wrap: break-word;
    overscroll-behavior: contain;
    pointer-events: none;
  }

  .hp-tooltip.is-interactive {
    pointer-events: auto;
  }

  .hp-tooltip-name {
    display: block;
  }

  @media print {
    .hp-tooltip {
      display: none !important;
    }
  }
</style>
