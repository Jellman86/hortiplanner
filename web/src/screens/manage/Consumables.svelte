<script lang="ts">
  import { onMount } from "svelte";
  import Archive from "@lucide/svelte/icons/archive";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Hash from "@lucide/svelte/icons/hash";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import HubNav from "../HubNav.svelte";
  import FormPanel from "../FormPanel.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import Loading from "../work/Loading.svelte";
  import SupplyForm from "./SupplyForm.svelte";
  type Supply = Schemas["SupplyResponse"];
  let {
    onBack,
    onOpenPurchase,
    onPurchases,
  }: {
    onBack: () => void;
    onOpenPurchase: (id: string) => void;
    onPurchases: () => void;
  } = $props();
  let items = $state<Supply[]>([]);

  let counting = $state("");
  let moreFor = $state("");
  let addOpen = $state(false);
  let addButton = $state<HTMLButtonElement | null>(null);
  let shownCount = $state(25);
  let amount = $state<number | undefined>();
  let problem = $state("");
  /** Why a count couldn't be saved, shown in the card being counted. */
  let countProblem = $state("");
  let busy = $state(false);
  let loaded = $state(false);
  let archived = $state(false);
  const visible = $derived(
    items
      .filter((i) => i.archived === archived)
      .sort((a, b) => Number(b.needsCount) - Number(a.needsCount)),
  );
  const pagedVisible = $derived(visible.slice(0, shownCount));

  $effect(() => {
    void archived;
    shownCount = 25;
  });

  const loader = createLoader(() => i18n.m.production.consumables.loadFailed);

  async function load(reset = false) {
    problem = "";
    await loader.run(
      async () => {
        items = expectLoaded(
          await api.GET("/api/consumables", {
            params: { query: { includeArchived: true } },
          }),
          i18n.m.production.consumables.loadFailed,
        );
        loaded = true;
      },
      { reset },
    );
  }
  onMount(() => void load());

  async function change(item: Supply, archive?: boolean) {
    if (busy) return;
    if (
      archive === true &&
      !confirm(
        i18n.t(i18n.m.production.consumables.confirmStopUsing, {
          name: item.name,
        }),
      )
    ) {
      return;
    }
    busy = true;
    problem = "";
    countProblem = "";
    // A count that couldn't be saved says so in its own card. Anything else says so at the top.
    const fail = (message: string) => {
      if (archive === undefined) countProblem = message;
      else problem = message;
    };
    await attempt(async () => {
      const { response, error } = await api.PUT("/api/consumables/{id}", {
        params: { path: { id: item.id } },
        body: {
          quantity: archive === undefined ? (amount ?? null) : null,
          archived: archive,
        },
      });
      if (!response.ok) {
        fail(error?.message ?? i18n.m.production.consumables.saveFailed);
        return;
      }
      if (archive === undefined) counting = "";
      moreFor = "";
      await load();
    }, fail);
    busy = false;
  }
</script>

