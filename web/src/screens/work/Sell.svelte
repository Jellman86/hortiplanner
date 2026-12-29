<script lang="ts">
  import { api } from "../../api/client";
  import FormFooter from "../FormFooter.svelte";
  import { isBatchForSale } from "../../lib/batchPurpose";
  import { readMoney } from "../../lib/costs";
  import { isOn } from "../../lib/features.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { describeWaiting } from "../../lib/queue";
  import { useScreenWork } from "../../lib/screenWork";
  import { withRecordedDay } from "../../lib/workDays";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import { quantityPresets } from "../../lib/tray";
  import type { Schemas } from "../../lib/types";
  import {
    countedSinceNote,
    isRecorded,
    outcomeProblem,
    plantName,
    work,
  } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import Stepper from "./Stepper.svelte";

  // Plants sold from a tray, recorded by hand, with what each went for. Work like any other, so it waits on a
  // phone without a signal and can be undone.
  let {
    container,
    when,
    workDay,
    onChangeDay,
    owner = false,
    onDone,
    onCancel,
    onCount,
    onSellWithPassport,
  }: {
    container: Schemas["ContainerResponse"];
    /** When the sale was, if not just now. */
    when?: string;
    workDay?: string;
    onChangeDay?: (day: string) => void;
    /** The owner is told the day's till total still goes in under Money. */
    owner?: boolean;
    onDone: (message: string, eventId: string) => void;
    onCancel: () => void;
    /** Opens Count for this tray, when it hasn't been counted yet. */
    onCount?: () => void;
    /** Opens Plant passports to issue a passport and record the sale for a business or posted customer. */
    onSellWithPassport?: (sale: {
      batchId: string;
      quantity: number;
      priceEach: number | null;
    }) => void;
  } = $props();

  const mostEach = 9999.99;
  const priceProblem = $derived(i18n.m.tray.sell.priceProblem);

  let chosen = $state<string | null>(null);
  let buyerKind = $state<"garden" | "business">("garden");
  let quantity = $state(1);
  let invalidQuantity = $state<string | null>(null);
  let price = $state("");
  // Whether the price was typed, so a slow plant list never overwrites it.
  let typed = $state(false);
  // "loading", then the list's price, "none" when it has none, or "unreadable" without a signal.
  let listed = $state<number | "loading" | "none" | "unreadable">("loading");
  let problem = $state("");
  let busy = $state(false);
  let priceBox = $state<HTMLInputElement>();
  const screenWork = useScreenWork();

  const saleLines = $derived(
    container.contents.filter((item) => isBatchForSale(item.purpose)),
  );

  const line = $derived(
    saleLines.find((item) => item.batchId === chosen) ?? saleLines[0],
  );
  const available = $derived(line ? Number(line.quantity) : 0);

  $effect(() => {
    void line?.batchId;
    invalidQuantity = null;
    if (line && !line.notCounted && quantity > available) {
      quantity = Math.max(1, available);
    }
  });

  const potSizeId = $derived(
    container.kind === "Tray" ? null : container.potSizeId,
  );

  /** The plant list's price for this plant in this tray's pot size, if there is one. */
  async function lookUpPrice(plantId: string) {
    if (!potSizeId) {
      listed = "none";
      return;
    }

    listed = "loading";
    let found: number | "none" | "unreadable";

    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/plants", { signal }),
      );
      if (!response.ok || !data) {
        found = "unreadable";
      } else {
        const price = data
          .find((plant) => plant.id === plantId)
          ?.prices.find((item) => item.potSizeId === potSizeId);
        found = price ? Number(price.price) : "none";
      }
    } catch {
      found = "unreadable";
    }

    // A reply for a batch no longer chosen is left alone.
    if (plantId !== line.plantId) {
      return;
    }

    listed = found;

    if (!typed) {
      price = typeof found === "number" ? found.toFixed(2) : "";
    }
  }

  // Looked up again when a mixed tray's other batch is chosen.
  $effect(() => {
    if (line) {
      void lookUpPrice(line.plantId);
    }
  });

  const help = $derived(
    !potSizeId
      ? i18n.m.tray.sell.noPotSizeHelp
      : listed === "unreadable"
        ? i18n.m.tray.sell.offlinePriceHelp
        : listed === "none"
          ? i18n.m.tray.sell.noListedPriceHelp
          : typeof listed === "number"
            ? i18n.t(i18n.m.tray.sell.listedPriceHelp, {
                potSize: container.potSizeName ?? "",
              })
            : "",
  );

  async function record(event: SubmitEvent) {
    event.preventDefault();
    if (invalidQuantity != null) {
      return;
    }
    const each = price.trim() ? readMoney(price) : null;

    if (price.trim() && (each === null || each > mostEach)) {
      problem = priceProblem;
      priceBox?.focus();
      return;
    }

    if (isOn("Passports") && buyerKind === "business" && onSellWithPassport) {
      onSellWithPassport({ batchId: line.batchId, quantity, priceEach: each });
      return;
    }

    busy = true;
    problem = "";
    const what = `${formatNumber(quantity, i18n.locale)} ${plantName(line.commonName, line.variety)}`;
    const item = work.sell(
      container.id,
      { batchId: line.batchId, quantity, priceEach: each },
      when,
    );
    const baseDescription = i18n.t(i18n.m.tray.sell.waitingDescription, {
      what,
      code: container.labelCode,
    });
    const description = workDay
      ? withRecordedDay(baseDescription, workDay)
      : baseDescription;
    const outcome = await screenWork.record(item, description);
    busy = false;

    if (outcome.kind === "queued") {
      describeWaiting(outcome.eventId, description);
    }

    if (!screenWork.isOpen()) {
      return;
    }

    if (isRecorded(outcome)) {
      onDone(
        i18n.t(i18n.m.tray.sell.done, {
          what,
          note: countedSinceNote(outcome),
        }),
        outcome.eventId,
      );
    } else {
      problem = outcomeProblem(outcome, item.url);
    }
  }
