<script lang="ts">
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import {
    axisMoney,
    formatMonthAxis,
    formatMonthLong,
    niceMoneyTicks,
    signedMoney,
    type LedgerSeries,
  } from "../../lib/money";
  import { helpCopy } from "../../lib/helpCopy";
  import { money } from "../../lib/work";
  import HelpTip from "../HelpTip.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    series,
    periodLabel,
    vatLabel,
  }: {
    series: LedgerSeries;
    periodLabel: string;
    vatLabel: string;
  } = $props();

  const height = 276;

  let width = $state(640);
  let selectedIndex = $state(0);
  let lastSpanKey = "";
  let slotRefs: (SVGGElement | null)[] = [];

  $effect(() => {
    const spanKey = series.rows.map((row) => row.month).join(",");
    if (spanKey !== lastSpanKey) {
      lastSpanKey = spanKey;
      if (series.rows.length === 0) {
        selectedIndex = 0;
      } else {
        const lastActive = series.rows.findLastIndex(
          (row) => row.income !== 0 || row.spending !== 0,
        );
        selectedIndex = lastActive >= 0 ? lastActive : series.rows.length - 1;
      }
    } else if (selectedIndex >= series.rows.length) {
      selectedIndex = Math.max(0, series.rows.length - 1);
    }
  });

  const svgWidth = $derived(Math.max(width, 300));
  const isCompact = $derived(svgWidth < 400);
  const margin = $derived({
    top: 16,
    right: isCompact ? 12 : 16,
    bottom: 32,
    left: isCompact ? 50 : 56,
  });
  const plotWidth = $derived(
    Math.max(svgWidth - margin.left - margin.right, 160),
  );
  const plotHeight = $derived(height - margin.top - margin.bottom);

  const ticks = $derived.by(() => {
    if (series.rows.length === 0) {
      return [0, 100];
    }
    const values = [0];
    for (const row of series.rows) {
      values.push(row.income, row.spending, row.runningNet);
    }
    return niceMoneyTicks(Math.min(...values), Math.max(...values));
  });

  const minTick = $derived(ticks[0]);
  const maxTick = $derived(ticks[ticks.length - 1]);
  const tickSpan = $derived(Math.max(maxTick - minTick, 1));

  const y = (value: number) =>
    margin.top + plotHeight - ((value - minTick) / tickSpan) * plotHeight;

  const zeroY = $derived(y(0));
  const slotWidth = $derived(plotWidth / Math.max(series.rows.length, 1));
  const maxPairWidth = $derived(Math.max(slotWidth - 2, 4));
  const barGap = $derived(Math.min(3, maxPairWidth * 0.14));
  const barWidth = $derived(
    Math.max(1.5, Math.min(18, (maxPairWidth - barGap) / 2)),
  );

  const slotX = (index: number) => margin.left + index * slotWidth;
  const centerX = (index: number) => slotX(index) + slotWidth / 2;

  const netPolyline = $derived(
    series.rows
      .map(
        (row, index) =>
          `${centerX(index).toFixed(1)},${y(row.runningNet).toFixed(1)}`,
      )
      .join(" "),
  );

  const multiYear = $derived(
    new Set(series.rows.map((row) => row.month.slice(0, 4))).size > 1,
  );
  const minLabelSpacing = $derived(
    multiYear ? (isCompact ? 50 : 56) : isCompact ? 42 : 46,
  );
  const labelStep = $derived(
    Math.ceil(
      series.rows.length / Math.max(Math.floor(plotWidth / minLabelSpacing), 1),
    ),
  );

  /** The chosen month is always named, and gives the months either side of it room by leaving them out. */
  const labelled = (index: number) =>
    index === selectedIndex ||
    (index % labelStep === 0 && Math.abs(index - selectedIndex) >= labelStep);

  function labelX(index: number, includeYear: boolean): number {
    const halfPad = includeYear ? 20 : 14;
    return Math.min(
      Math.max(centerX(index), margin.left + halfPad),
      svgWidth - margin.right - halfPad,
    );
  }

  const inspected = $derived(series.rows[selectedIndex] ?? null);
  const isInspectedTrough = $derived(
    Boolean(
      inspected && series.trough && inspected.month === series.trough.month,
    ),
  );
  const isInspectedBreakEven = $derived(
    Boolean(
      inspected &&
      series.breakEven &&
      inspected.month === series.breakEven.month,
    ),
  );

  function selectSlot(index: number, focusSlot = false) {
    if (index < 0 || index >= series.rows.length) {
      return;
    }
    selectedIndex = index;
    if (focusSlot) {
      slotRefs[index]?.focus();
    }
  }

  function handleSlotKey(event: KeyboardEvent, index: number) {
    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        selectSlot(index);
        break;
      case "ArrowLeft":
        event.preventDefault();
        selectSlot(Math.max(0, index - 1), true);
        break;
      case "ArrowRight":
        event.preventDefault();
        selectSlot(Math.min(series.rows.length - 1, index + 1), true);
        break;
      case "Home":
        event.preventDefault();
        selectSlot(0, true);
        break;
      case "End":
        event.preventDefault();
        selectSlot(series.rows.length - 1, true);
        break;
    }
  }

  function netTone(value: number): "positive" | "negative" | "neutral" {
    if (value > 0) return "positive";
    if (value < 0) return "negative";
    return "neutral";
  }
