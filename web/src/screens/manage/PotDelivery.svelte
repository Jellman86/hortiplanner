<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { attempt, type Schemas } from "../../lib/types";

  let {
    line,
    onSaved,
    onCancel,
  }: {
    line: Schemas["LineResponse"];
    onSaved: () => Promise<void>;
    onCancel: () => void;
  } = $props();

  let sizes = $state<Schemas["PotSizeResponse"][]>([]);
  let sizeId = $state("");
  let newName = $state("");
  let quantity = $state<number | undefined>();
  let fromEmpty = $state(false);
  let busy = $state(false);
  let loading = $state(true);
  let problem = $state("");
  const selected = $derived(sizes.find((s) => s.id === sizeId));
  const canStart = $derived(
    selected?.quantityInStock == null && !selected?.needsCount,
  );
  const removing = $derived(!!line.stockPotSizeId);

  onMount(() => {
    if (removing) return;
    void attempt(
      async () => {
        const { data } = await api.GET("/api/pot-sizes");
        if (!data) {
          problem =
            "We couldn’t load pot sizes. Close this form and try again.";
          return;
        }
        sizes = data.filter((s) => !s.archived);
        if (!sizes.length) sizeId = "new";
        loading = false;
      },
      (message) => (problem = message),
    );
  });

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    problem = "";
    await attempt(
      async () => {
        const params = { path: { lineId: line.id } };
        if (removing) {
          const { response } = await api.DELETE(
            "/api/pot-sizes/from-purchase/{lineId}",
            { params },
          );
          if (!response.ok) {
            problem =
              "We couldn’t remove this link. Refresh the purchase and try again.";
            return;
          }
        } else {
          if (sizeId === "new") {
            const { data } = await api.POST("/api/pot-sizes", {
              body: { name: newName.trim(), quantityInStock: null },
            });
            if (!data) {
              problem =
                "Check the size name. If it already exists, choose it from the list or restore it in Seed store.";
              return;
            }
            sizes.push({
              id: data.id,
              name: newName.trim(),
              quantityInStock: null,
              archived: false,
              photoIds: [],
              estimated: false,
              needsCount: false,
            });
            sizeId = data.id;
          }
          const { response, error } = await api.POST(
            "/api/pot-sizes/from-purchase/{lineId}",
            {
              params,
              body: {
                potSizeId: sizeId,
                quantity: quantity ?? null,
                fromEmpty: !!quantity && canStart && fromEmpty,
              },
            },
          );
          if (!response.ok) {
            problem =
              error?.message ??
              "We couldn’t link these pots. Check the purchase and pot size.";
            return;
          }
        }
        await onSaved();
      },
      (message) => (problem = message),
    );
    busy = false;
  }
</script>

<form class="form-card stack" onsubmit={save}>
  <h3 class="form-heading">
    {removing ? "Remove the pot link?" : "Add to Pot sizes"}
  </h3>
  <p>{line.description}{line.quantity != null ? " × " + line.quantity : ""}</p>
  {#if removing}
    <p>
      This removes the link to {line.stockPotSizeName} and reverses any pots added
      since the last stocktake. Later counts and batch records stay as they are.
    </p>
  {:else if loading}
    {#if !problem}<p role="status">Loading pot sizes…</p>{/if}
  {:else}
    <label>
      Pot size
      <select required bind:value={sizeId} onchange={() => (fromEmpty = false)}>
        <option value="">Choose a pot size</option>
        {#each sizes as size (size.id)}<option value={size.id}>
            {size.name}
          </option>{/each}
        <option value="new">Add a new size</option>
      </select>
    </label>
    {#if sizeId === "new"}
      <label>
        New pot size<input
          required
          maxlength="80"
          placeholder="9 cm"
          bind:value={newName}
        />
      </label>
    {/if}
    <label>
      Number of pots to add (optional)
      <input
        type="number"
        min="1"
        max="2147483647"
        step="1"
        inputmode="numeric"
        bind:value={quantity}
      />
    </label>
    <p class="muted">
      Enter individual pots. For two sleeves of 50, enter 100. Leave this blank
      to link the invoice without changing stock, for example if you’ve already
      counted the pots.
    </p>
    {#if sizeId && quantity}
      {#if selected?.quantityInStock != null}
        {@const total = Number(selected.quantityInStock) + quantity}
        {@const summary = `${selected.estimated ? "about " : ""}${total.toLocaleString("en-GB")} ${total === 1 ? "pot" : "pots"}`}
        <p role="status">
          After delivery you’ll have {summary} of this size.
        </p>
      {:else}
        {#if canStart}
          <label class="tick">
            <input type="checkbox" bind:checked={fromEmpty} />We had no pots of
            this size before this delivery.
          </label>
        {/if}
        {#if !canStart || !fromEmpty}<p class="muted">
            We’ll record the delivery. Count all pots of this size in Seed store
            when you know how many you have.
          </p>{/if}
      {/if}
    {/if}
  {/if}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <div class="form-actions">
    <button
      type="submit"
      disabled={busy ||
        (!removing &&
          (loading || !sizeId || (sizeId === "new" && !newName.trim())))}
    >
      {removing
        ? "Remove link"
        : quantity
          ? "Add pots to stock"
          : "Link pot size"}
    </button>
    <button type="button" class="secondary" disabled={busy} onclick={onCancel}>
      Cancel
    </button>
  </div>
</form>
