<script lang="ts">
  import { plantThumbUrl } from "../../lib/photo";
  import PageHeader from "../PageHeader.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Check from "@lucide/svelte/icons/check";
  import CircleHelp from "@lucide/svelte/icons/circle-help";
  import Gift from "@lucide/svelte/icons/gift";
  import Link2 from "@lucide/svelte/icons/link-2";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import {
    costSubject,
    missingCostWords,
    moneyProblem,
    readMoney,
  } from "../../lib/costs";
  import { loadNeeds } from "../../lib/needs.svelte";
  import type { Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";
  import LinkBatchWizard from "../work/LinkBatchWizard.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";
  import { i18n } from "../../lib/i18n";

  // The batches nobody has said the cost of, for the owner to answer one by one or all at once as not known.
  let { onBack }: { onBack: () => void } = $props();

  type Missing = Schemas["MissingCost"];

  let batches = $state<Missing[] | null>(null);
  let amounts = $state<Record<string, string>>({});
  // A problem with one batch is said on its card, where the person is.
  let problems = $state<Record<string, string>>({});
  let problem = $state("");
  let said = $state("");
  let busy = $state(false);
  let linkingBatch = $state<Missing | null>(null);
  let heading = $state<HTMLHeadingElement | null>(null);

  const unreachable = $derived(i18n.m.common.offline);

  /** The list again. Without it, what's shown stays as it is rather than looking as though nothing is left. */
  async function load() {
    try {
      const { data, response } = await api.GET("/api/costs/missing");

      if (response.ok && data) {
        batches = data;
        problem = "";
      } else {
        problem = i18n.m.money.costsToFillIn.theListOfBatchesCouldntBe;
      }
    } catch {
      problem = i18n.m.money.costsToFillIn.theBatchesWillShowWhenTheres;
    }
  }

  onMount(load);

  /**
   * A batch answered: it leaves the list at once, the bell is brought up to date, and the focus goes to the card
   * that took its place, or to the top when there's none left.
   */
  async function answered(batch: Missing, message: string) {
    const index =
      batches?.findIndex((row) => row.batchId === batch.batchId) ?? -1;
    batches = batches?.filter((row) => row.batchId !== batch.batchId) ?? null;
    said = message;
    void loadNeeds();
    await load();
    await tick();
    const next = batches?.[Math.min(index, (batches?.length ?? 1) - 1)];
    (next ? document.getElementById(`cost-${next.batchId}`) : heading)?.focus();
  }

  async function answer(
    batch: Missing,
    body: { answer: Schemas["CostAnswer"]; amount?: number | null },
    done: string,
  ) {
    busy = true;
    said = "";
    problems[batch.batchId] = "";

    try {
      const { response } = await api.POST("/api/batches/{id}/costs", {
        params: { path: { id: batch.batchId } },
        body: {
          eventId: crypto.randomUUID(),
          occurredAt: new Date().toISOString(),
          kind: "Material",
          ...body,
        },
      });

      if (response.status === 409) {
        await answered(
          batch,
          i18n.t(i18n.m.money.costsToFillIn.someoneElseHasAlreadyAnsweredFor, {
            traceabilityCode: batch.traceabilityCode,
          }),
        );
        return;
      }

      if (!response.ok) {
        problems[batch.batchId] = i18n.t(
          i18n.m.money.costsToFillIn.theAnswerForBatchCouldntBe,
          { traceabilityCode: batch.traceabilityCode },
        );
        return;
      }

      await answered(batch, done);
    } catch {
      problems[batch.batchId] = unreachable;
    } finally {
      busy = false;
    }
  }

  async function saveAmount(event: SubmitEvent, batch: Missing) {
    event.preventDefault();
    const paid = readMoney(amounts[batch.batchId] ?? "");

    if (paid === null) {
      problems[batch.batchId] = moneyProblem();
      // The box says what's wrong with it, through its description.
      await tick();
      document.getElementById(`cost-amount-${batch.batchId}`)?.focus();
      return;
    }

    void answer(
      batch,
      paid === 0 ? { answer: "Free" } : { answer: "Amount", amount: paid },
      paid === 0
        ? i18n.t(i18n.m.money.costsToFillIn.batchIsSavedAsCostingNothing, {
            traceabilityCode: batch.traceabilityCode,
          })
        : i18n.t(i18n.m.money.costsToFillIn.theCostOfBatchIsSaved, {
            traceabilityCode: batch.traceabilityCode,
          }),
    );
  }

  function notKnown(batch: Missing) {
    // A batch in no tray can't be opened later to add a cost, so this is asked first.
    if (
      batch.trays.length === 0 &&
      !confirm(i18n.m.money.costsToFillIn.sayThatNobodyKnowsWhatThis)
    ) {
      return;
    }

    void answer(
      batch,
      { answer: "NotKnown" },
      i18n.t(i18n.m.money.costsToFillIn.youveSaidNobodyKnowsWhatBatch, {
        traceabilityCode: batch.traceabilityCode,
      }),
    );
  }

  async function noneKnown() {
    if (!batches || batches.length === 0) {
      return;
    }

    const count = batches.length;

    if (
      !confirm(
        i18n.plural(
          i18n.m.money.costsToFillIn.sayThatNobodyKnowsWhatAny,
          count,
        ),
      )
    ) {
      return;
    }

    busy = true;
    said = "";
    problem = "";

    try {
      const { data, response } = await api.POST("/api/costs/not-known", {
        body: { batchIds: batches.map((batch) => batch.batchId) },
      });

      if (!response.ok || !data) {
        problem = i18n.m.money.costsToFillIn.thoseAnswersCouldntBeSavedPlease;
        return;
      }

      said =
        data.marked === 0
          ? i18n.m.money.costsToFillIn.nothingWasChangedBecauseSomeoneHad
          : i18n.plural(
              i18n.m.money.costsToFillIn.youveSaidNobodyKnowsWhatThose,
              data.marked,
            );
      void loadNeeds();
      await load();
      await tick();
      heading?.focus();
    } catch {
      problem = unreachable;
    } finally {
      busy = false;
    }
  }
</script>

<main class="page-wide costs-to-fill-in">
  <div class="detail-top">
    <button type="button" class="secondary detail-back" onclick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" />
      {i18n.m.money.costsToFillIn.backToFigures}
    </button>
  </div>
  <PageHeader
    title={i18n.m.money.costsToFillIn.costsToFillIn}
    bind:headingEl={heading}
  />

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if said}<p class="card done" role="status">{said}</p>{/if}

  {#if linkingBatch}
    <LinkBatchWizard
      batchId={linkingBatch.batchId}
      traceabilityCode={linkingBatch.traceabilityCode}
      plantId={linkingBatch.plantId}
      plantLabel={plantName(linkingBatch.commonName, linkingBatch.variety)}
      source={linkingBatch.source}
      isOwner={true}
      onLinked={async (message) => {
        const linked = linkingBatch!;
        linkingBatch = null;
        await answered(linked, message);
      }}
      onCancel={() => (linkingBatch = null)}
    />
  {:else if batches && batches.length === 0}
    <p class="note-empty muted">
      {i18n.m.money.costsToFillIn.everyBatchHasACostOr}
    </p>
  {:else if batches}
    <p class="muted page-intro">
      {i18n.m.money.costsToFillIn.theseBatchesHaveNoCostYet}
    </p>
    <p>
      <strong>
        {i18n.plural(
          i18n.m.money.costsToFillIn.batchesHaveNoCostYet,
          batches.length,
        )}
      </strong>
    </p>
    <!-- One row for each batch on a desk, lined up, and a card for each on a phone. -->
    <ul class="plain-list cost-rows">
      {#each batches as batch (batch.batchId)}
        {@const words = missingCostWords(batch)}
        <li class="card cost-row">
          <PlantThumb
            url={batch.hasPhoto ? plantThumbUrl(batch.plantId) : null}
          />
          <div class="cost-who">
            <h2 class="form-heading" id="cost-{batch.batchId}" tabindex="-1">
              {words.name}
            </h2>
            <p class="muted">{words.detail}</p>
          </div>
          <form
            class="cost-amount"
            aria-labelledby="cost-{batch.batchId}"
            onsubmit={(event) => saveAmount(event, batch)}
          >
            <label for="cost-amount-{batch.batchId}">
              {i18n.m.money.costs.whatCostWithVat[costSubject(batch.source)]}
            </label>
            <div class="cost-entry">
              <input
                id="cost-amount-{batch.batchId}"
                bind:value={amounts[batch.batchId]}
                inputmode="decimal"
                autocomplete="off"
                aria-invalid={problems[batch.batchId] === moneyProblem()
                  ? "true"
                  : undefined}
                aria-describedby={problems[batch.batchId]
                  ? `cost-problem-${batch.batchId}`
                  : undefined}
              />
              <button type="submit" disabled={busy}>
                <Check size={16} aria-hidden="true" />
                {i18n.m.money.costsToFillIn.saveTheCost}
              </button>
            </div>
            {#if problems[batch.batchId]}<p
                class="problem"
                role="alert"
                id="cost-problem-{batch.batchId}"
              >
                {problems[batch.batchId]}
              </p>{/if}
          </form>
          <div class="cost-other">
            {#if batch.canLinkSource}
              <button
                type="button"
                class="secondary cost-link-source"
                disabled={busy}
                onclick={() => (linkingBatch = batch)}
              >
                <Link2 size={16} aria-hidden="true" />
                {i18n.m.money.costsToFillIn.sayWhereItCameFrom}
              </button>
            {/if}
            <button
              type="button"
              class="link-button"
              disabled={busy}
              onclick={() =>
                answer(
                  batch,
                  { answer: "Free" },
                  i18n.t(
                    i18n.m.money.costsToFillIn.batchIsSavedAsCostingNothing,
                    { traceabilityCode: batch.traceabilityCode },
                  ),
                )}
            >
              <Gift size={16} aria-hidden="true" />
              {i18n.m.money.costsToFillIn.itCostNothing}
            </button>
            <button
              type="button"
              class="link-button"
              disabled={busy}
              onclick={() => notKnown(batch)}
            >
              <CircleHelp size={16} aria-hidden="true" />
              {i18n.m.money.costsToFillIn.iDontKnow}
            </button>
          </div>
        </li>
      {/each}
    </ul>
    <button type="button" class="secondary" disabled={busy} onclick={noneKnown}>
      <CircleHelp size={16} aria-hidden="true" />
      {i18n.m.money.costsToFillIn.iDontKnowWhatAnyOf}
    </button>
  {/if}
</main>

<style>
  .cost-rows {
    display: grid;
    gap: 0.75rem;
  }

  /* On a phone: the picture beside the name, then the box with Save on one line, then the other two answers. */
  .cost-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.6rem 0.75rem;
    align-items: start;
  }

  .cost-amount,
  .cost-other {
    grid-column: 1 / -1;
  }

  .cost-who {
    display: grid;
    gap: 0.2rem;
  }

  .cost-amount {
    display: grid;
    gap: 0.3rem;
  }

  .cost-amount label {
    font-weight: 600;
  }

  .cost-entry {
    display: flex;
    gap: 0.5rem;
  }

  .cost-entry input {
    flex: 1 1 6rem;
    min-width: 0;
  }

  .cost-entry button {
    flex: none;
  }

  /* Side by side even on a narrow phone, as two equal buttons. */
  .cost-other {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .cost-other button {
    align-self: stretch;
    gap: 0.3rem;
    padding-inline: 0.4rem;
    font-size: 0.95rem;
  }

  .cost-other .cost-link-source {
    grid-column: 1 / -1;
  }

  /* On a tablet the box is as wide as an amount needs, and the answers share a line, each as wide as its words. */
  @container page (min-width: 36rem) {
    .cost-entry input {
      flex: 0 1 14rem;
    }

    .cost-other {
      display: flex;
      flex-wrap: wrap;
    }

    .cost-other button {
      gap: 0.4rem;
      padding-inline: 0.9rem;
    }
  }

  /* With large text on a phone, each answer has a line to itself. */
  @container page (max-width: 17em) {
    .cost-who {
      grid-column: 1 / -1;
    }

    .cost-entry {
      flex-wrap: wrap;
    }

    .cost-entry button {
      flex: 1 1 100%;
    }

    .cost-other {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  /* With room, every batch is one row and the rows line up: picture, name, the box and Save, the other answers. */
  @container page (min-width: 60rem) {
    .cost-rows {
      grid-template-columns: auto minmax(12rem, 1fr) minmax(18rem, 24rem) auto;
      gap: 0.6rem 0;
    }

    .cost-row {
      grid-column: 1 / -1;
      grid-template-columns: subgrid;
      gap: 0 1rem;
      align-items: center;
    }

    .cost-amount,
    .cost-other {
      grid-column: auto;
    }

    .cost-entry input {
      flex: 1 1 6rem;
    }

    /* Linking has a line to itself and the two short answers share the next, so no button's words wrap. */
    .cost-other {
      display: grid;
      grid-template-columns: repeat(2, auto);
    }

    .cost-other button {
      gap: 0.4rem;
      padding-inline: 0.9rem;
      font-size: inherit;
    }
  }
</style>