</script>

<ActionFrame
  title={i18n.m.tray.sell.title}
  {problem}
  {onCancel}
  {container}
  {busy}
  {when}
  {workDay}
  {onChangeDay}
  hideBack={!!line && !line.notCounted}
>
  {#if !line}
    <p class="muted">
      {i18n.m.tray.sell.noneForSale}
    </p>
  {:else}
    <BatchChoice lines={saleLines} bind:selected={chosen} />
    {#if line.notCounted}
      <p>
        {i18n.m.tray.sell.notCountedPrompt}
      </p>
      {#if onCount}
        <div>
          <button type="button" onclick={onCount}>
            {i18n.m.tray.sell.countThisTray}
          </button>
        </div>
      {/if}
    {:else}
      <form class="stack" onsubmit={record}>
        <p>{i18n.m.tray.sell.howManySold}</p>
        <Stepper
          bind:value={quantity}
          bind:invalidEntry={invalidQuantity}
          max={available}
          overMaxMessage={i18n.t(i18n.m.tray.lose.overMax, {
            max: formatNumber(available, i18n.locale),
          })}
          presets={quantityPresets(available)}
        />
        <label>
          {i18n.m.tray.sell.priceEachLabel}
          <input
            bind:this={priceBox}
            bind:value={price}
            oninput={() => {
              typed = true;
              problem = "";
            }}
            inputmode="decimal"
            autocomplete="off"
            aria-describedby={help ? "sale-price-help" : undefined}
            aria-invalid={problem === priceProblem ? "true" : undefined}
          />
        </label>
        {#if help}<p class="muted" id="sale-price-help">{help}</p>{/if}
        {#if isOn("Passports") && onSellWithPassport}
          <fieldset class="stack tight">
            <legend class="field-label">
              {i18n.m.tray.sell.whoBoughtLegend}
            </legend>
            <label class="tick">
              <input type="radio" bind:group={buyerKind} value="garden" />
              {i18n.m.tray.sell.buyerGarden}
            </label>
            <label class="tick">
              <input type="radio" bind:group={buyerKind} value="business" />
              {i18n.m.tray.sell.buyerBusiness}
            </label>
            {#if buyerKind === "business"}
              <p class="card caution" role="status">
                {i18n.m.tray.sell.businessPassportNote}
              </p>
            {/if}
          </fieldset>
        {/if}
        {#if owner}
          <p class="muted">
            {i18n.m.tray.sell.ownerMoneyNote}
          </p>
        {/if}
        <FormFooter
          primaryType="submit"
          primaryLabel={isOn("Passports") &&
          buyerKind === "business" &&
          onSellWithPassport
            ? i18n.m.tray.sell.continueToPassportButton
            : i18n.m.tray.sell.recordSaleButton}
          saving={busy}
          primaryDisabled={invalidQuantity != null}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
        />
      </form>
    {/if}
  {/if}
</ActionFrame>
