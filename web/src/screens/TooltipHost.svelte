<script lang="ts">
  import { onMount } from "svelte";
  import {
    computeTooltipPosition,
    dismissIfOutside,
    handleTooltipScroll,
    hideTooltip,
    tooltipState,
  } from "../lib/tooltip.svelte";

  let hostEl = $state<HTMLElement | null>(null);
  let measured = $state({ width: 280, height: 72 });

  const position = $derived.by(() => {
    if (!tooltipState.open || !tooltipState.rect) {
      return { top: -9999, left: -9999, placement: "top" as const };
    }
    const viewportWidth =
      typeof document === "undefined"
        ? 1280
        : document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight =
      typeof document === "undefined"
        ? 900
        : document.documentElement.clientHeight || window.innerHeight;
    return computeTooltipPosition({
      anchor: tooltipState.rect,
      tooltipWidth: measured.width,
      tooltipHeight: measured.height,
      viewportWidth,
      viewportHeight,
    });
  });

  $effect(() => {
    void tooltipState.rect;
    if (tooltipState.open && tooltipState.text && hostEl) {
      const box = hostEl.getBoundingClientRect();
      if (
        box.width > 0 &&
        box.height > 0 &&
        (Math.abs(box.width - measured.width) > 0.5 ||
          Math.abs(box.height - measured.height) > 0.5)
      ) {
        measured = { width: box.width, height: box.height };
      }
    }
  });

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && tooltipState.open) {
        hideTooltip();
      }
    };
    const onScroll = (event: Event) => {
      handleTooltipScroll(event);
    };
    const onResize = () => {
      if (tooltipState.open) {
        hideTooltip();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      dismissIfOutside(event.target, hostEl);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointerdown", onPointerDown, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  });
</script>

{#if tooltipState.open && tooltipState.rect && tooltipState.text}
  <div
    bind:this={hostEl}
    id={tooltipState.id}
    class="hp-tooltip"
    class:is-interactive={tooltipState.source === "tap"}
    role="tooltip"
    data-placement={position.placement}
    style:top="{position.top}px"
    style:left="{position.left}px"
  >
    {tooltipState.text}
  </div>
{/if}

<style>
  .hp-tooltip {
    position: fixed;
    z-index: 100;
    box-sizing: border-box;
    width: max-content;
    max-width: min(19rem, calc(100vw - 24px));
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
    overflow-wrap: break-word;
    pointer-events: none;
  }

  .hp-tooltip.is-interactive {
    pointer-events: auto;
  }

  @media print {
    .hp-tooltip {
      display: none !important;
    }
  }
</style>
