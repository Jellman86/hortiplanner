<script lang="ts">
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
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
    pot
      ? i18n.m.production.consumables.batchInputs.potsUnit
      : supplies.find((c) => c.id === itemId)?.unit,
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
        supplies = items.response.ok ? (items.data ?? []) : [];
        pots = sizes.response.ok ? (sizes.data ?? []) : [];
        if (!items.response.ok || !sizes.response.ok)
          problem = i18n.m.production.consumables.batchInputs.loadFailed;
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
            i18n.m.production.consumables.batchInputs.saveFailed;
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
      <PackageOpen size={16} aria-hidden="true" />{i18n.m.production.consumables
        .batchInputs.recordSuppliesUsed}
    </button>
  {:else}
    <form class="form-card stack" onsubmit={save}>
      <h2 class="form-heading">
        {i18n.m.production.consumables.batchInputs.recordSuppliesUsed}
      </h2>
      {#if problem}<p role="alert" class="problem">{problem}</p>{/if}
      {#if loading}<p role="status">
          {i18n.m.production.consumables.batchInputs.loadingSupplies}
        </p>
      {:else if supplies.length || pots.length}
        <div class="field-grid">
          {#if batches.length > 1}
            <label>
              {i18n.m.production.consumables.batchInputs.batchLabel}<select
                required
                bind:value={batchId}
              >
                <option value="">
                  {i18n.m.production.consumables.batchInputs.chooseBatch}
                </option>
                {#each batches as b (b.batchId)}
                  <option value={b.batchId}>
                    {b.traceabilityCode} · {b.plantName}
                  </option>
                {/each}
              </select>
            </label>
          {/if}
          <label>
            {i18n.m.production.consumables.batchInputs.whatUsedLabel}
            <select
              required
              bind:value={itemId}
              onchange={() => {
                quantity = undefined;
                exact = false;
              }}
            >
              <option value="">
                {i18n.m.production.consumables.batchInputs.chooseSupply}
              </option>
              {#if supplies.length}
                <optgroup
                  label={i18n.m.production.consumables.batchInputs
                    .groupConsumables}
                >
                  {#each supplies as c (c.id)}<option value={c.id}>
                      {c.name} ({c.unit})
                    </option>{/each}
                </optgroup>
              {/if}
              {#if pots.length}
                <optgroup
                  label={i18n.m.production.consumables.batchInputs
                    .groupPotSizes}
                >
                  {#each pots as p (p.id)}<option value={p.id}>
                      {p.name}
                    </option>{/each}
                </optgroup>
              {/if}
            </select>
          </label>
          <label>
            {unit
              ? i18n.t(
                  i18n.m.production.consumables.batchInputs.amountLabelWithUnit,
                  { unit },
                )
              : i18n.m.production.consumables.batchInputs.amountLabelBare}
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
              placeholder={i18n.m.production.consumables.batchInputs
                .amountPlaceholder}
            />
          </label>
        </div>
        {#if quantity != null}
          <label class="tick">
            <input type="checkbox" bind:checked={exact} />{i18n.m.production
              .consumables.batchInputs.exactCheckbox}
          </label>
        {:else}
          <p class="muted">
            {i18n.m.production.consumables.batchInputs.roughHint}
          </p>
        {/if}
      {:else if !problem}
        <p>{i18n.m.production.consumables.batchInputs.ownerCanAddNote}</p>
      {/if}
      <div class="form-actions">
        {#if supplies.length || pots.length}
          <button
            type="submit"
            disabled={busy || loading || !itemId || !batchId}
          >
            {i18n.m.production.consumables.batchInputs.recordUseBtn}
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => (opened = false)}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
      {#if !busy && !loading && (supplies.length || pots.length) && (!itemId || !batchId)}
        <p class="muted">
          {!batchId
            ? i18n.m.production.consumables.batchInputs
                .chooseBatchAndSupplyFirst
            : i18n.m.production.consumables.batchInputs.chooseSupplyFirst}
        </p>
      {/if}
    </form>
  {/if}
</div>
