<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { focusGroup } from "../../lib/focusGroup";
  import { attempt, type Schemas } from "../../lib/types";
  import { rateHistory } from "../../lib/vatRates";
  import { i18n } from "../../lib/i18n";
  import SaveResult from "./SaveResult.svelte";

  // The VAT rates, under Settings, Nursery details. A change is used from today: invoices already issued keep the
  // rate they were worked out with.
  let { vatRegistered }: { vatRegistered: boolean } = $props();

  type Rates = Schemas["VatRatesSummary"];

  const notFetched = $derived(
    i18n.m.settings.vatRatesCard.theVatRatesCouldntBeFetched,
  );

  const loader = createLoader(() => notFetched);
  let rates = $state<Rates | null>(null);
  let standard = $state("");
  let reduced = $state("");
  let confirming = $state(false);
  let busy = $state(false);
  let problem = $state("");
  let saved = $state("");
  let saveButton = $state<HTMLButtonElement>();
  let question = $state<HTMLDivElement>();

  async function load(reset = false) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/settings/vat-rates"),
          notFetched,
        );
        rates = data;
        standard = String(Number(data.standard));
        reduced = String(Number(data.reduced));
      },
      { reset },
    );
  }

  onMount(() => void load());

  const isRate = (text: string) =>
    /^\d{1,3}(\.\d{1,2})?$/.test(text.trim()) && Number(text) <= 100;

  // What would change, in words, for the question before saving.
  const changes = $derived.by(() => {
    if (!rates || !isRate(standard) || !isRate(reduced)) {
      return [];
    }

    return [
      { band: "standard", from: Number(rates.standard), to: Number(standard) },
      { band: "reduced", from: Number(rates.reduced), to: Number(reduced) },
    ].filter((change) => change.from !== change.to);
  });

  const asked = $derived.by(() => {
    const [first, second] = changes;

    if (!first) {
      return "";
    }

    if (second) {
      return i18n.t(i18n.m.settings.vatRatesCard.changeTheStandardRateFromTo, {
        from: first.from,
        to: first.to,
        from2: second.from,
        to2: second.to,
      });
    }

    return first.band === "standard"
      ? i18n.t(i18n.m.settings.vatRatesCard.changeTheStandardRateFromTo2, {
          from: first.from,
          to: first.to,
        })
      : i18n.t(i18n.m.settings.vatRatesCard.changeTheReducedRateFromTo, {
          from: first.from,
          to: first.to,
        });
  });

  const history = $derived(rates ? rateHistory(rates.changes) : []);

  // Back to the Save button once the question has gone, so the keyboard isn't sent to the top of the page.
  async function backToSave() {
    confirming = false;
    await tick();
    saveButton?.focus();
  }

  async function ask(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    saved = "";

    if (!rates) {
      problem = notFetched;
      return;
    }

    if (!isRate(standard) || !isRate(reduced)) {
      problem = i18n.m.settings.vatRatesCard.pleasePutTheRateInAs;
      return;
    }

    if (Number(reduced) > Number(standard)) {
      problem = i18n.m.settings.vatRatesCard.theReducedRateCantBeHigher;
      return;
    }

    if (changes.length === 0) {
      saved = i18n.m.settings.vatRatesCard.thoseAreAlreadyTheRatesIn;
      return;
    }

    confirming = true;
    await tick();
    focusGroup(question, { preventScroll: true });
  }

  async function keep() {
    standard = String(Number(rates?.standard));
    reduced = String(Number(rates?.reduced));
    await backToSave();
  }

  const save = () =>
    attempt(
      async () => {
        busy = true;

        try {
          const said = changes;
          const { response } = await api.PUT("/api/settings/vat-rates", {
            body: { standard: Number(standard), reduced: Number(reduced) },
          });

          if (!response.ok) {
            problem = i18n.m.settings.vatRatesCard.theVatRatesCouldntBeSaved;
            return;
          }

          const [first] = said;
          const text = i18n.m.settings.vatRatesCard;
          saved =
            said.length > 1
              ? text.theNewVatRatesAreUsed
              : i18n.t(
                  first.band === "standard"
                    ? text.theStandardRateIsFromToday
                    : text.theReducedRateIsFromToday,
                  { to: first.to },
                );
          await load();
          await backToSave();
        } finally {
          busy = false;
        }
      },
      (message) => (problem = message),
    );
</script>

<form class="form-card stack" onsubmit={ask}>
  <h2 class="form-heading">{i18n.m.settings.vatRatesCard.vatRates}</h2>
  <p class="muted">
    {vatRegistered
      ? i18n.m.settings.vatRatesCard.theseAreUsedToWorkOut
      : i18n.m.settings.vatRatesCard.theNurseryIsntRegisteredForVat}
  </p>
  <label>
    {i18n.m.settings.vatRatesCard.standardRate}
    <input
      bind:value={standard}
      inputmode="decimal"
      disabled={confirming || !rates}
      required
    />
  </label>
  <label>
    {i18n.m.settings.vatRatesCard.reducedRate}
    <input
      bind:value={reduced}
      inputmode="decimal"
      disabled={confirming || !rates}
      required
    />
  </label>
  <p class="muted">
    {i18n.m.settings.vatRatesCard.theZeroRateIsAlways0}
  </p>

  {#if confirming}
    <!-- A question with its two answers: the question is read when it appears, and Tab reaches the answers. -->
    <div
      class="card caution stack tight"
      role="group"
      aria-labelledby="vat-rates-question"
      bind:this={question}
    >
      <span id="vat-rates-question">{asked}</span>
      <div class="row">
        <button type="button" disabled={busy} onclick={save}>
          <Check size={18} aria-hidden="true" />
          {i18n.plural(
            i18n.m.settings.vatRatesCard.changeTheRates,
            changes.length,
          )}
        </button>
        <button type="button" class="secondary" onclick={keep}>
          {i18n.plural(
            i18n.m.settings.vatRatesCard.keepTheRatesAsTheyAre,
            changes.length,
            { from: changes[0]?.from ?? "" },
          )}
        </button>
      </div>
    </div>
  {:else}
    <button type="submit" bind:this={saveButton} disabled={!rates}>
      <Check size={18} aria-hidden="true" />
      {i18n.m.settings.vatRatesCard.saveTheVatRates}
    </button>
  {/if}
  {#if loader.failed}
    <p class="problem" role="alert">{loader.problem}</p>
    <div>
      <button type="button" class="secondary" onclick={() => void load(true)}>
        <RefreshCw size={16} aria-hidden="true" />
        {i18n.m.common.tryAgain}
      </button>
    </div>
  {:else}
    {#if loader.reloadFailed}
      <p class="problem" role="alert">{loader.problem}</p>
      <div>
        <button type="button" class="secondary" onclick={() => void load()}>
          <RefreshCw size={16} aria-hidden="true" />
          {i18n.m.common.tryAgain}
        </button>
      </div>
    {/if}
    <SaveResult {problem} {saved} />
  {/if}
  <p class="muted">
    {i18n.m.settings.vatRatesCard.aNewRateIsUsedFrom}
  </p>

  {#if history.length > 0}
    <h3 class="form-heading">{i18n.m.settings.vatRatesCard.earlierRates}</h3>
    <ul class="plain-list stack tight">
      {#each history as sentence, index (index)}
        <li class="muted">{sentence}</li>
      {/each}
    </ul>
  {/if}
</form>
