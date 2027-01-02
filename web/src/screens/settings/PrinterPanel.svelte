<script lang="ts">
  import ArrowDownToLine from "@lucide/svelte/icons/arrow-down-to-line";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import LoaderCircle from "@lucide/svelte/icons/loader-circle";
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { onMount, type Snippet } from "svelte";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import {
    describeIdentity,
    describeLiveStatus,
    printProblems,
    type PrinterAction,
    type PrinterStatusResponse,
  } from "../../lib/printing";

  // How the printer is at this moment, kept up to date while the page is open, with the controls used every day.
  let {
    printerId,
    busy,
    act,
    note,
  }: {
    printerId: string;
    /** What the page is sending or saving, or empty. */
    busy: string;
    /** Sends one action, and answers whether the printer took it. */
    act: (action: PrinterAction, done: string) => Promise<boolean>;
    /** How the last action here went. */
    note: Snippet;
  } = $props();

  const EVERY_MS = 5_000;
  /** Ten minutes of checks with nobody touching the page, and it stops asking. */
  const MOST_UNPROMPTED = 120;

  let status = $state<PrinterStatusResponse | null>(null);
  let trouble = $state("");
  let asking = false;
  let asked = $state(false);
  let unprompted = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const reply = $derived(
    trouble
      ? { level: "problem" as const, summary: trouble }
      : status
        ? describeLiveStatus(status)
        : null,
  );
  // A printer that can't say whether it's paused is offered both.
  const paused = $derived(status?.liveStatus?.paused ?? null);

  function plan(wait = EVERY_MS) {
    clearTimeout(timer);
    // A printer that only ever takes labels has nothing new to say.
    const worthAsking = trouble || status?.liveStatus;
    if (wait < EVERY_MS || (worthAsking && unprompted < MOST_UNPROMPTED)) {
      timer = setTimeout(() => {
        if (document.hidden || busy || asking) {
          plan();
          return;
        }
        unprompted += 1;
        void ask();
      }, wait);
    }
  }

  async function ask() {
    clearTimeout(timer);
    asking = true;
    // Its model never changes, so only how it is needs asking again.
    const stateOnly = Boolean(status?.identity);
    try {
      const { data, error } = await api.GET("/api/printers/{id}/status", {
        params: { path: { id: printerId }, query: { stateOnly } },
      });
      if (!data) {
        const why = (error as { problem?: string } | undefined)?.problem ?? "";
        trouble = printProblems[why] ?? printProblems.unreachable;
      } else {
        trouble = "";
        // No answer to a second question only means it's busy, so what it said before still stands.
        if (data.liveStatus || !stateOnly) {
          status = {
            ...data,
            identity: data.identity ?? status?.identity ?? null,
          };
        }
      }
    } catch {
      trouble = i18n.m.common.offline;
    } finally {
      asking = false;
      asked = false;
      plan();
    }
  }

  function checkAgain() {
    unprompted = 0;
    asked = true;
    void ask();
  }

  /** Asks again shortly, once the printer has had time to do what it was just told. */
  export function checkSoon() {
    unprompted = 0;
    plan(1_200);
  }

  async function press(action: PrinterAction, done: string) {
    if (await act(action, done)) checkSoon();
  }

  onMount(() => {
    void ask();
    return () => clearTimeout(timer);
  });
</script>

<section class="card panel" aria-labelledby="printer-now">
  <div class="now">
    <span
      class="sign"
      class:warn={reply?.level === "warn"}
      class:bad={reply?.level === "problem"}
      class:unknown={!reply}
      aria-hidden="true"
    >
      {#if !reply}
        <LoaderCircle size={22} />
      {:else if reply.level === "ready"}
        <CircleCheck size={22} />
      {:else if reply.level === "warn"}
        <TriangleAlert size={22} />
      {:else}
        <CircleX size={22} />
      {/if}
    </span>
    <div class="words">
      <h2 id="printer-now">{i18n.m.settings.printerPanel.thePrinterNow}</h2>
      <p class="summary" role="status">
        {reply?.summary ?? i18n.m.settings.printerPanel.askingThePrinterHowItIs}
      </p>
      {#if status?.identity && !trouble}
        <p class="muted model">{describeIdentity(status.identity)}</p>
      {/if}
    </div>
  </div>
  <div class="controls">
    <button
      type="button"
      class="small-button"
      disabled={!!busy}
      onclick={() =>
        void press(
          "FeedLabel",
          i18n.m.settings.printerPanel.thePrinterIsFeedingOneLabel,
        )}
    >
      <ArrowDownToLine size={16} aria-hidden="true" />
      {i18n.m.settings.printerPanel.feedOneLabel}
    </button>
    {#if paused !== true}
      <button
        type="button"
        class="small-button"
        disabled={!!busy}
        onclick={() =>
          void press(
            "Pause",
            i18n.m.settings.printerPanel.thePrinterStopsAfterTheLabel,
          )}
      >
        <Pause size={16} aria-hidden="true" />
        {i18n.m.settings.printerPanel.pausePrinting}
      </button>
    {/if}
    {#if paused !== false}
      <button
        type="button"
        class="small-button"
        class:resume={paused}
        disabled={!!busy}
        onclick={() => void press("Resume", "")}
      >
        <Play size={16} aria-hidden="true" />
        {i18n.m.settings.printerAdjust.resumePrinting}
      </button>
    {/if}
    <button
      type="button"
      class="small-button"
      disabled={!!busy}
      onclick={() =>
        void press(
          "CancelQueue",
          i18n.m.settings.printerAdjust.theLabelsWaitingInThePrinter,
        )}
    >
      <CircleX size={16} aria-hidden="true" />
      {i18n.m.settings.printerAdjust.clearThePrintQueue}
    </button>
    <button
      type="button"
      class="small-button"
      disabled={!!busy || asked}
      onclick={checkAgain}
    >
      <RefreshCw size={16} aria-hidden="true" />
      {asked
        ? i18n.m.settings.printerAdjust.checking
        : i18n.m.settings.printerPanel.checkAgain}
    </button>
  </div>
  {@render note()}
</section>

<style>
  .panel {
    display: grid;
    gap: 0.9rem;
  }

  .now {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    min-width: 0;
  }

  .sign {
    display: grid;
    flex: none;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 1px solid var(--growing-border);
    border-radius: 999px;
    background: var(--growing-surface);
    color: var(--growing-tag-text);
  }

  .sign.warn {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
    color: var(--warning);
  }

  .sign.bad {
    border-color: var(--callout-problem-border);
    background: var(--callout-problem);
    color: var(--problem);
  }

  .sign.unknown {
    border-color: var(--line);
    background: var(--surface-subtle);
    color: var(--muted);
  }

  .words {
    min-width: 0;
  }

  h2 {
    margin: 0;
    color: var(--muted);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 600;
  }

  p {
    margin: 0;
  }

  .summary {
    font-size: 1.1rem;
    font-weight: 700;
    line-height: 1.35;
  }

  .model {
    margin-top: 0.15rem;
    font-size: 0.92rem;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  /* The way out of a paused printer is the one to press. */
  .controls .resume {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  /* Two to a row on a phone or tablet, so the buttons line up and are easy to press. */
  @container page (max-width: 48rem) {
    .controls {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .controls > button {
      align-self: stretch;
      padding-inline: 0.5rem;
    }
  }

  /* On a desk the buttons sit beside what the printer says, with the last result underneath both. */
  @container page (min-width: 64rem) {
    .panel {
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
    }

    .panel > :global(:nth-child(n + 3)) {
      grid-column: 1 / -1;
    }
  }
</style>
