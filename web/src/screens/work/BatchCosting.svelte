<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import CircleHelp from "@lucide/svelte/icons/circle-help";
  import Link2 from "@lucide/svelte/icons/link-2";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Percent from "@lucide/svelte/icons/percent";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import {
    countsSentence,
    entrySentence,
    madeSentence,
    materialSentence,
    costSubject,
    whatItCost,
    moneyProblem,
    otherSentence,
    perPlantSentences,
    soFarSentence,
    takingsSentences,
    potsSentences,
    readMoney,
    replacedParts,
    rowName,
    supersededSentence,
    type CostEntry,
    type Costing,
    type MoneyPair,
  } from "../../lib/costs";
  import type { Schemas } from "../../lib/types";
  import { money, plantName } from "../../lib/work";
  import LinkBatchWizard from "./LinkBatchWizard.svelte";
  import { i18n } from "../../lib/i18n";

  // The owner's view of what a batch cost, from its tray. Every figure is shown twice, with VAT and before VAT,
  // the one that counts first.
  let {
    line,
    embedded = false,
    onPurchases,
    onPotSizes,
    onBack,
  }: {
    line: Schemas["ContainerLine"];
    embedded?: boolean;
    /** Opens Seed store, Pot sizes, where the cost of potting is set. */
    onPotSizes?: () => void;
    /** Opens Purchases, where a purchase's cost comes from, while Purchases is on. */
    onPurchases?: () => void;
    onBack: () => void;
  } = $props();

  // Each form names the entry it replaces, if any, so nobody's answer is overwritten unseen.
  type Form =
    | { kind: "material"; entry: CostEntry | null }
    | { kind: "vat"; entry: CostEntry }
    | { kind: "other"; entry: CostEntry | null };

  let costing = $state<Costing | null>(null);
  let problem = $state("");
  let formProblem = $state("");
  let said = $state("");
  let busy = $state(false);
  let form = $state<Form | null>(null);
  let linkingSource = $state(false);
  // Made when a form opens, so pressing save again after a lost reply doesn't store the cost twice.
  let formId = "";
  let opener: HTMLElement | null = null;
  let amount = $state("");
  let nothing = $state(false);
  let note = $state("");
  let band = $state<Schemas["VatBand"]>("Standard");
  let includesVat = $state(true);
  let formHeading = $state<HTMLHeadingElement>();
  let costHeading = $state<HTMLHeadingElement>();

  const what = $derived(costing ? costSubject(costing.source) : "seed");
  const withFirst = $derived(costing?.counts !== "BeforeVat");
  const replaced = $derived(
    costing?.history.filter((entry) => entry.replaced) ?? [],
  );

  async function load() {
    try {
      const { data, response } = await api.GET("/api/batches/{id}/costing", {
        params: { path: { id: line.batchId } },
      });
      costing = response.ok ? (data ?? null) : null;
      problem =
        response.ok && data
          ? ""
          : i18n.m.money.batchCosting.theCostsCouldntBeFetchedJust;
    } catch {
      problem = i18n.m.money.batchCosting.costsAndTakingsWillShowWhen;
    }
  }

  onMount(load);

  /** The two figures in the order they're shown: the one that counts first. */
  const pair = (cost: MoneyPair) =>
    withFirst
      ? [Number(cost.withVat), Number(cost.beforeVat)]
      : [Number(cost.beforeVat), Number(cost.withVat)];

  async function open(next: Form) {
    said = "";
    problem = "";
    formProblem = "";
    opener = document.activeElement as HTMLElement | null;
    formId = crypto.randomUUID();
    form = next;
    nothing = false;
    note = next.kind === "other" ? (next.entry?.note ?? "") : "";
    amount =
      next.kind !== "vat" && next.entry?.answer === "Amount"
        ? String(Number(next.entry.amountPaid))
        : "";

    if (next.kind === "vat") {
      band = next.entry.vatBand ?? "Standard";
      includesVat = next.entry.includesVat ?? true;
    }

    await tick();
    formHeading?.focus();
  }

  async function close() {
    form = null;
    await tick();
    (opener?.isConnected ? opener : costHeading)?.focus();
  }

  async function send(
    body: Omit<Schemas["CostRequest"], "eventId" | "occurredAt">,
    done: string | ((after: Costing) => string),
    eventId = formId,
  ) {
    busy = true;

    try {
      const { response } = await api.POST("/api/batches/{id}/costs", {
        params: { path: { id: line.batchId } },
        body: { ...body, eventId, occurredAt: new Date().toISOString() },
      });

      if (!response.ok) {
        const stale = response.status === 409;
        problem = stale
          ? i18n.m.money.batchCosting.someoneChangedThatCostInThe
          : i18n.m.money.batchCosting.thatCostCouldntBeSavedPlease;

        if (stale) {
          form = null;
          await load();
          await tick();
          costHeading?.focus();
        }

        return;
      }

      form = null;
      await load();
      said = costing
        ? typeof done === "string"
          ? done
          : done(costing)
        : i18n.m.money.batchCosting.saved;
      await tick();
      costHeading?.focus();
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = false;
    }
  }

  /** What VAT the owner said, carried over when only the amount changes. */
  const saidVat = (entry: CostEntry | null) =>
    entry?.vatSaid && entry.answer === "Amount"
      ? { vatBand: entry.vatBand, includesVat: entry.includesVat }
      : {};

  function saveAmount(event: SubmitEvent) {
    event.preventDefault();
    const paid = nothing ? 0 : readMoney(amount);

    if (paid === null || (form?.kind === "other" && paid === 0)) {
      formProblem = moneyProblem();
      return;
    }

    formProblem = "";
    const entry = form?.kind === "vat" ? null : (form?.entry ?? null);

    if (form?.kind === "other") {
      void send(
        {
          kind: "Other",
          answer: "Amount",
          amount: paid,
          note,
          replacesId: entry?.id ?? null,
          ...saidVat(entry),
        },
        entry
          ? i18n.m.money.batchCosting.theCostIsChanged
          : i18n.m.money.batchCosting.theCostIsAdded,
      );
      return;
    }

    void send(
      {
        kind: "Material",
        answer: paid === 0 ? "Free" : "Amount",
        amount: paid === 0 ? null : paid,
        replacesId: entry?.id ?? null,
        ...(paid === 0 ? {} : saidVat(entry)),
      },
      i18n.m.money.batchCosting.theCostIsSaved,
    );
  }

  function saveVat(event: SubmitEvent) {
    event.preventDefault();

    if (form?.kind !== "vat") {
      return;
    }

    const entry = form.entry;
    // The server keeps the day the cost was for, and so that day's rate.
    void send(
      {
        kind: entry.kind,
        answer: "Amount",
        amount: Number(entry.amountPaid),
        note: entry.note,
        vatBand: band,
        includesVat: band === "Zero" ? true : includesVat,
        replacesId: entry.id,
      },
      (after) => {
        const now =
          entry.kind === "Other"
            ? after.others.find((other) => other.replacesId === entry.id)
            : after.material.entry;
        return now?.cost
          ? madeSentence(now.cost)
          : i18n.m.money.batchCosting.theVatIsSaved;
      },
    );
  }

  function notKnown() {
    void send(
      { kind: "Material", answer: "NotKnown" },
      i18n.m.money.costs.saidNobodyKnows[what],
      crypto.randomUUID(),
    );
  }

  function remove(entry: CostEntry) {
    if (
      confirm(
        i18n.t(i18n.m.money.batchCosting.removeForItStaysInThe, {
          amountPaid: money(Number(entry.amountPaid)),
          note: entry.note,
        }),
      )
    ) {
      void send(
        { kind: "Other", answer: "Removed", replacesId: entry.id },
        i18n.m.money.batchCosting.theCostIsRemoved,
        crypto.randomUUID(),
      );
    }
  }
