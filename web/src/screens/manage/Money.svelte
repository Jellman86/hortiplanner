<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import FileDown from "@lucide/svelte/icons/file-down";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import X from "@lucide/svelte/icons/x";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import {
    buildLedgerSeries,
    defaultVatMode,
    formatMonthLong,
    formatMonthShort,
    periodChoices,
    periodSummaryLabel,
    signedMoney,
    summaryOwed,
    unpaidBillsLabel,
    unpaidInvoicesLabel,
    vatChoices,
    vatModeSentence,
    type LedgerMonthRow,
    type MoneyPeriod,
    type VatMode,
  } from "../../lib/money";
  import type { Column } from "../../lib/table";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import { money } from "../../lib/work";
  import { aboutMoney, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import BarList from "../BarList.svelte";
  import DataTable from "../DataTable.svelte";
  import DayPicker from "../DayPicker.svelte";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import SeasonalCashChart from "./SeasonalCashChart.svelte";

  let {
    onBack,
    onFigures,
    onAsk,
  }: {
    onBack: () => void;
    /** Opens Figures, where what each batch cost and made is shown. */
    onFigures?: () => void;
    onAsk?: (about: AskAbout) => void;
  } = $props();

  const today = () => isoDay(new Date());

  let takings = $state<Schemas["TakingResponse"][]>([]);
  let summary = $state<Schemas["MoneySummary"] | null>(null);
  let period = $state<MoneyPeriod>("12m");
  let vatMode = $state<VatMode>("inc");
  let vatModeChosen = $state(false);
  let showAllMonths = $state(false);
  let takingFormOpen = $state(false);
  let takenOn = $state(today());
  let amount = $state("");
  let notes = $state("");
  let problem = $state("");
  let formProblem = $state("");

  const setProblem = (message: string) => (problem = message);

  async function load() {
    const [takingsRes, summaryRes] = await Promise.all([
      api.GET("/api/money/takings"),
      api.GET("/api/money/summary"),
    ]);
    takings = takingsRes.data ?? [];
    const nextSummary = summaryRes.data ?? null;
    if (nextSummary && !vatModeChosen) {
      vatMode = defaultVatMode(nextSummary.vatRegistered);
    }
    summary = nextSummary;
  }

  onMount(() => attempt(load, setProblem));

  function toggleTakingForm() {
    takingFormOpen = !takingFormOpen;
    formProblem = "";
  }

  function closeTakingForm() {
    takingFormOpen = false;
    formProblem = "";
  }

  function choosePeriod(next: MoneyPeriod) {
    period = next;
    showAllMonths = false;
  }

  function chooseVatMode(next: VatMode) {
    vatMode = next;
    vatModeChosen = true;
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    formProblem = "";

    return attempt(
      async () => {
        const { response } = await api.POST("/api/money/takings", {
          body: { takenOn, amount: Number(amount), notes: notes || null },
        });

        if (response.ok) {
          amount = "";
          notes = "";
          takingFormOpen = false;
          formProblem = "";
          await load();
        } else {
          formProblem =
            response.status === 409
              ? "Takings are already entered for that day. Void them first if you need to enter them again."
              : "Please check the date and amount.";
        }
      },
      (message) => (formProblem = message),
    );
  };

  type Taking = Schemas["TakingResponse"];

  const ledger = $derived(buildLedgerSeries(summary, period, vatMode));
  const owed = $derived(summaryOwed(summary, vatMode));
  const ledgerRowsDesc = $derived([...ledger.rows].reverse());
  const visibleLedgerRows = $derived(
    showAllMonths ? ledgerRowsDesc : ledgerRowsDesc.slice(0, 6),
  );
  const showSpendingMix = $derived(
    isOn("Purchases") && ledger.spendingMix.length > 0,
  );

  const takingColumns: Column<Taking>[] = [
    {
      label: "Day",
      value: (taking) => taking.takenOn,
      text: (taking) => dayLabel(taking.takenOn),
    },
    {
      label: "Taken",
      value: (taking) => Number(taking.amount),
      text: (taking) => money(Number(taking.amount)),
      numeric: true,
    },
    { label: "Notes", value: (taking) => taking.notes ?? "" },
  ];

  const monthColumns: Column<LedgerMonthRow>[] = [
    {
      label: "Month",
      value: (row) => row.month,
      text: (row) => formatMonthShort(row.month),
    },
    {
      label: "Income",
      value: (row) => row.income,
      text: (row) => money(row.income),
      numeric: true,
    },
    {
      label: "Spending",
      value: (row) => row.spending,
      text: (row) => money(row.spending),
      numeric: true,
    },
    {
      label: "Difference",
      value: (row) => row.difference,
      text: (row) => signedMoney(row.difference),
      numeric: true,
    },
    {
      label: "Running net",
      value: (row) => row.runningNet,
      text: (row) => signedMoney(row.runningNet),
      numeric: true,
      strong: true,
    },
  ];

  const voidTaking = (taking: Schemas["TakingResponse"]) => {
    if (!confirm(`Void the takings for ${dayLabel(taking.takenOn)}?`)) {
      return;
    }

    return attempt(async () => {
      await api.POST("/api/money/takings/{id}/void", {
        params: { path: { id: taking.id } },
      });
      await load();
    }, setProblem);
  };
  const subject = $derived(aboutMoney());
  describePage(() => ({ page: "Money", about: subject, showing: null }));
</script>

{#snippet takingActions(taking: Taking)}
  <button class="link-button danger-link" onclick={() => voidTaking(taking)}
    ><Trash2 size={16} aria-hidden="true" />Void</button
  >
{/snippet}

<main>
  <h1>Money</h1>
  <HubNav page="money" />

  {#if isOn("Costs") && onFigures}
    <div class="card done stack tight">
      <p>
        Money shows what the nursery took and spent. What each batch cost and
        made is under Figures.
      </p>
      <div>
        <button class="secondary" onclick={onFigures}
          >Go to Figures <ArrowRight size={16} aria-hidden="true" /></button
        >
      </div>
    </div>
  {/if}

  <div class="money-toolbar">
    <p class="muted money-subtitle">
      Track what the nursery has taken, spent and still owes across the seasons.
    </p>
    <div class="money-toolbar-actions">
      <AskAboutButton about={subject} {onAsk} />
      <button
        type="button"
        aria-expanded={takingFormOpen}
        onclick={toggleTakingForm}
        use:tooltip={helpCopy.money.addTakings}
      >
        <Plus size={16} aria-hidden="true" />
        Add a day's takings
      </button>
      <a
        class="button secondary"
        href="/api/money/export.csv"
        download
        use:tooltip={helpCopy.money.exportCsv}
        ><FileDown size={16} aria-hidden="true" /> Download the takings and spending
        for the accountant (CSV)</a
      >
    </div>
  </div>

  {#if takingFormOpen}
    <section class="card stack taking-drawer" aria-label="Add a day's takings">
      <form class="stack" onsubmit={save}>
        <h2 class="form-heading">Add a day's takings</h2>
        <DayPicker bind:value={takenOn} label="Date" />
        <label
          >Amount taken (£) <input
            bind:value={amount}
            inputmode="decimal"
            required
          /></label
        >
        <label>Notes <input bind:value={notes} /></label>
        {#if formProblem}<p class="problem" role="alert">{formProblem}</p>{/if}
        <div class="row form-actions">
          <button type="submit">Save takings</button>
          <button type="button" class="secondary" onclick={closeTakingForm}>
            <X size={16} aria-hidden="true" />
            Cancel
          </button>
        </div>
      </form>
    </section>
  {/if}

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if !summary && !problem}
    <p class="muted" role="status">Working out the figures…</p>
  {/if}

  {#if summary}
    <section
      class="stack ledger-controls-wrap"
      aria-label="Ledger view options"
    >
      <div class="ledger-controls">
        <div class="control-group">
          <p class="control-label" id="ledger-period-label">Months to show</p>
          <div
            class="segmented"
            role="group"
            aria-labelledby="ledger-period-label"
          >
            {#each periodChoices as choice (choice.value)}
              <button
                type="button"
                class={period === choice.value ? "" : "secondary"}
                aria-pressed={period === choice.value}
                onclick={() => choosePeriod(choice.value)}
              >
                {choice.label}
              </button>
            {/each}
          </div>
        </div>

        <div class="control-group">
          <div class="label-with-help">
            <p class="control-label" id="ledger-vat-label">VAT on figures</p>
            <HelpTip topic="VAT on figures" text={helpCopy.money.vatToggle} />
          </div>
          <div
            class="segmented two"
            role="group"
            aria-labelledby="ledger-vat-label"
          >
            {#each vatChoices as choice (choice.value)}
              <button
                type="button"
                class={vatMode === choice.value ? "" : "secondary"}
                aria-pressed={vatMode === choice.value}
                onclick={() => chooseVatMode(choice.value)}
              >
                {choice.label}
              </button>
            {/each}
          </div>
        </div>
      </div>

      <p class="muted ledger-vat-note">
        {vatModeSentence(owed.vatRegistered, vatMode)}
      </p>
    </section>

    <div class="stat-tiles money-kpis">
      <div class="stat-tile">
        <strong>{money(ledger.totalIncome)}</strong>
        <span>Income logged ({periodSummaryLabel(period).toLowerCase()})</span>
      </div>
      {#if isOn("Purchases")}
        <div class="stat-tile">
          <strong>{money(ledger.totalSpending)}</strong>
          <span
            >Spending logged ({periodSummaryLabel(period).toLowerCase()})</span
          >
        </div>
        <div class="stat-tile">
          <strong>{money(owed.owedToSuppliers)}</strong>
          <span
            >Still owed to suppliers ({unpaidBillsLabel(
              owed.unpaidPurchases,
            ).toLowerCase()})</span
          >
        </div>
      {/if}
      {#if isOn("Invoices")}
        <div class="stat-tile">
          <strong>{money(owed.owedByCustomers)}</strong>
          <span
            >Still owed by customers ({unpaidInvoicesLabel(
              owed.unpaidInvoices,
            ).toLowerCase()})</span
          >
        </div>
      {/if}
    </div>

    {#if isOn("Purchases") && !summary.countsNotForNursery && Number(summary.notForNurseryLeftOut) > 0}
      <p class="muted not-for-nursery-note">
        {money(
          vatMode === "ex"
            ? Number(summary.notForNurseryLeftOutNet)
            : Number(summary.notForNurseryLeftOut),
        )} of items marked as not for the nursery is left out of spending. You can
        count it in Nursery details.
      </p>
    {/if}

    <SeasonalCashChart
      series={ledger}
      periodLabel={periodSummaryLabel(period)}
      vatLabel={vatMode === "ex" ? "Excluding VAT" : "Including VAT"}
    />

    {#if showSpendingMix || ledgerRowsDesc.length > 0}
      <div class="money-analytics">
        {#if showSpendingMix}
          <section class="card stack spending-mix">
            <div class="heading-with-help">
              <h2>Where the money went</h2>
              <HelpTip
                topic="spending categories"
                text={helpCopy.money.spendingMix}
              />
            </div>
            <p class="muted">
              How spending in this period was split across what you bought.
            </p>
            <BarList
              caption="Spending by what was bought"
              series={3}
              rows={ledger.spendingMix.map((item) => ({
                label: item.label,
                value: item.amount,
                text: `${money(item.amount)} (${item.percentage}%)`,
              }))}
            />
          </section>
        {/if}

        {#if ledgerRowsDesc.length > 0}
          <section class="card stack ledger-monthly-card">
            <h2>Monthly ledger</h2>
            <!-- On a phone, one card with a row for each month. -->
            <ul class="narrow-only takings-list ledger-mobile-list" role="list">
              {#each visibleLedgerRows as row (row.month)}
                <li>
                  <div class="stack tight month-row-main">
                    <strong>{formatMonthLong(row.month)}</strong>
                    <span class="muted month-meta">
                      Income: {money(row.income)} · Spending: {money(
                        row.spending,
                      )}
                    </span>
                  </div>
                  <div class="stack tight month-figures">
                    <span class="muted"
                      >Difference: {signedMoney(row.difference)}</span
                    >
                    <strong>Net: {signedMoney(row.runningNet)}</strong>
                  </div>
                </li>
              {/each}
            </ul>

            <div class="wide-only">
              <DataTable
                rows={visibleLedgerRows}
                columns={monthColumns}
                key={(row) => row.month}
                caption="Monthly ledger"
              />
            </div>

            {#if ledgerRowsDesc.length > 6}
              <div>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (showAllMonths = !showAllMonths)}
                >
                  {showAllMonths ? "Show recent 6 months" : "Show all months"}
                </button>
              </div>
            {/if}
          </section>
        {/if}
      </div>
    {/if}
  {/if}

  <section
    class="stack recent-takings"
    aria-labelledby="recent-takings-heading"
  >
    <h2 id="recent-takings-heading" class="table-heading">Recent takings</h2>
    {#if takings.length > 0}
      <!-- On a phone, one card with a row for each day's takings. -->
      <ul class="narrow-only card takings-list" role="list">
        {#each takings as taking (taking.id)}
          <li>
            <span class="stack-tight">
              <strong
                >{dayLabel(taking.takenOn)}: {money(
                  Number(taking.amount),
                )}</strong
              >
              {#if taking.notes}<span class="muted">{taking.notes}</span>{/if}
            </span>
            {@render takingActions(taking)}
          </li>
        {/each}
      </ul>
      <div class="wide-only">
        <DataTable
          rows={takings}
          columns={takingColumns}
          key={(taking) => taking.id}
          caption="Recent takings"
          actions={takingActions}
        />
      </div>
    {:else}
      <p class="note-empty muted">No takings have been entered yet.</p>
    {/if}
  </section>

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  .money-toolbar {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .money-subtitle {
    max-width: var(--page-focused);
  }

  .money-toolbar-actions {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .taking-drawer {
    max-width: var(--page-focused);
  }

  .ledger-controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.85rem;
    align-items: end;
  }

  .control-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
  }

  .control-label {
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 600;
    margin: 0;
  }

  .label-with-help,
  .heading-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .heading-with-help h2 {
    margin: 0;
  }

  .ledger-vat-note {
    max-width: var(--page-focused);
    font-size: 0.92rem;
  }

  .money-kpis {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.25rem), 1fr));
  }

  .money-kpis .stat-tile {
    min-width: 0;
  }

  .money-kpis .stat-tile strong {
    font-size: clamp(1.2rem, 2.4cqi, 1.7rem);
    overflow-wrap: break-word;
  }

  .money-analytics {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    align-items: start;
  }

  .spending-mix :global(.bar-list) {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.2rem;
  }

  .spending-mix :global(.bar-list dd) {
    margin-bottom: 0.45rem;
    white-space: nowrap;
  }

  .spending-mix :global(.bar-list .bar) {
    flex: 0 1 auto;
  }

  .ledger-mobile-list {
    padding: 0;
  }

  .ledger-mobile-list li {
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 0.4rem 0.75rem;
  }

  .month-row-main {
    flex: 1 1 9.5rem;
    min-width: 0;
  }

  .month-meta {
    font-size: 0.85rem;
  }

  .ledger-mobile-list .month-figures {
    margin-left: auto;
    font-size: 0.9rem;
  }

  .ledger-mobile-list .month-figures > * {
    white-space: nowrap;
  }

  .ledger-monthly-card :global(.data-table th),
  .ledger-monthly-card :global(.data-table td) {
    padding: 0.55rem 0.55rem;
    font-size: 0.9rem;
  }

  .ledger-monthly-card :global(.data-table td.numeric) {
    white-space: nowrap;
  }

  .recent-takings .table-heading {
    margin-top: 0.25rem;
  }

  @container page (max-width: 30rem) {
    .money-kpis .stat-tile {
      padding: 0.75rem 0.8rem;
    }
  }

  @container page (min-width: 34rem) {
    .spending-mix :global(.bar-list) {
      grid-template-columns: minmax(8rem, 12.5rem) minmax(0, 1fr);
      gap: 0.5rem 0.75rem;
    }

    .spending-mix :global(.bar-list dd) {
      margin-bottom: 0;
    }
  }

  @container page (min-width: 44rem) {
    .money-toolbar-actions {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }

    .ledger-controls {
      grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
      gap: 1rem;
    }
  }

  /* Side by side only where every column of the ledger fits beside what the money went on. */
  @container page (min-width: 74rem) {
    .money-analytics:has(> :nth-child(2)) {
      grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    }
  }
</style>
