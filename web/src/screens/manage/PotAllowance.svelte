<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import { tick } from "svelte";
  import { api } from "../../api/client";
  import { aboutMoney, moneyProblem, readMoney } from "../../lib/costs";
  import { i18n } from "../../lib/i18n";
  import type { Schemas } from "../../lib/types";

  // What it costs to pot one plant into a size, under Seed store, Pot sizes: the owner's alone.
  let {
    size,
    allowance,
    standardRate,
    onSaved,
  }: {
    size: { id: string; name: string };
    /** Undefined when the amounts couldn't be fetched. */
    allowance: Schemas["PotAllowance"] | undefined;
    /** Today's standard rate, which a new amount is worked out at, or null if not loaded. */
    standardRate: number | null;
    onSaved: () => Promise<void>;
  } = $props();

  const mostEach = 999.99;

  let editing = $state(false);
  let amount = $state("");
  let beforeVat = $state(false);
  let problem = $state("");
  let inputInvalid = $state(false);
  let said = $state("");
  let busy = $state(false);
  let box = $state<HTMLInputElement>();
  let opener = $state<HTMLButtonElement>();

  const each = $derived(
    allowance?.each
      ? {
          withVat: Number(allowance.each.withVat),
          beforeVat: Number(allowance.each.beforeVat),
        }
      : null,
  );

  /** The amount typed, or null for none: nought is taken as none, as for seed trays. */
  const typed = $derived(amount.trim() ? readMoney(amount) : 0);

  /** "That's £0.35 before VAT at 20%." for what's typed, as it's typed. */
  const preview = $derived.by(() => {
    if (!typed || typed > mostEach || standardRate === null) {
      return "";
    }

    const factor = 1 + standardRate / 100;
    return beforeVat
      ? i18n.t(i18n.m.production.potSizes.allowance.previewWithVat, {
          amount: aboutMoney(typed * factor),
          rate: standardRate,
        })
      : i18n.t(i18n.m.production.potSizes.allowance.previewBeforeVat, {
          amount: aboutMoney(typed / factor),
          rate: standardRate,
        });
  });

  const describedBy = $derived(
    [
      problem ? `allowance-problem-${size.id}` : "",
      preview ? `allowance-preview-${size.id}` : "",
      `allowance-help-${size.id}`,
    ]
      .filter(Boolean)
      .join(" "),
  );

  async function open() {
    said = "";
    problem = "";
    inputInvalid = false;
    amount = allowance?.costEach ? Number(allowance.costEach).toFixed(2) : "";
    beforeVat = allowance?.costEach ? !allowance.includesVat : false;
    editing = true;
    await tick();
    box?.focus();
  }

  /** The form closes and the focus goes back to the button that opened it. */
  async function close() {
    editing = false;
    await tick();
    opener?.focus();
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    const a = i18n.m.production.potSizes.allowance;

    if (typed === null) {
      problem = moneyProblem();
      inputInvalid = true;
      box?.focus();
      return;
    }

    if (typed > mostEach) {
      problem = a.tooMuch;
      inputInvalid = true;
      box?.focus();
      return;
    }

    busy = true;
    problem = "";
    inputInvalid = false;

    try {
      const costEach = typed || null;
      const { data, response } = await api.PUT(
        "/api/pot-sizes/{id}/allowance",
        {
          params: { path: { id: size.id } },
          body: { costEach, includesVat: !beforeVat },
        },
      );

      if (!response.ok || !data) {
        problem = a.saveFailed;
        return;
      }

      said = !data.changed
        ? a.unchanged
        : costEach === null
          ? data.reachesBack
            ? i18n.t(a.clearedBack, { name: size.name })
            : i18n.t(a.clearedFromToday, { name: size.name })
          : data.first
            ? i18n.t(a.firstAmount, { name: size.name })
            : data.reachesBack
              ? i18n.t(a.reachesBack, { name: size.name })
              : a.fromToday;
      await onSaved();
      await close();
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = false;
    }
  }
</script>

<div class="stack tight pot-allowance">
  {#if editing}
    <form class="stack tight" onsubmit={save}>
      <label>
        {i18n.m.production.potSizes.allowance.costInputLabel}
        <input
          bind:this={box}
          bind:value={amount}
          oninput={() => {
            problem = "";
            inputInvalid = false;
          }}
          inputmode="decimal"
          autocomplete="off"
          aria-invalid={inputInvalid ? "true" : undefined}
          aria-describedby={describedBy}
        />
      </label>
      {#if problem}<p
          class="problem"
          role="alert"
          id="allowance-problem-{size.id}"
        >
          {problem}
        </p>{/if}
      {#if preview}<p class="muted" id="allowance-preview-{size.id}">
          {preview}
        </p>{/if}
      <p class="muted" id="allowance-help-{size.id}">
        {i18n.m.production.potSizes.allowance.helpText}
      </p>
      <label class="tick">
        <input
          type="checkbox"
          bind:checked={beforeVat}
          aria-describedby={preview
            ? `allowance-preview-${size.id}`
            : undefined}
        />
        {i18n.m.production.potSizes.allowance.beforeVatCheckbox}
      </label>
      <div class="row">
        <button type="submit" disabled={busy}>
          <Check size={16} aria-hidden="true" />
          {i18n.m.production.potSizes.allowance.saveBtn}
        </button>
        <button type="button" class="secondary" onclick={close}>
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {:else if allowance === undefined}
    <span class="muted">
      {i18n.m.production.potSizes.allowance.fetchFailed}
    </span>
  {:else}
    <span class="muted">
      {each
        ? i18n.t(i18n.m.production.potSizes.allowance.summarySet, {
            withVat: aboutMoney(each.withVat),
            beforeVat: aboutMoney(each.beforeVat),
          })
        : allowance.set
          ? i18n.m.production.potSizes.allowance.summaryNothing
          : i18n.m.production.potSizes.allowance.summaryUnset}
    </span>
    <button
      type="button"
      class="link-button"
      bind:this={opener}
      aria-label={each
        ? i18n.t(i18n.m.production.potSizes.allowance.changeAriaLabel, {
            name: size.name,
          })
        : i18n.t(i18n.m.production.potSizes.allowance.setAriaLabel, {
            name: size.name,
          })}
      onclick={open}
    >
      <PoundSterling size={16} aria-hidden="true" />{each
        ? i18n.m.production.potSizes.allowance.changeBtn
        : i18n.m.production.potSizes.allowance.setBtn}
    </button>
  {/if}
  {#if said}<p class="card done" role="status">{said}</p>{/if}
</div>
