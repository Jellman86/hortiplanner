<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Lock from "@lucide/svelte/icons/lock";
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
  import { i18n } from "../../lib/i18n";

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
    pictureProblem = "",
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
    /** Why the exact print couldn't be drawn, in its place. */
    pictureProblem?: string;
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
        return i18n.m.settings.labelCanvasEditor.lavenderHidcote;
      case "botanical":
        return i18n.m.settings.labelCanvasEditor.lavandulaAngustifolia;
      case "care":
        return i18n.m.settings.labelCanvasEditor.fullSunLowWaterHardyH5;
      case "price":
        return "£4.50";
      case "nursery":
        return (
          nurseryName.trim() || i18n.m.settings.emailSettings.yourNurseryName
        );
    }
  }

  // The label is drawn at its true shape, so everything on it is worked out from how wide it is on this screen.
  let drawnWidth = $state(0);
  const pxPerMm = $derived((drawnWidth || 320) / Math.max(1, size.width));
  const lineFactors: Record<LabelFieldKey, number> = {
    plant: 1.12,
    price: 1.05,
    botanical: 0.9,
    care: 0.78,
    nursery: 0.78,
  };
  const layoutScale = $derived(
    style.layout === "Compact" ? 0.86 : style.layout === "Large" ? 1.15 : 1,
  );
  const baseTextPx = $derived.by(() => {
    // A bench card's own header and prices take a line each.
    const fixedBands =
      kind === "BenchCard"
        ? Number(style.showPrice) +
          Number(style.showNurseryName || style.showLogo)
        : 0;
    const room =
      (size.height - margins.top - margins.bottom) * pxPerMm -
      12 -
      fixedBands * 34;
    const lines = activeOrder.reduce((sum, key) => sum + lineFactors[key], 0);
    const fits = room / (Math.max(1, lines) * 1.3);
    return Math.min(18, fits / 1.15) * layoutScale;
  });

  const lineFontPx = (key: LabelFieldKey) =>
    `${Math.max(9, Math.round(baseTextPx * lineFactors[key] * 10) / 10)}px`;

  // A blank edge is as wide as it really is, and only says what it is where the words fit.
  const wordsFitAcross = (mm: number) => mm * pxPerMm >= 52;
  const wordsFitDown = (mm: number) => mm * pxPerMm >= 20;

  // As wide as there's room for, but no taller than 24rem, so the label and the list under it share a phone's screen.
  const stageMaxWidth = $derived(
    `${Math.min(
      isStickIn || isLoopLock ? 32 : 22,
      (24 * size.width) / Math.max(1, size.height),
    )}rem`,
  );

  const pictureWidth = $derived(
    i18n.t(i18n.m.settings.labelCanvasEditor.min100MmRem, {
      width: size.width * 3.2,
      value: (24 * size.width) / Math.max(1, size.height),
    }),
  );
</script>

<div
  class="canvas-panel stack"
  role="group"
  aria-label={i18n.m.settings.labelCanvasEditor.preview}
