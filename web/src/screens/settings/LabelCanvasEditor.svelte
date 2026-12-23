<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import EyeOff from "@lucide/svelte/icons/eye-off";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Lock from "@lucide/svelte/icons/lock";
  import Plus from "@lucide/svelte/icons/plus";
  import {
    fieldLabels,
    inferStockForm,
    labelDensityAdvice,
    moveField,
    reorderField,
    sizeLabel,
    type LabelFieldKey,
    type LabelKind,
    type LabelSize,
    type LabelStyle,
  } from "../../lib/labels";
  import { stockFormLabels, type LabelStockDetails } from "../../lib/printing";

  let {
    kind,
    labelTitle,
    style,
    size,
    margins,
    linkedStock = null,
    reorderableFields = [],
    fieldOrder = [],
    nurseryName = "",
    lockedNotice = "",
    picture = "",
    previewing = false,
    hasProblem = false,
    onReorder,
    onToggleField,
    onFlipTip,
  }: {
    kind: LabelKind;
    labelTitle: string;
    style: LabelStyle;
    size: LabelSize;
    margins: { left: number; right: number; top: number; bottom: number };
    linkedStock?: LabelStockDetails | null;
    reorderableFields?: readonly LabelFieldKey[];
    fieldOrder?: readonly LabelFieldKey[];
    nurseryName?: string;
    lockedNotice?: string;
    picture?: string;
    previewing?: boolean;
    hasProblem?: boolean;
    onReorder: (nextVisibleOrder: LabelFieldKey[]) => void;
    onToggleField: (key: LabelFieldKey, checked: boolean) => void;
    onFlipTip?: () => void;
  } = $props();

  let draggedKey = $state<LabelFieldKey | null>(null);
  let overKey = $state<LabelFieldKey | null>(null);
  let mode = $state<"interactive" | "typst">("interactive");

  const stockForm = $derived(
    inferStockForm(kind, size, margins, linkedStock?.form ?? null),
  );
  const isStickIn = $derived(stockForm === "StickIn");
  const isPotSticker = $derived(stockForm === "SelfAdhesive");
  const isLoopLock = $derived(stockForm === "LoopLock");
  const isCard = $derived(stockForm === "Card");

  const tipSide = $derived<"right" | "left" | null>(
    margins.right > 0 && margins.right >= margins.left
      ? "right"
      : margins.left > 0
        ? "left"
        : null,
  );
  const canDrag = $derived(reorderableFields.length > 0 && !lockedNotice);
  const visibleOrder = $derived(
    fieldOrder.filter((key) => reorderableFields.includes(key)),
  );
  const activeOrder = $derived(visibleOrder.filter((key) => fieldEnabled(key)));
  const hiddenKeys = $derived(visibleOrder.filter((key) => !fieldEnabled(key)));
  const hasSafeZone = $derived(
    margins.left > 0 ||
      margins.right > 0 ||
      margins.top > 0 ||
      margins.bottom > 0,
  );

  function fieldEnabled(key: LabelFieldKey): boolean {
    if (key === "plant") return true;
    if (key === "botanical") return style.showBotanical;
    if (key === "care") return style.showCare;
    if (key === "price") return style.showPrice;
    return style.showNurseryName;
  }

  const totalEnabledLines = $derived(
    activeOrder.length +
      (kind === "BenchCard"
        ? (style.showPrice ? 1 : 0) + (style.showNurseryName ? 1 : 0)
        : 0),
  );

  const density = $derived(
    labelDensityAdvice(size, margins, totalEnabledLines, style.layout),
  );

  function sampleCopy(key: LabelFieldKey): string {
    switch (key) {
      case "plant":
        return "Lavender 'Hidcote'";
      case "botanical":
        return "Lavandula angustifolia";
      case "care":
        return "Full sun · Low water · Hardy (H5)";
      case "price":
        return "£4.50";
      case "nursery":
        return nurseryName.trim() || "Croftview Nursery";
    }
  }

  const leftPct = $derived(
    size.width > 0 ? Math.min(46, (margins.left / size.width) * 100) : 0,
  );
  const rightPct = $derived(
    size.width > 0 ? Math.min(46, (margins.right / size.width) * 100) : 0,
  );
  const topPct = $derived(
    size.height > 0 ? Math.min(42, (margins.top / size.height) * 100) : 0,
  );
  const bottomPct = $derived(
    size.height > 0 ? Math.min(42, (margins.bottom / size.height) * 100) : 0,
  );

  // Scale canvas width proportionally to the physical stock so a 51 mm pot sticker looks compact,
  // a 98 mm stick-in tag looks wide and slim, and a 100 x 149 mm bench card stands portrait.
  const stageMaxWidth = $derived(
    isStickIn || isLoopLock
      ? "100%"
      : isCard
        ? "24rem"
        : size.width <= 60
          ? "26rem"
          : "32rem",
  );

  const pictureWidth = $derived(
    `min(100%, ${size.width * 3.2}mm, ${(24 * size.width) / Math.max(1, size.height)}rem)`,
  );
