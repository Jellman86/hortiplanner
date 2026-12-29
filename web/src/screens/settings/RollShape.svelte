<script lang="ts">
  import type { LabelStockDetails } from "../../lib/printing";

  // A small drawing of one label from a roll, with the end that stays blank shaded. Decoration only.
  let {
    stock,
  }: {
    stock: Pick<LabelStockDetails, "form" | "widthMm" | "heightMm"> & {
      unprintableLeftMm?: number | string;
      unprintableRightMm?: number | string;
    };
  } = $props();

  const width = $derived(Math.max(1, Number(stock.widthMm)));
  const left = $derived(Number(stock.unprintableLeftMm ?? 0));
  const right = $derived(Number(stock.unprintableRightMm ?? 0));
  const share = (mm: number) => `${Math.min(45, (mm / width) * 100)}%`;
  // Drawn to shape inside a box, so a slim tag looks slim and a bench card stands up.
  const scale = $derived(Math.min(4 / width, 2.5 / Number(stock.heightMm)));
</script>

<span class="roll-shape-box" aria-hidden="true">
  <span
    class="roll-shape"
    class:point-right={stock.form === "StickIn" && right >= left}
    class:point-left={stock.form === "StickIn" && left > right}
    style:width={`${width * scale}rem`}
    style:height={`${Number(stock.heightMm) * scale}rem`}
  >
    {#if left > 0}<span class="blank" style:width={share(left)}></span>{/if}
    <span class="printed"></span>
    {#if right > 0}<span class="blank" style:width={share(right)}></span>{/if}
  </span>
</span>

<style>
  .roll-shape-box {
    display: grid;
    flex: none;
    place-items: center;
    width: 4rem;
    height: 2.5rem;
  }

  .roll-shape {
    display: flex;
    overflow: hidden;
    border: 1.5px solid var(--text);
    border-radius: 4px;
    background: var(--paper);
  }

  .point-right {
    border-top-right-radius: 0.9rem 50%;
    border-bottom-right-radius: 0.9rem 50%;
  }

  .point-left {
    border-top-left-radius: 0.9rem 50%;
    border-bottom-left-radius: 0.9rem 50%;
  }

  .printed {
    flex: 1;
  }

  .blank {
    background: repeating-linear-gradient(
      -45deg,
      color-mix(in srgb, var(--warning) 30%, transparent),
      color-mix(in srgb, var(--warning) 30%, transparent) 3px,
      transparent 3px,
      transparent 6px
    );
  }
</style>