<main class="page-wide">
  <PageHeader
    title={i18n.m.production.consumables.title}
    helpTopic={i18n.m.production.consumables.helpTopic}
    helpText={i18n.m.production.consumables.helpText}
    actionLabel={!loader.failed
      ? i18n.m.production.consumables.addConsumable
      : ""}
    actionDisabled={!loader.loaded}
    actionHidden={addOpen}
    actionExpanded={addOpen}
    bind:actionEl={addButton}
    onAction={() => (addOpen = true)}
  />
  <HubNav page="consumables" />
  {#if loader.loading}
    <Loading text={i18n.m.production.consumables.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <FormPanel
      bind:open={addOpen}
      label={i18n.m.production.consumables.addConsumable}
      hideTrigger
      returnFocusTo={addButton}
    >
      <SupplyForm
        onSaved={async () => {
          addOpen = false;
          archived = false;
          await load();
        }}
        onCancel={() => (addOpen = false)}
      />
    </FormPanel>
    <section class="stack">
      {#if isOn("Purchases")}
        <div class="row consumables-purchases-note">
          <p class="muted">
            {i18n.m.production.consumables.purchasesNote}
          </p>
          <button
            type="button"
            class="secondary compact-btn"
            onclick={onPurchases}
          >
            <ReceiptText size={16} aria-hidden="true" />{i18n.m.production
              .consumables.openSupplierInvoices}
          </button>
        </div>
      {/if}
      {#if problem}<p class="problem" role="alert">
          {problem}
        </p>{/if}
      {#if archived || items.some((i) => i.archived)}
        <label class="tick">
          <input type="checkbox" bind:checked={archived} />
          {i18n.m.production.consumables.showStoppedCheckbox}
        </label>
      {/if}
      {#if visible.length > 0}
        <div class="card-grid record-grid">
          {#each pagedVisible as item (item.id)}
            {@const source = item.source}
            <article class="card">
              <h2 class="form-heading">{item.name}</h2>
              <strong>
                {item.needsCount
                  ? i18n.m.production.consumables.needsCount
                  : i18n.t(
                      item.estimated
                        ? i18n.m.production.consumables.aboutAmount
                        : i18n.m.production.consumables.exactAmount,
                      {
                        amount: formatNumber(
                          Number(item.quantity),
                          i18n.locale,
                        ),
                        unit: item.unit,
                      },
                    )}
              </strong>
              {#if source && isOn("Purchases")}
                <button
                  class="link-button"
                  onclick={() => onOpenPurchase(source.id)}
                >
                  <ReceiptText
                    size={16}
                    aria-hidden="true"
                  />{source.supplierName} · {source.reference ||
                    dayLabel(source.purchasedOn)}
                </button>
              {/if}
              {#if counting === item.id}
                <form
                  class="stack"
                  onsubmit={(e) => {
                    e.preventDefault();
                    void change(item);
                  }}
                >
                  <label>
                    {i18n.t(i18n.m.production.consumables.amountInStockLabel, {
                      unit: item.unit,
                    })}<input
                      type="number"
                      required
                      min="0"
                      step="0.001"
                      max="999999999.999"
                      inputmode="decimal"
                      bind:value={amount}
                    />
                  </label>
                  {#if countProblem}<p class="problem" role="alert">
                      {countProblem}
                    </p>{/if}
                  <div class="form-actions">
                    <button disabled={busy} type="submit">
                      {i18n.m.production.consumables.saveCount}
                    </button>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => (counting = "")}
                    >
                      {i18n.m.common.cancel}
                    </button>
                  </div>
                </form>
              {:else if item.archived}
                <button
                  class="link-button"
                  disabled={busy}
                  onclick={() => change(item, false)}
                >
                  <Undo2 size={16} aria-hidden="true" />{i18n.m.production
                    .consumables.useAgain}
                </button>
              {:else}
                <div class="row card-actions">
                  <button
                    type="button"
                    class="secondary compact-btn"
                    aria-label={i18n.t(
                      i18n.m.production.consumables.countAriaLabel,
                      { name: item.name },
                    )}
                    onclick={() => {
                      counting = item.id;
                      problem = "";
                      countProblem = "";
                      moreFor = "";
                      amount = undefined;
                    }}
                  >
                    <Hash size={16} aria-hidden="true" />{i18n.m.production
                      .potSizes.countBtn}
                  </button>
                  <button
                    type="button"
                    class="link-button"
                    aria-expanded={moreFor === item.id}
                    aria-label={i18n.t(
                      i18n.m.production.consumables.moreOptionsAriaLabel,
                      { name: item.name },
                    )}
                    onclick={() =>
                      (moreFor = moreFor === item.id ? "" : item.id)}
                  >
                    {i18n.m.common.more}
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>
                {#if moreFor === item.id}
                  <div>
                    <button
                      type="button"
                      class="secondary destructive"
                      aria-label={i18n.t(
                        i18n.m.production.potSizes.stopUsingLabel,
                        { name: item.name },
                      )}
                      disabled={busy}
                      onclick={() => change(item, true)}
                    >
                      <Archive size={16} aria-hidden="true" />{i18n.m.production
                        .potSizes.stopUsingBtn}
                    </button>
                  </div>
                {/if}
              {/if}
            </article>
          {/each}
        </div>
      {:else if loaded}
        <p class="note-empty muted">
          {archived
            ? i18n.m.production.consumables.emptyArchived
            : i18n.m.production.consumables.emptyActive}
        </p>
      {/if}
      <ShowMore
        total={visible.length}
        shown={pagedVisible.length}
        noun={i18n.m.production.consumables.consumablesNoun}
        onMore={() => (shownCount += 25)}
      />
    </section>
  {/if}
  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .consumables-purchases-note {
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
  }

  .consumables-purchases-note p {
    margin: 0;
    flex: 1 1 18rem;
  }
</style>