</script>

{#snippet amounts(cost: MoneyPair)}
  {#each pair(cost) as figure, index (index)}
    <td class="cost-amount" class:counts={index === 0}>
      {#if index === 0}<strong>{money(figure)}</strong>{:else}{money(
          figure,
        )}{/if}
    </td>
  {/each}
{/snippet}

{#snippet entryButtons(entry: CostEntry)}
  <div class="row">
    <button
      type="button"
      class="secondary"
      onclick={() =>
        open(
          entry.kind === "Other"
            ? { kind: "other", entry }
            : { kind: "material", entry },
        )}
    >
      <Pencil size={16} aria-hidden="true" />
      {i18n.m.money.batchCosting.changeTheCost}
    </button>
    <button
      type="button"
      class="secondary"
      onclick={() => open({ kind: "vat", entry })}
    >
      <Percent size={16} aria-hidden="true" />
      {i18n.m.money.batchCosting.changeTheVat}
    </button>
    {#if entry.kind === "Other"}
      <button
        type="button"
        class="secondary destructive"
        onclick={() => remove(entry)}
      >
        <Trash2 size={16} aria-hidden="true" />
        {i18n.m.common.remove}
      </button>
    {/if}
  </div>
{/snippet}

{#snippet amountProblem()}
  {#if formProblem}<p class="problem" role="alert" id="cost-amount-problem">
      {formProblem}
    </p>{/if}
{/snippet}

<svelte:element
  this={embedded ? "div" : "main"}
  class={embedded ? "stack tray-tab-form" : "costing"}
>
  {#if embedded}
    <h2 class="tray-tab-heading">
      {i18n.m.money.batchCosting.costsAndTakings}
    </h2>
  {:else}
    <h1>{i18n.m.money.batchCosting.costsAndTakings}</h1>
  {/if}
  <p class="action-for">
    <strong>
      {i18n.t(i18n.m.money.batchCosting.batch, {
        traceabilityCode: line.traceabilityCode,
      })}
    </strong>
    {plantName(line.commonName, line.variety)}
  </p>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if said}<p class="card done" role="status">{said}</p>{/if}

  {#if costing && linkingSource}
    <LinkBatchWizard
      batchId={line.batchId}
      traceabilityCode={line.traceabilityCode}
      plantId={line.plantId}
      plantLabel={plantName(line.commonName, line.variety)}
      source={costing.source}
      isOwner={true}
      onLinked={async (message) => {
        linkingSource = false;
        said = message;
        await load();
      }}
      onCancel={() => (linkingSource = false)}
    />
  {:else if costing}
    {@const material = costing.material}
    <section class="stack" aria-labelledby="cost-heading">
      <h2
        id="cost-heading"
        class="form-heading"
        tabindex="-1"
        bind:this={costHeading}
      >
        {i18n.m.money.batchCosting.whatItCost}
      </h2>
      <p class="muted">{countsSentence(costing.vatRegistered)}</p>

      {#if material.state === "NoAnswer"}
        <div class="card caution stack tight">
          <p>{materialSentence(costing)}</p>
          <div class="row">
            <button
              type="button"
              onclick={() => open({ kind: "material", entry: null })}
            >
              <Plus size={16} aria-hidden="true" />
              {i18n.m.money.batchCosting.addWhatItCost}
            </button>
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={notKnown}
            >
              <CircleHelp size={16} aria-hidden="true" />
              {i18n.m.money.batchCosting.iDontKnowWhatItCost}
            </button>
          </div>
        </div>
      {/if}

      <table class="cost-table">
        <caption class="visually-hidden">
          {i18n.t(i18n.m.money.batchCosting.whatBatchCost, {
            traceabilityCode: costing.traceabilityCode,
          })}
        </caption>
        <thead>
          <tr>
            <th scope="col">{i18n.m.money.batchCosting.what}</th>
            <!-- Which column counts is said in words, not left to bold type. -->
            {#if withFirst}
              <th scope="col" class="counts">
                {#each i18n.parts( i18n.m.money.batchCosting.withVat, { theFiguresThatCount: i18n.m.money.batchCosting.theFiguresThatCount } ) as part, index (index)}{#if part.key === "theFiguresThatCount"}<span
                      class="visually-hidden"
                    >
                      {part.text}
                    </span>{:else}{part.text}{/if}{/each}
              </th>
              <th scope="col">{i18n.m.money.batchCosting.beforeVat}</th>
            {:else}
              <th scope="col" class="counts">
                {#each i18n.parts( i18n.m.money.batchCosting.beforeVat2, { theFiguresThatCount: i18n.m.money.batchCosting.theFiguresThatCount } ) as part, index (index)}{#if part.key === "theFiguresThatCount"}<span
                      class="visually-hidden"
                    >
                      {part.text}
                    </span>{:else}{part.text}{/if}{/each}
              </th>
              <th scope="col">{i18n.m.money.batchCosting.withVat2}</th>
            {/if}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" id="cost-material">
              {rowName(null, costing.source)}
            </th>
            {#if material.cost}
              {@render amounts(material.cost)}
            {:else}
              <td colspan="2">
                {material.state === "NotKnown"
                  ? i18n.m.money.batchCosting.notKnown
                  : i18n.m.money.batchCosting.noAnswerYet}
              </td>
            {/if}
          </tr>
          {#if material.state !== "NoAnswer"}
            <tr class="cost-said">
              <td colspan="3" headers="cost-material">
                {#if material.state === "Amount" && material.entry}
                  <p>
                    {entrySentence(material.entry, costing.history, what)}
                  </p>
                  {@render entryButtons(material.entry)}
                {:else}
                  <p>{materialSentence(costing)}</p>
                  {#if material.superseded}<p class="muted">
                      {supersededSentence(material.superseded)}
                    </p>{/if}
                  {#if material.state === "Purchase" && onPurchases}
                    <button
                      type="button"
                      class="secondary"
                      onclick={onPurchases}
                    >
                      <ArrowRight size={16} aria-hidden="true" />
                      {i18n.m.money.batchCosting.goToSupplierInvoices}
                    </button>
                  {:else if material.state === "Free" || material.state === "NotKnown"}
                    <div class="row">
                      <button
                        type="button"
                        class="secondary"
                        onclick={() =>
                          open({ kind: "material", entry: material.entry })}
                      >
                        <Pencil size={16} aria-hidden="true" />
                        {i18n.m.money.batchCosting.changeTheCost}
                      </button>
                      {#if costing.source !== "Cuttings" && !costing.seedStockId && !costing.purchaseLineId}
                        <button
                          type="button"
                          class="secondary"
                          onclick={() => {
                            form = null;
                            linkingSource = true;
                          }}
                        >
                          <Link2 size={16} aria-hidden="true" />
                          {i18n.m.money.costsToFillIn.sayWhereItCameFrom}
                        </button>
                      {/if}
                    </div>
                  {/if}
                {/if}
                {#if material.state === "Amount" && costing.source !== "Cuttings" && !costing.seedStockId && !costing.purchaseLineId}
                  <div class="row">
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => {
                        form = null;
                        linkingSource = true;
                      }}
                    >
                      <Link2 size={16} aria-hidden="true" />
                      {i18n.m.money.costsToFillIn.sayWhereItCameFrom}
                    </button>
                  </div>
                {/if}
              </td>
            </tr>
          {:else if costing.source !== "Cuttings" && !costing.seedStockId && !costing.purchaseLineId}
            <tr class="cost-said">
              <td colspan="3" headers="cost-material">
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    form = null;
                    linkingSource = true;
                  }}
                >
                  <Link2 size={16} aria-hidden="true" />
                  {i18n.m.money.costsToFillIn.sayWhereItCameFrom}
                </button>
              </td>
            </tr>
          {/if}
          {#if costing.pots}
            <tr>
              <th scope="row" id="cost-pots">
                {i18n.m.money.batchCosting.potsAndCompost}
              </th>
              {#if costing.pots.lines.length > 0}
                {@render amounts(costing.pots.cost)}
              {:else}
                <!-- Nothing could be charged, which isn't the same as nothing. -->
                <td colspan="2">{i18n.m.money.batchCosting.notCounted}</td>
              {/if}
            </tr>
            <tr class="cost-said">
              <td colspan="3" headers="cost-pots">
                {#each potsSentences(costing.pots) as sentence, index (index)}
                  <p>{sentence}</p>
                {/each}
                {#if costing.pots.withoutAllowance.length > 0 && onPotSizes}
                  <button type="button" class="secondary" onclick={onPotSizes}>
                    <ArrowRight size={16} aria-hidden="true" />
                    {i18n.m.money.batchCosting.goToPotSizes}
                  </button>
                {/if}
              </td>
            </tr>
          {/if}
          {#each costing.others as entry (entry.id)}
            <tr>
              <th scope="row" id="cost-{entry.id}">
                {rowName(entry, costing.source)}
              </th>
              {#if entry.cost}{@render amounts(entry.cost)}{/if}
            </tr>
            <tr class="cost-said">
              <td colspan="3" headers="cost-{entry.id}">
                <p>{otherSentence(entry, costing.history)}</p>
                {@render entryButtons(entry)}
              </td>
            </tr>
          {/each}
          {#if costing.total}
            <tr class="cost-total">
              <th scope="row">{i18n.m.money.batchCosting.altogether}</th>
              {@render amounts(costing.total)}
            </tr>
          {/if}
        </tbody>
      </table>

      {#if !form}
        <button
          type="button"
          class="secondary"
          onclick={() => open({ kind: "other", entry: null })}
        >
          <Plus size={16} aria-hidden="true" />
          {i18n.m.money.batchCosting.addAnotherCost}
        </button>
      {/if}
    </section>

    {#if form?.kind === "vat"}
      {@const entry = form.entry}
      <form class="form-card stack" onsubmit={saveVat}>
        <h2 class="form-heading" tabindex="-1" bind:this={formHeading}>
          {i18n.m.money.batchCosting.changeTheVat}
        </h2>
        <fieldset class="stack tight">
          <legend>{i18n.m.money.batchCosting.howMuchVatWasInThis}</legend>
          <label class="tick">
            <input
              type="radio"
              name="vat-band"
              value="Standard"
              bind:group={band}
            />
            {i18n.t(i18n.m.money.batchCosting.theStandardRate, {
              standardRate: Number(costing.standardRate),
            })}
          </label>
          <label class="tick">
            <input
              type="radio"
              name="vat-band"
              value="Reduced"
              bind:group={band}
            />
            {i18n.t(i18n.m.money.batchCosting.theReducedRate, {
              reducedRate: Number(costing.reducedRate),
            })}
          </label>
          <label class="tick">
            <input
              type="radio"
              name="vat-band"
              value="Zero"
              bind:group={band}
            />
            {i18n.m.money.batchCosting.noneASellerWhoIsntRegistered}
          </label>
        </fieldset>
        {#if band !== "Zero"}
          <fieldset class="stack tight">
            <legend>
              {i18n.t(i18n.m.money.batchCosting.isThePriceWithTheVat, {
                amountPaid: money(Number(entry.amountPaid)),
              })}
            </legend>
            <label class="tick">
              <input
                type="radio"
                name="vat-included"
                value={true}
                bind:group={includesVat}
              />
              {i18n.m.money.batchCosting.yesItsWhatWasPaid}
            </label>
            <label class="tick">
              <input
                type="radio"
                name="vat-included"
                value={false}
                bind:group={includesVat}
              />
              {i18n.m.money.batchCosting.noItsThePriceBeforeVat}
            </label>
          </fieldset>
        {/if}
        <div class="form-actions">
          <button type="submit" disabled={busy}>
            <Check size={18} aria-hidden="true" />
            {i18n.m.money.batchCosting.saveTheVat}
          </button>
          <button type="button" class="secondary" onclick={close}>
            {i18n.m.common.cancel}
          </button>
        </div>
      </form>
    {:else if form}
      <form class="form-card stack" onsubmit={saveAmount}>
        <h2 class="form-heading" tabindex="-1" bind:this={formHeading}>
          {form.kind === "material"
            ? whatItCost(costing.source)
            : form.entry
              ? i18n.m.money.batchCosting.changeThisCost
              : i18n.m.money.batchCosting.addAnotherCost}
        </h2>
        {#if form.kind === "other"}
          <label>
            {i18n.m.money.batchCosting.whatWasIt}
            <input bind:value={note} maxlength="200" required />
          </label>
        {/if}
        <label>
          {i18n.m.money.batchCosting.whatDidItCostWithVat}
          <input
            bind:value={amount}
            inputmode="decimal"
            autocomplete="off"
            disabled={nothing}
            aria-invalid={formProblem ? "true" : undefined}
            aria-describedby={formProblem ? "cost-amount-problem" : undefined}
          />
        </label>
        {@render amountProblem()}
        {#if form.kind === "material"}
          <label class="tick">
            <input type="checkbox" bind:checked={nothing} />
            {costing.source === "BoughtIn"
              ? i18n.m.money.batchCosting.theyCostNothingBecauseTheyWere
              : i18n.m.money.batchCosting.itCostNothingBecauseItWas}
          </label>
        {/if}
        <div class="form-actions">
          <button type="submit" disabled={busy}>
            <Check size={18} aria-hidden="true" />
            {form.kind === "other" && !form.entry
              ? i18n.m.money.batchCosting.addThisCost
              : i18n.m.money.batchCosting.saveTheCost}
          </button>
          <button type="button" class="secondary" onclick={close}>
            {i18n.m.common.cancel}
          </button>
        </div>
      </form>
    {/if}

    {@const perPlant = perPlantSentences(costing)}
    {#if perPlant.length > 0}
      <section class="stack tight" aria-labelledby="per-plant-heading">
        <h2 id="per-plant-heading" class="form-heading">
          {i18n.m.money.batchCosting.whatEachPlantHasCost}
        </h2>
        {#each perPlant as sentence, index (index)}
          <p>{sentence}</p>
        {/each}
      </section>
    {/if}

    <section class="stack tight" aria-labelledby="taken-heading">
      <h2 id="taken-heading" class="form-heading">
        {i18n.m.money.batchCosting.whatItHasTaken}
      </h2>
      {#each takingsSentences(costing) as sentence, index (index)}
        <p>{sentence}</p>
      {/each}
      {#if soFarSentence(costing)}
        <p><strong>{soFarSentence(costing)}</strong></p>
      {/if}
    </section>

    {#if replaced.length > 0}
      <section class="stack tight" aria-labelledby="earlier-heading">
        <h2 id="earlier-heading" class="form-heading">
          {i18n.m.money.batchCosting.earlierAnswers}
        </h2>
        <ul class="plain-list stack tight">
          {#each replaced as entry (entry.id)}
            <li class="muted">
              {#each replacedParts(entry, costing.history) as part, index (index)}{#if part.struck}<s>
                    {part.text}
                  </s>{:else}{part.text}{/if}{/each}
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <p class="muted">
      {i18n.m.money.costs.whatWentIn[what]}
    </p>
  {/if}

  {#if !embedded}
    <button class="back" onclick={onBack}>{i18n.m.common.back}</button>
  {/if}
</svelte:element>