>
  <div class="canvas-toolbar">
    <div>
      <strong class="canvas-title">
        {linkedStock ? linkedStock.name : `${labelTitle} (${sizeLabel(size)})`}
      </strong>
      <p class="muted canvas-sub">
        {#if canDrag}
          {i18n.t(i18n.m.settings.labelCanvasEditor.dragLinesOnThisOrUse, {
            stockFormLabel: i18n.inSentence(stockFormLabels[stockForm]),
          })}
        {:else if lockedNotice}
          {i18n.m.settings.labelCanvasEditor.thisLayoutIsFixedByApha}
        {:else}
          {i18n.m.settings.labelCanvasEditor.thisIsHowTheLabelWill}
        {/if}
      </p>
    </div>

    {#if canDrag}
      <div
        class="segmented two mode-switch"
        role="group"
        aria-label={i18n.m.settings.labelCanvasEditor.previewMode}
      >
        <button
          type="button"
          class:secondary={mode !== "interactive"}
          aria-pressed={mode === "interactive"}
          onclick={() => (mode = "interactive")}
        >
          {i18n.m.settings.labelCanvasEditor.arrangeTheFields}
        </button>
        <button
          type="button"
          class:secondary={mode !== "typst"}
          aria-pressed={mode === "typst"}
          onclick={() => (mode = "typst")}
        >
          {i18n.m.settings.labelCanvasEditor.exactPrintPreview}
        </button>
      </div>
    {/if}
  </div>

  {#if hasProblem}
    <p class="muted">
      {i18n.m.settings.labelCanvasEditor.chooseASizeAndBlankEdges}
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
          <span>{i18n.m.settings.labelCanvasEditor.n0Mm}</span>
          <span class="ruler-label">
            {i18n.t(i18n.m.settings.labels.mm, {
              width: size.width,
              height: size.height,
            })} · {stockFormLabels[stockForm]}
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
            style:aspect-ratio={`${size.width} / ${size.height}`}
            bind:clientWidth={drawnWidth}
          >
            {#if isLoopLock}
              <div class="looplock-slot" aria-hidden="true">
                <span class="slot-hole"></span>
              </div>
            {/if}

            {#if margins.top > 0}
              <div
                class="dead-zone dead-top"
                style:height={`${margins.top * pxPerMm}px`}
              >
                {#if wordsFitDown(margins.top)}
                  <span>
                    {i18n.t(i18n.m.settings.labelCanvasEditor.safeMm, {
                      top: margins.top,
                    })}
                  </span>
                {/if}
              </div>
            {/if}

            <div class="stock-middle">
              {#if margins.left > 0}
                <div
                  class="dead-zone dead-left"
                  style:width={`${margins.left * pxPerMm}px`}
                >
                  {#if wordsFitAcross(margins.left)}
                    <span>
                      {isStickIn
                        ? i18n.m.settings.labelCanvasEditor.soilTip
                        : i18n.m.settings.labelCanvasEditor.safe}
                      <br />
                      {margins.left} mm
                    </span>
                  {/if}
                </div>
              {/if}

              <div class="printable-area">
                {#if kind === "BenchCard" && (style.showNurseryName || style.showLogo)}
                  <div class="fixed-band">
                    <span class="fixed-tag">
                      {i18n.m.settings.labelCanvasEditor.header}
                    </span>
                    <span>
                      {#if style.showLogo}{i18n.m.settings.labelCanvasEditor
                          .logo}{/if}
                      {style.showNurseryName
                        ? nurseryName.trim() ||
                          i18n.m.settings.emailSettings.yourNurseryName
                        : ""}
                    </span>
                  </div>
                {/if}

                <ul
                  class="visual-lines"
                  aria-label={i18n.t(
                    i18n.m.settings.labelCanvasEditor.previewLinesInside,
                    { labelTitle: i18n.inSentence(labelTitle) },
                  )}
                >
                  {#each activeOrder as key (key)}
                    <li
                      class="visual-line block-{key}"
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
                      <span
                        class="block-sample"
                        style:font-size={lineFontPx(key)}
                      >
                        {sampleCopy(key)}
                      </span>
                    </li>
                  {/each}
                </ul>

                {#if kind === "BenchCard" && style.showPrice}
                  <div class="fixed-band fixed-prices">
                    <span class="fixed-tag">
                      {i18n.m.settings.labelCanvasEditor.prices}
                    </span>
                    <strong>
                      {i18n.m.settings.labelCanvasEditor.n9Cm350} · 2 L £7.99
                    </strong>
                  </div>
                {/if}
              </div>

              {#if margins.right > 0}
                <div
                  class="dead-zone dead-right"
                  style:width={`${margins.right * pxPerMm}px`}
                >
                  {#if wordsFitAcross(margins.right)}
                    <span>
                      {isStickIn
                        ? i18n.m.settings.labelCanvasEditor.soilTip
                        : i18n.m.settings.labelCanvasEditor.safe}
                      <br />
                      {margins.right} mm
                    </span>
                  {/if}
                </div>
              {/if}
            </div>

            {#if margins.bottom > 0}
              <div
                class="dead-zone dead-bottom"
                style:height={`${margins.bottom * pxPerMm}px`}
              >
                {#if wordsFitDown(margins.bottom)}
                  <span>
                    {i18n.t(i18n.m.settings.labelCanvasEditor.safeMm, {
                      top: margins.bottom,
                    })}
                  </span>
                {/if}
              </div>
            {/if}
          </div>
        </div>
      </div>

      <div class="stage-footer">
        <p
          class="density-note"
          class:density-tight={density.level === "tight"}
          role="status"
        >
          {density.message}
        </p>
        {#if (margins.left > 0 || margins.right > 0) && onFlipTip}
          <button type="button" class="small-button" onclick={onFlipTip}>
            <ArrowLeftRight size={14} aria-hidden="true" />
            {tipSide === "left"
              ? i18n.m.settings.labelCanvasEditor.flipTipSideLeftToRight
              : i18n.m.settings.labelCanvasEditor.flipTipSideRightToLeft}
          </button>
        {/if}
      </div>
    </div>

    <div class="field-order-section stack tight">
      <p class="field-label" id="field-order-{kind}">
        {i18n.m.settings.labelCanvasEditor.itemsOnThisLabelTopTo}
      </p>
      <ol class="field-order-list" aria-labelledby="field-order-{kind}">
        {#each visibleOrder as key, idx (key)}
          {@const enabled = fieldEnabled(key)}
          <li
            class="field-order-row"
            class:row-hidden={!enabled}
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
              <GripVertical size={16} />
            </span>
            <!-- The plant's name is on every label, so its tick can't be taken off. -->
            <label class="tick field-show">
              <input
                type="checkbox"
                aria-label={i18n.t(i18n.m.settings.labelCanvasEditor.show, {
                  fieldLabel: fieldLabels[key],
                })}
                checked={enabled}
                disabled={key === "plant"}
                onchange={(event) =>
                  onToggleField(key, event.currentTarget.checked)}
              />
              <span class="field-order-name">
                <strong>{fieldLabels[key]}</strong>
                <span class="muted">
                  {enabled
                    ? sampleCopy(key)
                    : i18n.m.settings.labelCanvasEditor.hidden}
                </span>
              </span>
            </label>
            <div class="field-order-controls">
              <button
                type="button"
                class="secondary field-tool"
                disabled={idx === 0}
                aria-label={i18n.t(i18n.m.settings.labelCanvasEditor.moveUp, {
                  fieldLabel: fieldLabels[key],
                })}
                onclick={() => onReorder(moveField(visibleOrder, key, -1))}
              >
                <ArrowUp size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                class="secondary field-tool"
                disabled={idx === visibleOrder.length - 1}
                aria-label={i18n.t(i18n.m.settings.labelCanvasEditor.moveDown, {
                  fieldLabel: fieldLabels[key],
                })}
                onclick={() => onReorder(moveField(visibleOrder, key, 1))}
              >
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
          </li>
        {/each}
      </ol>
    </div>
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
            alt={i18n.t(
              i18n.m.settings.labelCanvasEditor.aSampleAsItWillPrint,
              { labelTitle: i18n.inSentence(labelTitle) },
            )}
          />
          {#if margins.right > 0}
            <div
              class="safe-overlay safe-right"
              style:width={`${(margins.right / size.width) * 100}%`}
              aria-hidden="true"
            >
              <span>
                {i18n.t(i18n.m.settings.labelCanvasEditor.tipSafeMm, {
                  right: margins.right,
                })}
              </span>
            </div>
          {/if}
          {#if margins.left > 0}
            <div
              class="safe-overlay safe-left"
              style:width={`${(margins.left / size.width) * 100}%`}
              aria-hidden="true"
            >
              <span>
                {i18n.t(i18n.m.settings.labelCanvasEditor.safeMm, {
                  top: margins.left,
                })}
              </span>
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
          {i18n.t(
            i18n.m.settings.labelCanvasEditor.sampleShownLargerThanActualSize,
            { labelTitle: i18n.inSentence(labelTitle), size: sizeLabel(size) },
          )}
          {#if hasSafeZone}
            {i18n.m.settings.labelCanvasEditor.shadedEdgeStaysBlankForThe}
          {/if}
        </figcaption>
      {:else if !pictureProblem}
        <p class="muted">{i18n.m.settings.labelCanvasEditor.drawingASample}</p>
      {/if}
    </figure>
  {/if}
  {#if pictureProblem && !hasProblem}
    <p class="problem" role="alert">{pictureProblem}</p>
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

  /* The panel scrolls when it's taller than the window. It mustn't squeeze the label instead. */
  .stock-stage {
    flex: none;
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

  /* Its shape comes from the label's own size. The row mustn't stretch it, and it only grows past its true height when
     the words can't be made any smaller, which "clip" allows and "hidden" doesn't. */
  .physical-stock {
    flex: 1;
    align-self: flex-start;
    min-width: 0;
    background: var(--paper);
    color: #141914;
    border: 2px solid #2b352c;
    border-radius: 10px;
    box-shadow: var(--paper-edge);
    overflow: clip;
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
    padding: 4px 0.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.25rem;
  }

  .dead-zone {
    flex: none;
    overflow: hidden;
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

  .visual-lines {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .visual-line {
    display: flex;
    align-items: baseline;
    padding: 0 0.25rem;
    border-radius: 4px;
    cursor: grab;
    transition:
      box-shadow 120ms ease,
      background 120ms ease;
  }

  /* The label is white paper in the dark too, so what's drawn on it keeps to its own light colours. */
  .visual-line:hover {
    background: #eef4ef;
    box-shadow: inset 0 0 0 1px #9db8a5;
  }

  .visual-line:active {
    cursor: grabbing;
  }

  .block-dragging {
    opacity: 0.55;
  }

  .field-order-row.block-over {
    border-color: var(--accent);
    box-shadow: 0 -3px 0 0 var(--accent);
    background: var(--accent-surface);
  }

  .visual-line.block-over {
    background: #dcebe1;
    box-shadow: 0 -3px 0 0 #2f6b4f;
  }

  /* Lines can only be dragged with a mouse. By touch the arrows move them. */
  .block-grip {
    display: none;
    color: var(--muted);
  }

  .block-sample {
    color: #111611;
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  .block-plant .block-sample {
    font-weight: 800;
  }

  .block-botanical .block-sample {
    font-family: Georgia, serif;
    font-style: italic;
  }

  .block-care .block-sample {
    color: #2b352c;
  }

  .block-price .block-sample {
    font-weight: 800;
  }

  .block-nursery .block-sample {
    font-weight: 600;
    color: #2b352c;
  }

  .field-order-section .field-label {
    margin: 0;
  }

  .field-order-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .field-order-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0.35rem 0.3rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    cursor: grab;
  }

  @media (hover: hover) and (pointer: fine) {
    .block-grip {
      display: inline-flex;
    }

    .field-order-row {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }
  }

  .field-order-row.row-hidden {
    background: var(--surface-subtle);
    border-style: dashed;
  }

  .field-show {
    min-width: 0;
    cursor: pointer;
  }

  .field-order-name {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    gap: 0.1rem;
  }

  .field-order-name span {
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 0.84rem;
    font-weight: 400;
    white-space: nowrap;
  }

  .field-order-controls {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .field-tool {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    min-width: 2.75rem;
    min-height: 2.75rem;
    padding: 0;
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

    .stock-ruler-top {
      padding-left: 1.1rem;
      font-size: 0.72rem;
    }
  }

  .density-tight {
    color: var(--warning);
    font-weight: 500;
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
