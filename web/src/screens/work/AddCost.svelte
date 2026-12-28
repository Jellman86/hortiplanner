<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import {
    costWork,
    costSubject,
    moneyProblem,
    readMoney,
  } from "../../lib/costs";
  import { describeWaiting } from "../../lib/queue";
  import { useScreenWork } from "../../lib/screenWork";
  import type { Schemas } from "../../lib/types";
  import { isRecorded, outcomeProblem, plantName } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";
  import { i18n } from "../../lib/i18n";

  // What a batch's seed or plants cost, asked of anyone at the tray. Kept on the phone without a signal, and the
  // amount isn't shown again afterwards to anyone but the owner.
  let {
    line,
    onSaved,
    onCancel,
  }: {
    line: Schemas["ContainerLine"];
    onSaved: (message: string) => void;
    onCancel: () => void;
  } = $props();

  let amount = $state("");
  let nothing = $state(false);
  let problem = $state("");
  let busy = $state(false);
  const screenWork = useScreenWork();

  const what = $derived(costSubject(line.source));
  const batchCost = () =>
    i18n.t(i18n.m.money.costs.batchCost[what], { code: line.traceabilityCode });
  const plants = $derived(line.source === "BoughtIn");

  async function save(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    const paid = nothing ? 0 : readMoney(amount);

    if (paid === null) {
      problem = moneyProblem();
      return;
    }

    busy = true;
    // Nought is taken as it costing nothing.
    const outcome = await screenWork.record(
      costWork(line.batchId, {
        kind: "Material",
        answer: paid === 0 ? "Free" : "Amount",
        amount: paid === 0 ? null : paid,
      }),
      batchCost(),
    );
    busy = false;

    if (outcome.kind === "queued") {
      // Named, so it's recognisable if it later can't be sent.
      describeWaiting(outcome.eventId, batchCost());
    }

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onSaved(
        outcome.kind === "queued"
          ? i18n.m.money.addCost.theCostIsKeptOnThis
          : i18n.m.money.batchCosting.theCostIsSaved,
      );
    } else {
      problem = outcomeProblem(outcome);
    }
  }
</script>

<ActionFrame
  title={i18n.m.money.addCost.whatDidItCost}
  {problem}
  {onCancel}
  {busy}
>
  <p class="action-for">
    <strong>
      {i18n.t(i18n.m.money.batchCosting.batch, {
        traceabilityCode: line.traceabilityCode,
      })}
    </strong>
    {plantName(line.commonName, line.variety)}
  </p>
  <form class="stack" onsubmit={save}>
    <label>
      {i18n.m.money.costs.whatDidItCost[what]}
      <input
        bind:value={amount}
        inputmode="decimal"
        autocomplete="off"
        disabled={nothing}
        aria-describedby="cost-help"
      />
    </label>
    <p class="muted" id="cost-help">
      {plants
        ? i18n.m.money.addCost.putInWhatWasPaidFor
        : i18n.m.money.addCost.putInWhatWasPaidFor2}
    </p>
    <label class="tick">
      <input type="checkbox" bind:checked={nothing} />
      {plants
        ? i18n.m.money.batchCosting.theyCostNothingBecauseTheyWere
        : i18n.m.money.batchCosting.itCostNothingBecauseItWas}
    </label>
    <button type="submit" disabled={busy}>
      <Check size={18} aria-hidden="true" />
      {i18n.m.money.addCost.saveTheCost}
    </button>
  </form>
</ActionFrame>
