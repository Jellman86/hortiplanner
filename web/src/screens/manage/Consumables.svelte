<script lang="ts">
  import { onMount } from "svelte";
  import Archive from "@lucide/svelte/icons/archive";
  import Hash from "@lucide/svelte/icons/hash";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import { api } from "../../api/client";
  import { dayLabel } from "../../lib/dates";
  import { isOn } from "../../lib/features.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import HubNav from "../HubNav.svelte";
  import FormPanel from "../FormPanel.svelte";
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
  let amount = $state<number | undefined>();
  let problem = $state("");
  let busy = $state(false);
  let loaded = $state(false);
  let archived = $state(false);
  const visible = $derived(
    items
      .filter((i) => i.archived === archived)
      .sort((a, b) => Number(b.needsCount) - Number(a.needsCount)),
  );

  async function load() {
    problem = "";
    const { data } = await api.GET("/api/consumables", {
      params: { query: { includeArchived: true } },
    });
    if (!data) {
      problem = "We couldn’t load the supplies. Please try again.";
      return;
    }
    items = data;
    loaded = true;
  }
  onMount(() => void attempt(load, (m) => (problem = m)));

  async function change(item: Supply, archive?: boolean) {
    if (busy) return;
    busy = true;
    problem = "";
    await attempt(
      async () => {
        const { response, error } = await api.PUT("/api/consumables/{id}", {
          params: { path: { id: item.id } },
          body: { quantity: amount ?? null, archived: archive },
        });
        if (!response.ok) {
          problem =
            error?.message ?? "We couldn’t save that change. Please try again.";
          return;
        }
        counting = "";
        await load();
      },
      (m) => (problem = m),
    );
    busy = false;
  }
</script>

<main class="page-wide">
  <h1>Consumables</h1>
  <HubNav page="consumables" />
  <p class="muted">
    Record what you use on a batch in Production. A fresh count here replaces
    the estimate.
  </p>
  <div class="split">
    <section>
      <FormPanel label="Add a consumable">
        <SupplyForm
          onSaved={async () => {
            archived = false;
            await load();
          }}
        />
      </FormPanel>
      {#if isOn("Purchases")}
        <button class="secondary" onclick={onPurchases}>
          <ReceiptText size={16} aria-hidden="true" />Open purchases
        </button>
        <p class="muted">
          To bring supplies in from an invoice, choose Add to Consumables beside
          a sundries item.
        </p>
      {/if}
    </section>
    <section>
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      {#if archived || items.some((i) => i.archived)}
        <label class="tick">
          <input type="checkbox" bind:checked={archived} /> Show items we’ve stopped
          using
        </label>
      {/if}
      <div class="card-grid record-grid">
        {#each visible as item (item.id)}
          {@const source = item.source}
          <article class="card stack">
            <h2 class="form-heading">{item.name}</h2>
            <strong>
              {item.needsCount
                ? "Needs a count"
                : `${item.estimated ? "About " : ""}${Number(item.quantity).toLocaleString("en-GB")} ${item.unit}`}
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
                  Amount in stock ({item.unit})<input
                    type="number"
                    required
                    min="0"
                    step="0.001"
                    max="999999999.999"
                    inputmode="decimal"
                    bind:value={amount}
                  />
                </label>
                <div class="form-actions">
                  <button disabled={busy} type="submit">Save count</button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => (counting = "")}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            {:else if item.archived}
              <button
                class="link-button"
                disabled={busy}
                onclick={() => change(item, false)}
              >
                <Undo2 size={16} aria-hidden="true" />Use again
              </button>
            {:else}
              <div class="row card-actions">
                <button
                  class="link-button"
                  onclick={() => {
                    counting = item.id;
                    amount = undefined;
                  }}
                >
                  <Hash size={16} aria-hidden="true" />Count
                </button>
                <button
                  class="link-button"
                  disabled={busy}
                  onclick={() => change(item, true)}
                >
                  <Archive size={16} aria-hidden="true" />Stop using
                </button>
              </div>
            {/if}
          </article>
        {:else}
          {#if loaded}<p class="note-empty muted">
              {archived
                ? "You haven’t stopped using any supplies."
                : "You haven’t added any supplies yet."}
            </p>{/if}
        {/each}
      </div>
    </section>
  </div>
  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>