</script>

<div class="canvas-panel stack">
  <div class="canvas-toolbar">
    <div>
      <strong class="canvas-title">
        {linkedStock ? linkedStock.name : `${labelTitle} (${sizeLabel(size)})`}
      </strong>
      <p class="muted canvas-sub">
        {#if canDrag}
          Drag fields directly inside this {stockFormLabels[
            stockForm
          ].toLowerCase()}
          to reorder them, or hide fields to open up space.
        {:else if lockedNotice}
          Statutory APHA layout is fixed so Parts A to E stay clear and
          separate.
        {:else}
          Scaled preview of how this label sits on the physical stock roll.
        {/if}
      </p>
    </div>

    {#if canDrag}
      <div
        class="segmented two mode-switch"
        role="group"
        aria-label="Preview mode"
      >
        <button
          type="button"
          class:secondary={mode !== "interactive"}
          aria-pressed={mode === "interactive"}
          onclick={() => (mode = "interactive")}
        >
          Drag on stock
        </button>
        <button
          type="button"
          class:secondary={mode !== "typst"}
          aria-pressed={mode === "typst"}
          onclick={() => (mode = "typst")}
        >
          Exact print preview
        </button>
      </div>
    {/if}
  </div>

  {#if hasProblem}
    <p class="muted">
      Choose a valid size and safe margins to preview this label.
    </p>
  {:else if canDrag && mode === "interactive"}
    <div
      class="stock-stage"
      class:stage-liner={isPotSticker}
      class:stage-stickin={isStickIn}
      class:stage-card={isCard}
    >
      <div class="stage-inner" style:max-width={stageMaxWidth}>
        <div class="stock-ruler-top" aria-hidden="true">
          <span>0 mm</span>
          <span class="ruler-label">
            {size.width} × {size.height} mm · {stockFormLabels[stockForm]}
          </span>
          <span>{size.width} mm</span>
        </div>

        <div class="stock-with-height">
          <div class="stock-ruler-side" aria-hidden="true">
            <span>{size.height} mm</span>
          </div>

          <div
            class="physical-stock"
            class:stock-stickin={isStickIn}
            class:stick-in-right={isStickIn && tipSide !== "left"}
            class:stick-in-left={isStickIn && tipSide === "left"}
            class:stock-sticker={isPotSticker}
            class:stock-looplock={isLoopLock}
            class:stock-card={isCard}
            class:compact-size={style.layout === "Compact"}
            class:large-size={style.layout === "Large"}
          >
            {#if isLoopLock}
              <div class="looplock-slot" aria-hidden="true">
                <span class="slot-hole"></span>
              </div>
            {/if}

            {#if topPct > 0}
              <div
                class="dead-zone dead-top"
                style:min-height={`${Math.max(22, topPct * 1.8)}px`}
              >
                <span>Safe ({margins.top} mm)</span>
              </div>
            {/if}

            <div class="stock-middle">
              {#if leftPct > 0}
                <div
                  class="dead-zone dead-left"
                  style:flex={`0 0 ${Math.max(18, leftPct)}%`}
                >
                  <span>
                    {isStickIn ? "Soil tip" : "Safe"}
                    <br />
                    {margins.left} mm
                  </span>
                </div>
              {/if}

              <div class="printable-area">
                {#if kind === "BenchCard" && (style.showNurseryName || style.showLogo)}
                  <div class="fixed-band">
                    <span class="fixed-tag">Header</span>
                    <span>
                      {style.showLogo ? "[Logo] " : ""}
                      {style.showNurseryName
                        ? nurseryName.trim() || "Croftview Nursery"
                        : ""}
                    </span>
                  </div>
                {/if}

                <ul
                  class="visual-blocks"
                  class:slim-blocks={isStickIn ||
                    isLoopLock ||
                    size.height <= 30}
                  aria-label="Draggable fields inside {labelTitle.toLowerCase()}"
                >
                  {#each activeOrder as key, idx (key)}
                    <li
                      class="visual-block block-{key}"
                      class:block-dragging={draggedKey === key}
                      class:block-over={overKey === key && draggedKey !== key}
                      draggable="true"
                      ondragstart={(event) => {
                        draggedKey = key;
                        event.dataTransfer?.setData("text/plain", key);
                        if (event.dataTransfer) {
                          event.dataTransfer.effectAllowed = "move";
                        }
                      }}
                      ondragover={(event) => {
                        event.preventDefault();
                        overKey = key;
                      }}
                      ondragleave={() => {
                        if (overKey === key) overKey = null;
                      }}
                      ondrop={(event) => {
                        event.preventDefault();
                        if (draggedKey && draggedKey !== key) {
                          onReorder(
                            reorderField(visibleOrder, draggedKey, key),
                          );
                        }
                        draggedKey = null;
                        overKey = null;
                      }}
                      ondragend={() => {
                        draggedKey = null;
                        overKey = null;
                      }}
                    >
                      <span class="block-grip" aria-hidden="true">
                        <GripVertical size={14} />
                      </span>
                      <div class="block-preview">
                        <span class="block-sample">{sampleCopy(key)}</span>
                        {#if !isStickIn && !isLoopLock}
                          <span class="block-role">{fieldLabels[key]}</span>
                        {/if}
                      </div>
                      <div class="block-controls">
                        {#if key !== "plant"}
                          <button
                            type="button"
                            class="mini-tool"
                            aria-label="Hide {fieldLabels[key]}"
                            title="Hide {fieldLabels[key]} on this label"
                            onclick={() => onToggleField(key, false)}
                          >
                            <EyeOff size={13} aria-hidden="true" />
                          </button>
                        {/if}
                        <button
                          type="button"
                          class="mini-tool"
                          disabled={idx === 0}
                          aria-label="Move {fieldLabels[key]} up"
                          onclick={() =>
                            onReorder(moveField(visibleOrder, key, -1))}
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          class="mini-tool"
                          disabled={idx === activeOrder.length - 1}
                          aria-label="Move {fieldLabels[key]} down"
                          onclick={() =>
                            onReorder(moveField(visibleOrder, key, 1))}
                        >
                          <ArrowDown size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  {/each}
                </ul>

                {#if kind === "BenchCard" && style.showPrice}
                  <div class="fixed-band fixed-prices">
                    <span class="fixed-tag">Prices</span>
                    <strong>9 cm £3.50 · 2 L £7.99</strong>
                  </div>
                {/if}
              </div>

              {#if rightPct > 0}
                <div
                  class="dead-zone dead-right"
                  style:flex={`0 0 ${Math.max(18, rightPct)}%`}
                >
                  <span>
                    {isStickIn ? "Soil tip" : "Safe"}
                    <br />
                    {margins.right} mm
                  </span>
                </div>
              {/if}
            </div>

            {#if bottomPct > 0}
              <div
                class="dead-zone dead-bottom"
                style:min-height={`${Math.max(22, bottomPct * 1.8)}px`}
              >
                <span>Safe ({margins.bottom} mm)</span>
              </div>
            {/if}
          </div>
        </div>
      </div>

      {#if hiddenKeys.length > 0}
        <div class="hidden-tray" role="group" aria-label="Hidden fields">
          <span class="muted hidden-label">Hidden (tap to add back):</span>
          {#each hiddenKeys as key (key)}
            <button
              type="button"
              class="secondary small-button restore-chip"
              onclick={() => onToggleField(key, true)}
            >
              <Plus size={13} aria-hidden="true" />
              {fieldLabels[key]}
            </button>
          {/each}
        </div>
      {/if}

      <div class="stage-footer">
        <p
          class="density-note"
          class:density-tight={density.level === "tight"}
          role="status"
        >
          {density.message}
        </p>
        {#if (margins.left > 0 || margins.right > 0) && onFlipTip}
          <button
            type="button"
            class="secondary small-button"
            onclick={onFlipTip}
          >
            <ArrowLeftRight size={14} aria-hidden="true" />
            Flip tip side ({tipSide === "left"
              ? "left → right"
              : "right → left"})
          </button>
        {/if}
      </div>
    </div>

    {#if picture}
      <details class="typst-strip" open>
        <summary class="field-label">
          Live monochrome print preview ({sizeLabel(size)})
        </summary>
        <figure class="label-preview compact-preview" aria-busy={previewing}>
          <div class="preview-frame" style:width={pictureWidth}>
            <img
              src={picture}
              alt="Exact monochrome sample {labelTitle.toLowerCase()} as it will print"
            />
            {#if margins.right > 0}
              <div
                class="safe-overlay safe-right"
                style:width={`${(margins.right / size.width) * 100}%`}
                aria-hidden="true"
              >
                <span>Tip safe ({margins.right} mm)</span>
              </div>
            {/if}
            {#if margins.left > 0}
              <div
                class="safe-overlay safe-left"
                style:width={`${(margins.left / size.width) * 100}%`}
                aria-hidden="true"
              >
                <span>Safe ({margins.left} mm)</span>
              </div>
            {/if}
            {#if margins.top > 0}
              <div
                class="safe-overlay safe-top"
                style:height={`${(margins.top / size.height) * 100}%`}
                aria-hidden="true"
              ></div>
            {/if}
            {#if margins.bottom > 0}
              <div
                class="safe-overlay safe-bottom"
                style:height={`${(margins.bottom / size.height) * 100}%`}
                aria-hidden="true"
              ></div>
            {/if}
          </div>
        </figure>
      </details>
    {/if}
  {:else}
    <figure class="label-preview" aria-busy={previewing}>
      {#if lockedNotice}
        <p class="card muted locked-banner">
          <Lock size={15} aria-hidden="true" />
          <span>{lockedNotice}</span>
        </p>
      {/if}
      {#if picture}
        <div class="preview-frame" style:width={pictureWidth}>
          <img
            src={picture}
            alt="A sample {labelTitle.toLowerCase()} as it will print"
          />
          {#if margins.right > 0}
            <div
              class="safe-overlay safe-right"
              style:width={`${(margins.right / size.width) * 100}%`}
              aria-hidden="true"
            >
              <span>Tip safe ({margins.right} mm)</span>
            </div>
          {/if}
          {#if margins.left > 0}
            <div
              class="safe-overlay safe-left"
              style:width={`${(margins.left / size.width) * 100}%`}
              aria-hidden="true"
            >
              <span>Safe ({margins.left} mm)</span>
            </div>
          {/if}
          {#if margins.top > 0}
            <div
              class="safe-overlay safe-top"
              style:height={`${(margins.top / size.height) * 100}%`}
              aria-hidden="true"
            ></div>
          {/if}
          {#if margins.bottom > 0}
            <div
              class="safe-overlay safe-bottom"
              style:height={`${(margins.bottom / size.height) * 100}%`}
              aria-hidden="true"
            ></div>
          {/if}
        </div>
        <figcaption class="muted">
          Sample {labelTitle.toLowerCase()}, {sizeLabel(size)} (shown larger than
          actual size).
          {#if hasSafeZone}
            Shaded edge stays blank for the soil tip.
          {/if}
        </figcaption>
      {:else}
        <p class="muted">Drawing a sample…</p>
      {/if}
    </figure>
  {/if}
</div>

<style>
  .canvas-panel {
    min-width: 0;
    max-width: 100%;
  }

  .canvas-toolbar {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.6rem;
    min-width: 0;
  }

  .canvas-toolbar > div {
    min-width: 0;
  }

  .canvas-title {
    font-size: 1.02rem;
  }

  .canvas-sub {
    margin: 0.2rem 0 0;
    font-size: 0.88rem;
  }

  .mode-switch {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stock-stage {
    padding: 0.9rem;
    border-radius: var(--radius);
    background: var(--surface-subtle);
    border: 1px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
  }

  /* Release-liner backdrop behind self-adhesive pot stickers */
  .stage-liner {
    background: repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--callout-warm) 85%, var(--track)),
      color-mix(in srgb, var(--callout-warm) 85%, var(--track)) 14px,
      color-mix(in srgb, var(--surface-subtle) 85%, var(--track)) 14px,
      color-mix(in srgb, var(--surface-subtle) 85%, var(--track)) 15px
    );
  }

  .stage-inner {
    width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .stock-ruler-top {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.76rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    padding-left: 1.4rem;
  }

  .ruler-label {
    font-weight: 600;
  }

  .stock-with-height {
    display: flex;
    align-items: stretch;
    gap: 0.4rem;
  }

  .stock-ruler-side {
    display: flex;
    align-items: center;
    justify-content: center;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    font-size: 0.74rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    flex: none;
  }

  .physical-stock {
    flex: 1;
    min-width: 0;
    background: var(--paper);
    color: #141914;
    border: 2px solid #2b352c;
    border-radius: 10px;
    box-shadow: var(--paper-edge);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .stock-sticker {
    border-radius: 14px;
    border-width: 1.5px;
    border-color: #7c857b;
    box-shadow:
      0 2px 6px rgba(24, 38, 28, 0.14),
      0 0 0 6px rgba(255, 255, 255, 0.35);
  }

  .stock-stickin {
    border-color: #2b352c;
  }

  .physical-stock.stick-in-right {
    border-top-right-radius: 4.2rem 50%;
    border-bottom-right-radius: 4.2rem 50%;
  }

  .physical-stock.stick-in-left {
    border-top-left-radius: 4.2rem 50%;
    border-bottom-left-radius: 4.2rem 50%;
  }

  .stock-card {
    min-height: 20rem;
    border-radius: 8px;
  }

  .looplock-slot {
    position: absolute;
    left: 0.45rem;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .slot-hole {
    display: block;
    width: 0.55rem;
    height: 2.2rem;
    border-radius: 999px;
    border: 1.5px dashed #7a8478;
    background: var(--surface-subtle);
  }

  .stock-looplock .printable-area {
    padding-left: 1.5rem;
  }

  .stock-middle {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .printable-area {
    flex: 1;
    min-width: 0;
    padding: 0.6rem 0.65rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.4rem;
  }

  .dead-zone {
    background: repeating-linear-gradient(
      -45deg,
      rgba(148, 68, 32, 0.14),
      rgba(148, 68, 32, 0.14) 6px,
      rgba(255, 255, 255, 0.4) 6px,
      rgba(255, 255, 255, 0.4) 12px
    );
    color: #7c3817;
    font-size: 0.76rem;
    font-weight: 700;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.4rem;
    line-height: 1.25;
  }

  .dead-right {
    border-left: 2px dashed #944420;
  }

  .dead-left {
    border-right: 2px dashed #944420;
  }

  .dead-top {
    border-bottom: 2px dashed #944420;
  }

  .dead-bottom {
    border-top: 2px dashed #944420;
  }

  .fixed-band {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.35rem 0.55rem;
    border-radius: 6px;
    background: #f3f1ea;
    border: 1px dashed #b9b2a1;
    font-size: 0.82rem;
    color: #364137;
  }

  .fixed-tag {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #5e6a5d;
    font-weight: 700;
  }

  .visual-blocks {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .slim-blocks {
    gap: 0.22rem;
  }

  .visual-block {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.38rem 0.5rem;
    border-radius: 6px;
    border: 1.5px solid #d7d4c8;
    background: #fffefb;
    cursor: grab;
    transition:
      border-color 120ms ease,
      background 120ms ease;
  }

  .slim-blocks .visual-block {
    padding: 0.22rem 0.42rem;
  }

  .visual-block:hover {
    border-color: var(--primary);
    background: #f8fbf7;
  }

  .visual-block:active {
    cursor: grabbing;
  }

  .visual-block.block-dragging {
    opacity: 0.55;
  }

  .visual-block.block-over {
    border-color: var(--accent);
    box-shadow: 0 -3px 0 0 var(--accent);
    background: #edf6f5;
  }

  .block-grip {
    color: #6b766a;
    display: inline-flex;
    flex: none;
  }

  .block-preview {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
    gap: 0.04rem;
  }

  .block-sample {
    color: #111611;
    line-height: 1.18;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .block-plant .block-sample {
    font-size: 1.08rem;
    font-weight: 800;
  }

  .block-botanical .block-sample {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 0.92rem;
  }

  .block-care .block-sample {
    font-size: 0.8rem;
    color: #2b352c;
  }

  .block-price .block-sample {
    font-size: 1.05rem;
    font-weight: 800;
  }

  .block-nursery .block-sample {
    font-size: 0.82rem;
    font-weight: 600;
    color: #2b352c;
  }

  .slim-blocks .block-plant .block-sample {
    font-size: 0.98rem;
  }

  .slim-blocks .block-price .block-sample {
    font-size: 0.94rem;
  }

  .compact-size .block-plant .block-sample {
    font-size: 0.94rem;
  }

  .large-size .block-plant .block-sample {
    font-size: 1.24rem;
  }

  .block-role {
    font-size: 0.7rem;
    color: #647064;
  }

  .block-controls {
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 0.18rem;
    flex: none;
  }

  .mini-tool {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    min-width: 1.75rem;
    min-height: 1.75rem;
    padding: 0;
    border-radius: 5px;
    border: 1px solid #d4d0c3;
    background: #f5f2e9;
    color: #18261c;
    cursor: pointer;
  }

  .mini-tool:hover:not(:disabled) {
    border-color: var(--primary);
    background: #e9efe7;
  }

  .mini-tool:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .hidden-tray {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .hidden-label {
    font-size: 0.82rem;
  }

  .restore-chip {
    min-height: 1.9rem;
    padding: 0.25rem 0.55rem;
    font-size: 0.82rem;
  }

  .stage-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .density-note {
    margin: 0;
    font-size: 0.84rem;
    color: var(--muted);
    flex: 1 1 10rem;
    min-width: 0;
  }

  @media (max-width: 480px) {
    .stock-stage {
      padding: 0.6rem;
    }

    .printable-area {
      padding: 0.45rem;
    }

    .stock-ruler-top {
      padding-left: 1.1rem;
      font-size: 0.72rem;
    }
  }

  .density-tight {
    color: var(--warning);
    font-weight: 500;
  }

  .typst-strip {
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
  }

  .compact-preview {
    margin: 0.65rem 0 0;
  }

  .locked-banner {
    display: flex;
    align-items: flex-start;
    gap: 0.45rem;
    margin: 0 0 0.75rem;
    font-size: 0.88rem;
  }

  .preview-frame {
    position: relative;
    display: inline-block;
    max-width: 100%;
  }

  .preview-frame img {
    display: block;
    width: 100%;
    height: auto;
  }

  .safe-overlay {
    position: absolute;
    overflow: hidden;
    pointer-events: none;
    background: repeating-linear-gradient(
      -45deg,
      rgba(140, 90, 20, 0.14),
      rgba(140, 90, 20, 0.14) 5px,
      rgba(255, 255, 255, 0.2) 5px,
      rgba(255, 255, 255, 0.2) 10px
    );
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    font-weight: 600;
    color: #5c3b08;
    text-align: center;
    padding: 0.2rem;
  }

  .safe-right {
    top: 0;
    right: 0;
    bottom: 0;
    border-left: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-left {
    top: 0;
    left: 0;
    bottom: 0;
    border-right: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-top {
    top: 0;
    left: 0;
    right: 0;
    border-bottom: 2px dashed rgba(140, 90, 20, 0.7);
  }

  .safe-bottom {
    bottom: 0;
    left: 0;
    right: 0;
    border-top: 2px dashed rgba(140, 90, 20, 0.7);
  }
</style>
