<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import Eye from "@lucide/svelte/icons/eye";
  import EyeOff from "@lucide/svelte/icons/eye-off";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Lock from "@lucide/svelte/icons/lock";
  import {
    fieldLabels,
    moveField,
    reorderField,
    sizeLabel,
    type LabelFieldKey,
    type LabelKind,
    type LabelSize,
    type LabelStyle,
  } from "../../lib/labels";
  import type { LabelStockDetails } from "../../lib/printing";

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

  const isStickIn = $derived(
    linkedStock?.form === "StickIn" ||
      ((kind === "PlantLabel" || kind === "ContainerLabel") &&
        size.width >= 75 &&
        size.height <= 35 &&
        (margins.left >= 10 || margins.right >= 10)),
  );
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
        return nurseryName.trim() || "Your nursery";
    }
  }

  const leftPct = $derived(
    size.width > 0 ? Math.min(48, (margins.left / size.width) * 100) : 0,
  );
  const rightPct = $derived(
    size.width > 0 ? Math.min(48, (margins.right / size.width) * 100) : 0,
  );
  const topPct = $derived(
    size.height > 0 ? Math.min(45, (margins.top / size.height) * 100) : 0,
  );
  const bottomPct = $derived(
    size.height > 0 ? Math.min(45, (margins.bottom / size.height) * 100) : 0,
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
          Drag fields directly inside the label stock below to arrange them, or
          switch to Exact print preview to inspect the real thermal output.
        {:else if lockedNotice}
          Statutory APHA layout is fixed so Parts A to E stay clear and
          separate.
        {:else}
          Scaled preview of how this label sits on the physical stock roll.
        {/if}
      </p>
    </div>

    {#if canDrag}
      <div class="segmented mode-switch" role="group" aria-label="Preview mode">
        <button
          type="button"
          class:secondary={mode !== "interactive"}
          aria-pressed={mode === "interactive"}
          onclick={() => (mode = "interactive")}
        >
          Drag on label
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
    <div class="stock-stage" class:stick-in-stage={isStickIn}>
      <div class="stock-ruler-top" aria-hidden="true">
        <span>0 mm</span>
        <span>
          {size.width} × {size.height} mm
          {#if isStickIn}· Stick-in soil tag{/if}
          {#if linkedStock?.form === "SelfAdhesive"}· Waterproof pot sticker{/if}
        </span>
        <span>{size.width} mm</span>
      </div>

      <div
        class="physical-stock"
        class:stick-in-right={isStickIn && tipSide !== "left"}
        class:stick-in-left={isStickIn && tipSide === "left"}
        class:bench-card-shape={kind === "BenchCard"}
        class:compact-size={style.layout === "Compact"}
        class:large-size={style.layout === "Large"}
        style:aspect-ratio={kind === "BenchCard"
          ? `${Math.max(size.width, 60)} / ${Math.min(size.height, 145)}`
          : "auto"}
      >
        {#if topPct > 0}
          <div
            class="dead-zone dead-top"
            style:min-height={`${Math.max(24, topPct * 2)}px`}
          >
            <span>Safe margin ({margins.top} mm)</span>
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
                <span class="fixed-tag">Fixed header</span>
                <span>
                  {style.showLogo ? "[Logo] " : ""}
                  {style.showNurseryName
                    ? nurseryName.trim() || "Your nursery"
                    : ""}
                </span>
              </div>
            {/if}

            <ul
              class="visual-blocks"
              aria-label="Draggable fields inside {labelTitle.toLowerCase()}"
            >
              {#each visibleOrder as key, idx (key)}
                {@const enabled = fieldEnabled(key)}
                <li
                  class="visual-block block-{key}"
                  class:block-hidden={!enabled}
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
                      onReorder(reorderField(visibleOrder, draggedKey, key));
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
                    <GripVertical size={15} />
                  </span>
                  <div class="block-preview">
                    <span class="block-sample">{sampleCopy(key)}</span>
                    <span class="block-role">{fieldLabels[key]}</span>
                  </div>
                  <div class="block-controls">
                    {#if key !== "plant"}
                      <button
                        type="button"
                        class="mini-tool"
                        aria-label={enabled
                          ? `Hide ${fieldLabels[key]}`
                          : `Show ${fieldLabels[key]}`}
                        title={enabled ? "Hide on label" : "Show on label"}
                        onclick={() => onToggleField(key, !enabled)}
                      >
                        {#if enabled}
                          <Eye size={14} aria-hidden="true" />
                        {:else}
                          <EyeOff size={14} aria-hidden="true" />
                        {/if}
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
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      class="mini-tool"
                      disabled={idx === visibleOrder.length - 1}
                      aria-label="Move {fieldLabels[key]} down"
                      onclick={() => onReorder(moveField(visibleOrder, key, 1))}
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              {/each}
            </ul>

            {#if kind === "BenchCard" && style.showPrice}
              <div class="fixed-band fixed-prices">
                <span class="fixed-tag">Fixed prices</span>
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
            style:min-height={`${Math.max(24, bottomPct * 2)}px`}
          >
            <span>Safe margin ({margins.bottom} mm)</span>
          </div>
        {/if}
      </div>

      <div class="stage-footer">
        <span class="muted">
          Drag any block up or down inside the label, or tap the eye and arrow
          buttons.
        </span>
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
  }

  .canvas-toolbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .canvas-title {
    font-size: 1.02rem;
  }

  .canvas-sub {
    margin: 0.2rem 0 0;
    font-size: 0.88rem;
  }

  .mode-switch {
    flex: none;
  }

  .stock-stage {
    padding: 1rem;
    border-radius: var(--radius);
    background: var(--surface-subtle);
    border: 1px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }

  .stock-ruler-top {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.78rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    padding: 0 0.25rem;
  }

  .physical-stock {
    background: var(--paper);
    color: #141914;
    border: 2px solid #2b352c;
    border-radius: 10px;
    box-shadow: var(--paper-edge);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 12rem;
  }

  .physical-stock.stick-in-right {
    border-top-right-radius: 4.5rem 50%;
    border-bottom-right-radius: 4.5rem 50%;
  }

  .physical-stock.stick-in-left {
    border-top-left-radius: 4.5rem 50%;
    border-bottom-left-radius: 4.5rem 50%;
  }

  .stock-middle {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .printable-area {
    flex: 1;
    min-width: 0;
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .dead-zone {
    background: repeating-linear-gradient(
      -45deg,
      rgba(148, 68, 32, 0.13),
      rgba(148, 68, 32, 0.13) 6px,
      rgba(255, 255, 255, 0.4) 6px,
      rgba(255, 255, 255, 0.4) 12px
    );
    color: #7c3817;
    font-size: 0.78rem;
    font-weight: 700;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.45rem;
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
    font-size: 0.72rem;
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

  .visual-block {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.4rem 0.55rem;
    border-radius: 6px;
    border: 1.5px solid #d7d4c8;
    background: #fffefb;
    cursor: grab;
    transition:
      border-color 120ms ease,
      background 120ms ease,
      transform 120ms ease;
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

  .visual-block.block-hidden {
    opacity: 0.48;
    border-style: dashed;
    background: #f6f5f0;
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
    gap: 0.05rem;
  }

  .block-sample {
    color: #111611;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .block-plant .block-sample {
    font-size: 1.15rem;
    font-weight: 800;
  }

  .block-botanical .block-sample {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 0.96rem;
  }

  .block-care .block-sample {
    font-size: 0.84rem;
    color: #2b352c;
  }

  .block-price .block-sample {
    font-size: 1.12rem;
    font-weight: 800;
  }

  .block-nursery .block-sample {
    font-size: 0.86rem;
    font-weight: 600;
    color: #2b352c;
  }

  .compact-size .block-plant .block-sample {
    font-size: 1rem;
  }

  .large-size .block-plant .block-sample {
    font-size: 1.32rem;
  }

  .block-role {
    font-size: 0.72rem;
    color: #647064;
  }

  .block-controls {
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 0.2rem;
    flex: none;
  }

  .mini-tool {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.9rem;
    height: 1.9rem;
    min-width: 1.9rem;
    min-height: 1.9rem;
    padding: 0;
    border-radius: 6px;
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

  .stage-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
    font-size: 0.84rem;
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
