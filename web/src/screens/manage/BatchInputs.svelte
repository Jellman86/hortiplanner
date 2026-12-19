<script lang="ts">
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import { api } from "../../api/client";
  import { attempt, type Schemas } from "../../lib/types";

  let {
    batches,
    filter,
    onSaved,
  }: {
    batches: Schemas["LifecycleBatch"][];
    filter: string;
    onSaved: () => Promise<void>;
  } = $props();

  let supplies = $state<Schemas["SupplyResponse"][]>([]);
  let pots = $state<Schemas["PotSizeResponse"][]>([]);
  let opened = $state(false);
  let loading = $state(false);
  let busy = $state(false);
  let batchId = $state("");
  let itemId = $state("");
  let quantity = $state<number | undefined>();
  let exact = $state(false);
  let problem = $state("");
  let requestId = "";
  let previous = "";
  const pot = $derived(pots.find((p) => p.id === itemId));
  const unit = $derived(
    pot ? "pots" : supplies.find((c) => c.id === itemId)?.unit,
  );

  async function open() {
    problem = "";
    supplies = [];
    pots = [];
    opened = true;
    batchId =
      filter !== "all"
        ? filter
        : batches.length === 1
          ? batches[0].batchId
          : "";
    itemId = "";
    quantity = undefined;
    exact = false;
    loading = true;
    await attempt(
      async () => {
        const [items, sizes] = await Promise.all([
          api.GET("/api/consumables"),
          api.GET("/api/pot-sizes"),
        ]);
        supplies = items.data ?? [];
        pots = sizes.data ?? [];
        if (!items.data || !sizes.data)
          problem = "We couldn’t load all your supplies. Please try again.";
      },
      (m) => (problem = m),
    );
    loading = false;
  }
  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (!itemId || !batchId || busy) return;
    busy = true;
    problem = "";
    const body = {
      consumableId: pot ? null : itemId,
      potSizeId: pot ? itemId : null,
      quantity: quantity ?? null,
      estimated: !exact,
    };
    const identity = JSON.stringify([batchId, body]);
    if (previous !== identity) {
      requestId = crypto.randomUUID();
      previous = identity;
    }
    await attempt(
      async () => {
        const { response, error } = await api.POST(
          "/api/batches/{batchId}/inputs",
          { params: { path: { batchId } }, body: { ...body, requestId } },
        );
        if (!response.ok) {
          problem =
            error?.message ??
            "We couldn’t record this. Check the batch and supplies and try again.";
          return;
        }
        opened = false;
        previous = "";
        await onSaved();
      },
      (m) => (problem = m),
    );
    busy = false;
  }
</script>

<div class="stack tight">
  {#if !opened}
    <button class="secondary compact-btn" disabled={busy} onclick={open}>
      <PackageOpen size={16} aria-hidden="true" />Record supplies used
    </button>
  {:else}
    <form class="form-card stack" onsubmit={save}>
      <h2 class="form-heading">Record supplies used</h2>
      {#if problem}<p role="alert" class="problem">{problem}</p>{/if}
      {#if loading}<p role="status">We’re loading your supplies.</p>
      {:else if supplies.length || pots.length}
        <div class="field-grid">
          {#if batches.length > 1}
            <label>
              Batch<select required bind:value={batchId}>
                <option value="">Choose a batch</option>
                {#each batches as b (b.batchId)}
                  <option value={b.batchId}>
                    {b.traceabilityCode} · {b.plantName}
                  </option>
                {/each}
              </select>
            </label>
          {/if}
          <label>
            What did you use?
            <select
              required
              bind:value={itemId}
              onchange={() => {
                quantity = undefined;
                exact = false;
              }}
            >
              <option value="">Choose a supply</option>
              {#if supplies.length}
                <optgroup label="Consumables">
                  {#each supplies as c (c.id)}<option value={c.id}>
                      {c.name} ({c.unit})
                    </option>{/each}
                </optgroup>
              {/if}
              {#if pots.length}
                <optgroup label="Pot sizes">
                  {#each pots as p (p.id)}<option value={p.id}>
                      {p.name}
                    </option>{/each}
                </optgroup>
              {/if}
            </select>
          </label>
          <label>
            Amount{unit ? ` (${unit})` : ""} (optional)
            <input
              type="number"
              step={pot ? 1 : 0.001}
              min={pot ? 1 : 0.001}
              max="999999999.999"
              inputmode={pot ? "numeric" : "decimal"}
              oninput={(event) => {
                if (!event.currentTarget.value) exact = false;
              }}
              bind:value={quantity}
              placeholder="Leave blank if unknown"
            />
          </label>
        </div>
        {#if quantity != null}
          <label class="tick">
            <input type="checkbox" bind:checked={exact} />I measured the exact
            amount.
          </label>
        {:else}
          <p class="muted">
            A rough estimate is fine. If you leave the amount blank, we’ll flag
            the stock for a count.
          </p>
        {/if}
      {:else if !problem}
        <p>An owner can add supplies and pots in Seed store.</p>
      {/if}
      <div class="form-actions">
        {#if supplies.length || pots.length}
          <button
            type="submit"
            disabled={busy || loading || !itemId || !batchId}
          >
            Record use
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => (opened = false)}
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}
</div>
