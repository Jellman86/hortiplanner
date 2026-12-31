<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileDown from "@lucide/svelte/icons/file-down";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel } from "../../lib/dates";
  import { isoDay, longDay } from "../../lib/days";
  import { isOn } from "../../lib/features.svelte";
  import { reveal } from "../../lib/reveal";
  import {
    buildLedgerSeries,
    defaultVatMode,
    exportRangeChoices,
    formatMonthLong,
    formatMonthShort,
    moneyExportRange,
    periodChoices,
    incomeLoggedLabel,
    periodSummaryLabel,
    spendingLoggedLabel,
    signedMoney,
    summaryOwed,
    vatChoices,
    vatModeSentence,
    type LedgerMonthRow,
    type MoneyExportRange,
    type MoneyPeriod,
    type VatMode,
  } from "../../lib/money";
  import type { Column } from "../../lib/table";
  import { helpCopy } from "../../lib/helpCopy";
  import { attempt, type Schemas } from "../../lib/types";
  import { money } from "../../lib/work";
  import { aboutMoney, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import BarList from "../BarList.svelte";
  import DataTable from "../DataTable.svelte";
  import DayPicker from "../DayPicker.svelte";
  import FormFooter from "../FormFooter.svelte";
  import HelpTip from "../HelpTip.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import SeasonalCashChart from "./SeasonalCashChart.svelte";
  import { narrowNav } from "../../lib/screen";
  import { formatPercent, i18n } from "../../lib/i18n";

  let {
    startNew = false,
    onBack,
    onAsk,
    onOpenUnpaidPurchases,
    onOpenUnpaidInvoices,
  }: {
    /** Opened from + New, so the form for a day's takings is ready. */
    startNew?: boolean;
    onBack: () => void;
    onAsk?: (about: AskAbout) => void;
    onOpenUnpaidPurchases?: () => void;
    onOpenUnpaidInvoices?: () => void;
  } = $props();

  const today = () => isoDay(new Date());

  const loader = createLoader(
    i18n.m.money.money.moneyFiguresCouldntBeLoadedJust,
  );
  let takings = $state<Schemas["TakingResponse"][]>([]);
  let summary = $state<Schemas["MoneySummary"] | null>(null);
  let period = $state<MoneyPeriod>("12m");
  let exportRange = $state<MoneyExportRange>("all");
  let vatMode = $state<VatMode>("inc");
  let vatModeChosen = $state(false);
  let showAllMonths = $state(false);
  let takingsExtra = $state(0);
  // Wherever the takings come before the months and the chart, only the newest few stand between them.
  const takingsLimit = $derived((narrowNav.current ? 5 : 25) + takingsExtra);
  let takingFormOpen = $state(untrack(() => startNew));
  let addButton = $state<HTMLButtonElement | null>(null);
  let takenOn = $state(today());
  let amount = $state("");
  let notes = $state("");
  let problem = $state("");
  let formProblem = $state("");

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [takingsRes, summaryRes] = await Promise.all([
          api.GET("/api/money/takings"),
          api.GET("/api/money/summary"),
        ]);
        takings = expectLoaded(
          takingsRes,
          i18n.m.money.money.moneyFiguresCouldntBeLoadedJust,
        );
        const nextSummary = expectLoaded(
          summaryRes,
          i18n.m.money.money.moneyFiguresCouldntBeLoadedJust,
        );
        if (!vatModeChosen) {
          vatMode = defaultVatMode(nextSummary.vatRegistered);
        }
        summary = nextSummary;
      },
      { reset },
    );
  }

  onMount(() => void load());

  function openTakingForm() {
    if (takingFormOpen) return;
    takingFormOpen = true;
    formProblem = "";
    saved = null;
  }

  function closeTakingForm() {
    takingFormOpen = false;
    formProblem = "";
    void tick().then(() => {
      if (addButton?.isConnected && !addButton.hasAttribute("aria-hidden")) {
        addButton.focus();
      }
    });
  }

  function choosePeriod(next: MoneyPeriod) {
    period = next;
    showAllMonths = false;
  }

  function chooseVatMode(next: VatMode) {
    vatMode = next;
    vatModeChosen = true;
  }

  // What was just saved, said beside where the form was, as the list it joins is far down the page.
  let saved = $state<{ id: string; day: string; amount: number } | null>(null);
  let undoing = $state(false);

  const undoSaved = () =>
    attempt(async () => {
      if (!saved || undoing) return;
      undoing = true;
      problem = "";
      try {
        const { response } = await api.POST("/api/money/takings/{id}/void", {
          params: { path: { id: saved.id } },
        });
        if (!response.ok) {
          problem = i18n.m.money.money.thoseTakingsCouldntBeVoidedJust;
          return;
        }
        saved = null;
        await load();
      } finally {
        undoing = false;
      }
    }, setProblem);

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    formProblem = "";
    const entry = { day: takenOn, amount: Number(amount) };

    return attempt(
      async () => {
        const { data, response } = await api.POST("/api/money/takings", {
          body: { takenOn, amount: Number(amount), notes: notes || null },
        });

        if (response.ok) {
          amount = "";
          notes = "";
          takingFormOpen = false;
          formProblem = "";
          saved = data ? { id: data.id, ...entry } : null;
          await load();
        } else {
          formProblem =
            response.status === 409
              ? i18n.m.money.money.takingsAreAlreadyEnteredForThat
              : i18n.m.money.money.pleaseCheckTheDateAndAmount;
        }
      },
      (message) => (formProblem = message),
    );
  };

  type Taking = Schemas["TakingResponse"];

  const exportLink = $derived(moneyExportRange(exportRange));
  const rolling12Income = $derived(Number(summary?.rolling12MonthsIncome ?? 0));
  const vatThresholdLevel = $derived(summary?.vatThresholdLevel ?? "None");
  const ledger = $derived(buildLedgerSeries(summary, period, vatMode));
  const owed = $derived(summaryOwed(summary));
  const ledgerRowsDesc = $derived([...ledger.rows].reverse());
  const visibleLedgerRows = $derived(
    showAllMonths ? ledgerRowsDesc : ledgerRowsDesc.slice(0, 6),
  );
  const visibleTakings = $derived(takings.slice(0, takingsLimit));
  const showSpendingMix = $derived(
    isOn("Purchases") && ledger.spendingMix.length > 0,
  );

  const takingColumns: Column<Taking>[] = [
    {
      get label() {
        return i18n.m.money.money.day;
      },
      value: (taking) => taking.takenOn,
      text: (taking) => dayLabel(taking.takenOn),
    },
    {
      get label() {
        return i18n.m.money.money.taken;
      },
      value: (taking) => Number(taking.amount),
      text: (taking) => money(Number(taking.amount)),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.money.notes;
      },
      value: (taking) => taking.notes ?? "",
    },
  ];

  const monthColumns: Column<LedgerMonthRow>[] = [
    {
      get label() {
        return i18n.m.money.money.month;
      },
      value: (row) => row.month,
      text: (row) => formatMonthShort(row.month),
    },
    {
      get label() {
        return i18n.m.money.money.income;
      },
      value: (row) => row.income,
      text: (row) => money(row.income),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.money.spending;
      },
      value: (row) => row.spending,
      text: (row) => money(row.spending),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.money.difference;
      },
      value: (row) => row.difference,
      text: (row) => signedMoney(row.difference),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.money.money.runningTotal;
      },
      value: (row) => row.runningNet,
      text: (row) => signedMoney(row.runningNet),
      numeric: true,
      strong: true,
    },
  ];

  const voidTaking = (taking: Schemas["TakingResponse"]) => {
    if (
      !confirm(
        i18n.t(i18n.m.money.money.voidTheTakingsFor, {
          takenOn: dayLabel(taking.takenOn),
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      const { response } = await api.POST("/api/money/takings/{id}/void", {
        params: { path: { id: taking.id } },
      });
      if (!response.ok) {
        problem = i18n.m.money.money.thoseTakingsCouldntBeVoidedJust;
        return;
      }
      if (saved?.id === taking.id) saved = null;
      await load();
    }, setProblem);
  };
  const subject = $derived(aboutMoney());
  describePage(() => ({
    page: i18n.m.nav.pages.money,
    about: subject,
    showing: null,
  }));
</script>

{#snippet takingActions(taking: Taking)}
  <button
    type="button"
    class="secondary destructive void-taking-btn"
    aria-label={i18n.t(i18n.m.money.money.voidTheTakingsFor2, {
      takenOn: dayLabel(taking.takenOn),
    })}
    onclick={() => voidTaking(taking)}
  >
    <Trash2 size={16} aria-hidden="true" />{i18n.m.money.money.void}
  </button>
{/snippet}

<main class="page-wide">
  <PageHeader
    title={i18n.m.money.money.money}
    helpTopic={i18n.m.money.money.moneyFigures}
    helpText={i18n.m.money.money.salesAndSpendingUseTheDates}
    actionLabel={!loader.failed ? i18n.m.money.money.addADaysTakings : ""}
    actionDisabled={!loader.loaded}
    actionHidden={takingFormOpen}
    actionExpanded={takingFormOpen}
    bind:actionEl={addButton}
    onAction={openTakingForm}
  >
    {#snippet extra()}
      <AskAboutButton about={subject} {onAsk} />
    {/snippet}
  </PageHeader>
  <HubNav page="money" />

  {#if loader.loading}
    <Loading text={i18n.m.money.moneyFigures.workingOutTheFigures} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if takingFormOpen}
      <section
        class="card stack taking-drawer"
        aria-label={i18n.m.money.money.addADaysTakings}
      >
        <form class="stack" onsubmit={save}>
          <h2 class="form-heading">{i18n.m.money.money.addADaysTakings}</h2>
          <p class="muted">{helpCopy.money.addTakings}</p>
          <DayPicker bind:value={takenOn} label={i18n.m.money.money.date} />
          <label>
            {i18n.m.money.money.amountTaken}
            <input bind:value={amount} inputmode="decimal" required />
          </label>
          <label>{i18n.m.money.money.notes} <input bind:value={notes} /></label>
          <FormFooter
            primaryLabel={i18n.m.money.money.saveTakings}
            primaryType="submit"
            cancelLabel={i18n.m.common.cancel}
            onCancel={closeTakingForm}
            problem={formProblem}
            quiet
          />
        </form>
      </section>
    {/if}

    {#if saved}
      <div class="card done row" role="status" use:reveal={saved.id}>
        <strong class="grow">
          {i18n.t(i18n.m.money.money.takingsSaved, {
            amount: money(saved.amount),
            day: longDay(saved.day),
          })}
        </strong>
        <button
          type="button"
          class="secondary"
          disabled={undoing}
          onclick={undoSaved}
        >
          <Undo2 size={16} aria-hidden="true" />
          {i18n.m.common.undo}
        </button>
      </div>
    {/if}

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    {#if summary}
      {#if !summary.vatRegistered && vatThresholdLevel !== "None" && vatThresholdLevel !== "Registered"}
        <section
          class="card stack tight"
          class:caution={vatThresholdLevel === "Exceeded"}
          class:notice={vatThresholdLevel !== "Exceeded"}
          role="status"
          aria-label={i18n.m.money.money.ukVatRegistrationThreshold}
        >
          <strong>
            {#if vatThresholdLevel === "Exceeded"}
              {i18n.m.money.money.loggedSalesOverTheLast12}
            {:else if vatThresholdLevel === "NearLimit"}
              {i18n.m.money.money.loggedSalesOverTheLast122}
            {:else}
              {i18n.m.money.money.keepAnEyeOnThe90}
            {/if}
          </strong>
          <p>
            {i18n.t(i18n.m.money.money.salesLoggedInHortiplannerOverThe, {
              rolling12Income: money(rolling12Income),
            })}
          </p>
          <p class="muted">
            {i18n.m.money.money.fromApril2027SoleTradersWith}
          </p>
          <div class="row">
            <a
              class="small-button"
              href="https://www.gov.uk/register-for-vat"
              target="_blank"
              rel="noopener"
            >
              <ExternalLink size={16} aria-hidden="true" />
              {i18n.m.money.money.govUkRegisterForVat}
            </a>
            <a
              class="small-button"
              href="https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax"
              target="_blank"
              rel="noopener"
            >
              <ExternalLink size={16} aria-hidden="true" />
              {i18n.m.money.money.govUkMakingTaxDigital}
            </a>
          </div>
        </section>
      {/if}
    {/if}

    <div class="stack money-sections">
      {#if summary}
        <div class="stack money-summary-flow">
          <section
            class="stack ledger-controls-wrap"
            aria-label={i18n.m.money.money.ledgerViewOptions}
          >
            <div class="ledger-controls">
              <div class="control-group">
                <p class="control-label" id="ledger-period-label">
                  {i18n.m.money.money.monthsToShow}
                </p>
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
                  <p class="control-label" id="ledger-vat-label">
                    {i18n.m.money.money.vatOnFigures}
                  </p>
                  <HelpTip
                    topic={i18n.m.money.money.vatOnFigures}
                    text={helpCopy.money.vatToggle}
                  />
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
              {i18n.t(i18n.m.money.money.balancesNotPaidYetIncludeVat, {
                vatRegistered: vatModeSentence(owed.vatRegistered, vatMode),
              })}
            </p>
          </section>

          <div class="stat-tiles money-kpis">
            <div class="stat-tile">
              <strong>{money(ledger.totalIncome)}</strong>
              <span>
                {incomeLoggedLabel(period)}
              </span>
            </div>
            {#if isOn("Purchases")}
              <div class="stat-tile">
                <strong>{money(ledger.totalSpending)}</strong>
                <span>
                  {spendingLoggedLabel(period)}
                </span>
              </div>
              <div class="stat-tile">
                <strong>{money(owed.owedToSuppliers)}</strong>
                {#if owed.unpaidPurchases > 0 || owed.owedToSuppliers > 0}
                  <span>
                    {owed.unpaidPurchases > 0
                      ? i18n.plural(
                          i18n.m.money.money.owedOnBills,
                          owed.unpaidPurchases,
                        )
                      : i18n.m.money.money.weOweSuppliersThis}
                  </span>
                  {#if onOpenUnpaidPurchases}
                    <button
                      type="button"
                      class="small-button money-owed-action"
                      onclick={onOpenUnpaidPurchases}
                    >
                      {i18n.m.money.money.seeWhoWeOwe}
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  {/if}
                {:else}
                  <span>{i18n.m.money.money.youDontOweSuppliersAnything}</span>
                {/if}
              </div>
            {/if}
            {#if isOn("Invoices")}
              <div class="stat-tile">
                <strong>{money(owed.owedByCustomers)}</strong>
                {#if owed.unpaidInvoices > 0 || owed.owedByCustomers > 0}
                  <span>
                    {owed.unpaidInvoices > 0
                      ? i18n.plural(
                          i18n.m.money.money.owedOnInvoices,
                          owed.unpaidInvoices,
                        )
                      : i18n.m.money.money.customersOweUsThis}
                  </span>
                  {#if onOpenUnpaidInvoices}
                    <button
                      type="button"
                      class="small-button money-owed-action"
                      onclick={onOpenUnpaidInvoices}
                    >
                      {i18n.m.money.money.seeWhoOwesUs}
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  {/if}
                {:else}
                  <span>{i18n.m.money.money.customersDontOweYouAnything}</span>
                {/if}
              </div>
            {/if}
          </div>
        </div>

        {#if isOn("Purchases") && !summary.countsNotForNursery && Number(summary.notForNurseryLeftOut) > 0}
          <p class="muted not-for-nursery-note">
            {i18n.t(i18n.m.money.money.ofItemsMarkedAsNotFor, {
              notForNurseryLeftOutNet: money(
                vatMode === "ex"
                  ? Number(summary.notForNurseryLeftOutNet)
                  : Number(summary.notForNurseryLeftOut),
              ),
            })}
          </p>
        {/if}

        <SeasonalCashChart
          series={ledger}
          periodLabel={periodSummaryLabel(period)}
          vatLabel={vatMode === "ex"
            ? i18n.m.money.money.excludingVat
            : i18n.m.money.money.includingVat}
        />

        {#if showSpendingMix || ledgerRowsDesc.length > 0}
          <div class="money-analytics">
            {#if showSpendingMix}
              <section class="card stack spending-mix">
                <div class="heading-with-help">
                  <h2>{i18n.m.money.money.whereTheMoneyWent}</h2>
                  <HelpTip
                    topic={i18n.m.money.money.spendingCategories}
                    text={helpCopy.money.spendingMix}
                  />
                </div>
                <p class="muted">
                  {i18n.m.money.money.howSpendingInThisPeriodWas}
                </p>
                <BarList
                  caption={i18n.m.money.money.spendingByWhatWasBought}
                  series={3}
                  rows={ledger.spendingMix.map((item) => ({
                    label: item.label,
                    value: item.amount,
                    text: `${money(item.amount)} (${formatPercent(item.percentage / 100, i18n.locale)})`,
                  }))}
                />
              </section>
            {/if}

            {#if ledgerRowsDesc.length > 0}
              <section class="card stack ledger-monthly-card">
                <h2>{i18n.m.money.money.monthlyLedger}</h2>
                <!-- On a phone, one card with a row for each month. -->
                <ul
                  class="narrow-only takings-list ledger-mobile-list"
                  role="list"
                >
                  {#each visibleLedgerRows as row (row.month)}
                    <li>
                      <h3>{formatMonthLong(row.month)}</h3>
                      <dl class="month-figures">
                        <div>
                          <dt>{i18n.m.money.money.income}</dt>
                          <dd>{money(row.income)}</dd>
                        </div>
                        <div>
                          <dt>{i18n.m.money.money.spending}</dt>
                          <dd>{money(row.spending)}</dd>
                        </div>
                        <div>
                          <dt>{i18n.m.money.money.difference}</dt>
                          <dd>{signedMoney(row.difference)}</dd>
                        </div>
                        <div>
                          <dt>{i18n.m.money.money.runningTotal}</dt>
                          <dd>
                            <strong>{signedMoney(row.runningNet)}</strong>
                          </dd>
                        </div>
                      </dl>
                    </li>
                  {/each}
                </ul>

                <div class="wide-only">
                  <DataTable
                    rows={ledgerRowsDesc}
                    columns={monthColumns}
                    key={(row) => row.month}
                    caption={i18n.m.money.money.monthlyLedger}
                    limit={showAllMonths ? undefined : 6}
                  />
                </div>

                {#if ledgerRowsDesc.length > 6}
                  <div>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => (showAllMonths = !showAllMonths)}
                    >
                      {showAllMonths
                        ? i18n.m.money.money.showRecent6Months
                        : i18n.m.money.money.showAllMonths}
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
        <h2 id="recent-takings-heading" class="table-heading">
          {i18n.m.money.money.recentTakings}
        </h2>
        {#if takings.length > 0}
          <!-- On a phone, one card with a row for each day's takings. -->
          <ul class="narrow-only card takings-list" role="list">
            {#each visibleTakings as taking (taking.id)}
              <li>
                <span class="stack-tight taking-day">
                  <span>{dayLabel(taking.takenOn)}</span>
                  {#if taking.notes}<span class="muted">
                      {taking.notes}
                    </span>{/if}
                </span>
                <strong class="taking-amount">
                  {money(Number(taking.amount))}
                </strong>
                {@render takingActions(taking)}
              </li>
            {/each}
          </ul>
          <div class="wide-only">
            <DataTable
              rows={takings}
              columns={takingColumns}
              key={(taking) => taking.id}
              caption={i18n.m.money.money.recentTakings}
              limit={takingsLimit}
              actions={takingActions}
            />
          </div>
          <ShowMore
            total={takings.length}
            shown={visibleTakings.length}
            noun={i18n.m.money.money.takings}
            onMore={() => (takingsExtra += 25)}
          />
        {:else}
          <p class="note-empty muted">
            {i18n.m.money.money.noTakingsHaveBeenEnteredYet}
          </p>
        {/if}
      </section>

      <section
        class="card stack tight no-print accountant-export"
        aria-label={i18n.m.money.money.exportForYourAccountant}
      >
        <h2>{i18n.m.money.money.accountantExport}</h2>
        <p class="muted">{helpCopy.money.exportCsv}</p>
        <div class="export-control">
          <label class="visually-hidden" for="money-export-range">
            {i18n.m.money.money.datesToExport}
          </label>
          <select id="money-export-range" bind:value={exportRange}>
            {#each exportRangeChoices as choice (choice.value)}
              <option value={choice.value}>{choice.label}</option>
            {/each}
          </select>
          <a class="button secondary" href={exportLink.href} download>
            <FileDown size={16} aria-hidden="true" />
            {i18n.m.money.money.downloadForTheAccountantCsv}
          </a>
        </div>
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .export-control {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    margin-top: 0.4rem;
  }

  @media (max-width: 639.98px) {
    .export-control {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }

    .export-control > select {
      width: 100%;
    }
  }

  .taking-day {
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .taking-amount {
    font-variant-numeric: tabular-nums;
  }

  .export-control > select {
    width: auto;
    max-width: 100%;
  }

  .taking-drawer {
    max-width: var(--page-focused);
  }

  .void-taking-btn {
    width: auto;
    min-height: 2.5rem;
    padding: 0.3rem 0.65rem;
    font-size: 0.86rem;
  }

  @media (max-width: 899.98px), (pointer: coarse) {
    .void-taking-btn {
      min-height: 2.75rem;
    }
  }

  .money-summary-flow {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* On a phone, show headline totals and recent takings near the top before controls, chart and ledger. */
  @media (max-width: 899.98px) {
    .money-summary-flow {
      display: contents;
    }

    .money-summary-flow > .money-kpis {
      order: 0;
    }

    .money-sections > .recent-takings {
      order: 1;
    }

    .money-summary-flow > .ledger-controls-wrap {
      order: 2;
    }

    .money-sections > .not-for-nursery-note {
      order: 3;
    }

    .money-sections > :global(.seasonal-cash-card) {
      order: 4;
    }

    .money-sections > .money-analytics {
      order: 5;
    }

    .money-sections > .accountant-export {
      order: 6;
    }
  }

  @container page (min-width: 17em) {
    .ledger-controls .segmented:not(.two) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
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

  .label-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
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
    font-size: clamp(1.1rem, 13.5cqi, 1.7rem);
    overflow-wrap: anywhere;
  }

  .money-owed-action {
    margin-top: 0.45rem;
    align-self: flex-start;
  }

  /* In a narrow tile the words matter more than the arrow, so they keep to one line, clear of the button's edge. */
  @container (max-width: 11.5rem) {
    .money-owed-action {
      padding-inline: 0.55rem;
      font-size: 0.875rem;
    }

    .money-owed-action :global(svg) {
      display: none;
    }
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

  .ledger-mobile-list {
    padding: 0;
  }

  .ledger-mobile-list li {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.3rem;
  }

  .ledger-mobile-list h3 {
    font-family: inherit;
    font-size: 1rem;
  }

  /* A line for each amount, all ending at the same edge. With room, the four sit side by side in even columns. */
  .month-figures {
    display: grid;
    gap: 0.1rem 1rem;
    margin: 0;
    font-size: 0.92rem;
  }

  .month-figures > div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 1rem;
    min-width: 0;
  }

  .month-figures dt {
    color: var(--muted);
  }

  .month-figures dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  @container page (min-width: 34rem) {
    .month-figures {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .month-figures > div {
      display: block;
    }
  }

  @container page (max-width: 17em) {
    .takings-list li {
      flex-wrap: wrap;
    }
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
    .ledger-controls {
      grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
      gap: 1rem;
    }
  }

  @container page (min-width: 56rem) {
    .ledger-controls {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    }

    .ledger-controls .segmented:not(.two) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
</style>