</script>

<section
  class="card stack seasonal-cash-card"
  aria-labelledby="cash-flow-heading"
>
  <div class="cash-head">
    <div class="stack tight">
      <div class="heading-with-help">
        <h2 id="cash-flow-heading">
          {i18n.m.money.seasonalCashChart.incomeAndSpending}
        </h2>
        <HelpTip
          topic={i18n.m.money.seasonalCashChart.incomeAndSpending2}
          text={helpCopy.money.cashCurve}
        />
      </div>
      <p class="muted">
        {periodLabel} ({vatLabel.charAt(0).toLowerCase() + vatLabel.slice(1)}).
      </p>
    </div>
    {#if series.rows.length > 0}
      <ul
        class="cash-legend"
        aria-label={i18n.m.money.seasonalCashChart.chartLegend}
      >
        <li>
          <span class="swatch income" aria-hidden="true"></span>{i18n.m.money
            .seasonalCashChart.income}
        </li>
        <li>
          <span class="swatch spending" aria-hidden="true"></span>{i18n.m.money
            .seasonalCashChart.spending}
        </li>
        <li>
          <span class="swatch net" aria-hidden="true"></span>{i18n.m.money
            .seasonalCashChart.runningTotal}
        </li>
        {#if series.trough}
          <li>
            <span class="swatch dot trough" aria-hidden="true"></span>
            {i18n.t(i18n.m.money.seasonalCashChart.lowestPoint, {
              runningNet: signedMoney(series.trough.runningNet),
            })}
          </li>
        {/if}
        {#if series.breakEven}
          <li>
            <span class="swatch dot break-even" aria-hidden="true"></span>
            {i18n.t(i18n.m.money.seasonalCashChart.backToZeroOrAbove, {
              month: formatMonthAxis(series.breakEven.month, false),
            })}
          </li>
        {/if}
      </ul>
    {/if}
  </div>

  {#if series.rows.length === 0}
    <p class="note-empty muted">
      {i18n.m.money.seasonalCashChart.noIncomeOrSpendingHasBeen}
    </p>
  {:else}
    {#if !series.hasActivity}
      <p class="muted">
        {i18n.m.money.seasonalCashChart.nothingWasRecordedInThisPeriod}
      </p>
    {/if}

    <div class="cash-chart-frame" bind:clientWidth={width}>
      <svg
        class="cash-chart-svg"
        viewBox="0 0 {svgWidth} {height}"
        width="100%"
        {height}
        role="group"
        aria-label={i18n.m.money.seasonalCashChart.incomeAndSpendingByMonth}
      >
        {#each ticks as tick (tick)}
          {@const tickY = y(tick)}
          <line
            class={tick === 0 ? "zero-line" : "grid-line"}
            x1={margin.left}
            x2={svgWidth - margin.right}
            y1={tickY}
            y2={tickY}
          />
          <text class="axis-tick" x={margin.left - 8} y={tickY} dy="0.32em">
            {axisMoney(tick)}
          </text>
        {/each}

        {#each series.rows as row, index (row.month)}
          {@const cx = centerX(index)}
          {@const incomeTop = row.income >= 0 ? y(row.income) : zeroY}
          {@const incomeHeight = Math.abs(y(row.income) - zeroY)}
          {@const spendingTop = row.spending >= 0 ? y(row.spending) : zeroY}
          {@const spendingHeight = Math.abs(y(row.spending) - zeroY)}
          {@const isSelected = selectedIndex === index}
          <g
            bind:this={slotRefs[index]}
            class="month-slot"
            class:selected={isSelected}
            role="button"
            tabindex="0"
            aria-pressed={isSelected}
            aria-label={i18n.t(
              i18n.m.money.seasonalCashChart.incomeSpendingRunningTotal,
              {
                month: formatMonthLong(row.month),
                income: money(row.income),
                spending: money(row.spending),
                runningNet: signedMoney(row.runningNet),
              },
            )}
            onclick={() => selectSlot(index)}
            onkeydown={(event) => handleSlotKey(event, index)}
          >
            <rect
              class="slot-backdrop"
              x={slotX(index) + 1}
              y={margin.top}
              width={Math.max(slotWidth - 2, 2)}
              height={plotHeight}
              rx="6"
            />
            {#if incomeHeight > 0}
              <rect
                class="bar-income"
                x={cx - barGap / 2 - barWidth}
                y={incomeTop}
                width={barWidth}
                height={Math.max(incomeHeight, 2)}
                rx="2"
              />
            {/if}
            {#if spendingHeight > 0}
              <rect
                class="bar-spending"
                x={cx + barGap / 2}
                y={spendingTop}
                width={barWidth}
                height={Math.max(spendingHeight, 2)}
                rx="2"
              />
            {/if}
          </g>
        {/each}

        <g class="x-axis" aria-hidden="true">
          {#each series.rows as row, index (row.month)}
            {#if labelled(index)}
              {@const showYear =
                multiYear && (row.month.endsWith("-01") || index === 0)}
              <text
                class="axis-tick month-tick"
                class:active={selectedIndex === index}
                x={labelX(index, showYear)}
                y={height - 10}
              >
                {formatMonthAxis(row.month, showYear)}
              </text>
            {/if}
          {/each}
        </g>

        {#if series.rows.length > 1}
          <polyline class="net-line" points={netPolyline} />
        {/if}

        {#each series.rows as row, index (row.month)}
          {@const cx = centerX(index)}
          {@const cy = y(row.runningNet)}
          {@const isSelected = selectedIndex === index}
          {@const isTrough = series.trough?.month === row.month}
          {@const isBreakEven = series.breakEven?.month === row.month}
          <circle
            class="net-node"
            class:selected={isSelected}
            class:trough={isTrough}
            class:break-even={isBreakEven}
            {cx}
            {cy}
            r={isSelected || isTrough || isBreakEven ? 5 : 3.5}
          />
        {/each}
      </svg>
    </div>

    {#if inspected}
      <div class="month-inspector" aria-live="polite">
        <div class="inspector-head">
          <div class="inspector-title">
            <strong>{formatMonthLong(inspected.month)}</strong>
            {#if isInspectedTrough}
              <span class="inspector-badge trough">
                {i18n.m.money.seasonalCashChart.lowestPoint2}
              </span>
            {/if}
            {#if isInspectedBreakEven}
              <span class="inspector-badge break-even">
                {i18n.m.money.seasonalCashChart.backToZeroOrAbove2}
              </span>
            {/if}
          </div>
          <div class="inspector-nav">
            <button
              type="button"
              class="link-button"
              disabled={selectedIndex <= 0}
              onclick={() => selectSlot(selectedIndex - 1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
              {i18n.m.money.seasonalCashChart.previousMonth}
            </button>
            <button
              type="button"
              class="link-button"
              disabled={selectedIndex >= series.rows.length - 1}
              onclick={() => selectSlot(selectedIndex + 1)}
            >
              {i18n.m.money.seasonalCashChart.nextMonth}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <dl class="inspector-metrics">
          <div>
            <dt>{i18n.m.money.seasonalCashChart.income}</dt>
            <dd>{money(inspected.income)}</dd>
          </div>
          <div>
            <dt>{i18n.m.money.seasonalCashChart.spending}</dt>
            <dd>{money(inspected.spending)}</dd>
          </div>
          <div>
            <dt>{i18n.m.money.seasonalCashChart.monthDifference}</dt>
            <dd class={netTone(inspected.difference)}>
              {signedMoney(inspected.difference)}
            </dd>
          </div>
          <div>
            <dt>{i18n.m.money.seasonalCashChart.runningTotal}</dt>
            <dd class={netTone(inspected.runningNet)}>
              {signedMoney(inspected.runningNet)}
            </dd>
          </div>
        </dl>
      </div>
    {/if}
  {/if}
</section>

<style>
  .cash-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
  }

  .cash-legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--muted);
    font-size: 0.85rem;
  }

  .cash-legend li {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .swatch {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 2px;
  }

  .swatch.income {
    background: var(--chart-2);
  }

  .swatch.spending {
    background: var(--chart-3);
  }

  .swatch.net {
    height: 3px;
    border-radius: 999px;
    background: var(--accent);
  }

  /* The same dot marks the month on the line. */
  .swatch.dot {
    flex: none;
    border-radius: 50%;
  }

  .swatch.dot.trough {
    background: var(--warning);
  }

  .swatch.dot.break-even {
    background: var(--growing-tag-text);
  }

  .cash-chart-frame {
    width: 100%;
    min-width: 0;
  }

  .cash-chart-svg {
    display: block;
    user-select: none;
  }

  .grid-line {
    stroke: var(--line);
    stroke-width: 1;
  }

  .zero-line {
    stroke: var(--border);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }

  .axis-tick {
    fill: var(--muted);
    font-size: 11px;
    text-anchor: end;
    font-variant-numeric: tabular-nums;
  }

  .x-axis,
  .month-tick {
    pointer-events: none;
  }

  .month-tick {
    text-anchor: middle;
  }

  .month-tick.active {
    fill: var(--text);
    font-weight: 700;
  }

  .month-slot {
    cursor: pointer;
  }

  .month-slot:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .slot-backdrop {
    fill: transparent;
    transition: fill 0.12s ease;
  }

  .month-slot.selected .slot-backdrop {
    fill: var(--accent-surface);
    opacity: 0.55;
  }

  @media (hover: hover) {
    .month-slot:hover .slot-backdrop {
      fill: var(--accent-surface);
      opacity: 0.55;
    }
  }

  .bar-income {
    fill: var(--chart-2);
  }

  .bar-spending {
    fill: var(--chart-3);
  }

  .net-line {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2.5;
    stroke-linejoin: round;
    stroke-linecap: round;
    pointer-events: none;
  }

  .net-node {
    fill: var(--accent);
    stroke: var(--surface);
    stroke-width: 2;
    pointer-events: none;
  }

  .net-node.trough {
    fill: var(--warning);
  }

  .net-node.break-even {
    fill: var(--growing-tag-text);
  }

  .net-node.selected {
    stroke: var(--text);
  }

  .month-inspector {
    display: grid;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .inspector-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .inspector-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .inspector-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .inspector-badge.trough {
    border: 1px solid var(--callout-warm-border);
    background: var(--callout-warm);
    color: var(--warning);
  }

  .inspector-badge.break-even {
    border: 1px solid var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .inspector-nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  /* At either end of the months, the button that can't go further keeps its box, so the pair stays a pair. */
  .inspector-nav :global(.link-button:disabled) {
    border-color: var(--line);
    background: color-mix(in srgb, var(--line) 60%, var(--surface));
  }

  .inspector-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem 1rem;
    margin: 0;
  }

  .inspector-metrics div {
    display: grid;
    gap: 0.1rem;
    min-width: 0;
  }

  .inspector-metrics dt {
    color: var(--muted);
    font-size: 0.8rem;
  }

  .inspector-metrics dd {
    margin: 0;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .inspector-metrics dd.positive {
    color: var(--success);
  }

  .inspector-metrics dd.negative {
    color: var(--problem);
  }

  @container page (max-width: 30rem) {
    .inspector-nav {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: stretch;
      width: 100%;
      gap: 0.5rem;
    }

    .inspector-nav :global(.link-button) {
      width: 100%;
      min-width: 0;
      gap: 0.2rem;
      padding: 0.4rem 0.2rem;
      font-size: 0.85rem;
    }
  }

  @container page (max-width: 17em) {
    .inspector-nav,
    .inspector-metrics {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @container page (min-width: 44rem) {
    .inspector-metrics {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
</style>
