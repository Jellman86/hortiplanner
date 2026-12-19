<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import { untrack } from "svelte";
  import { api } from "../../api/client";
  import { attempt, type Schemas } from "../../lib/types";

  let {
    line,
    onSaved,
    onCancel,
  }: {
    line?: Schemas["LineResponse"];
    onSaved: () => Promise<void>;
    onCancel?: () => void;
  } = $props();

  let name = $state(untrack(() => line?.description ?? ""));
  let unit = $state("");
  let quantity = $state<number | undefined>();
  let busy = $state(false);
  let problem = $state("");

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    problem = "";
    await attempt(
      async () => {
        const body = { name, unit, quantity: quantity ?? null };
        const { response, error } = line
          ? await api.POST("/api/consumables/from-purchase/{lineId}", {
              params: { path: { lineId: line.id } },
              body,
            })
          : await api.POST("/api/consumables", { body });
        if (!response.ok) {
          problem =
            error?.message ??
            "We couldn’t add this item. Check the details and try again.";
          return;
        }
        name = unit = "";
        quantity = undefined;
        await onSaved();
      },
      (m) => (problem = m),
    );
    busy = false;
  }
</script>

<form class="form-card stack" onsubmit={save}>
  <h2 class="form-heading">
    {line ? "Add to Consumables" : "Add a consumable"}
  </h2>
  {#if line}
    <p>
      {line.description}{line.quantity != null ? ` × ${line.quantity}` : ""}
    </p>
    <p class="muted">
      Choose the unit you’ll use when growing. For two 50 litre bags, enter 100
      litres.
    </p>
  {/if}
  <label>
    Item name<input
      required
      maxlength="200"
      placeholder="Seed compost"
      bind:value={name}
    />
  </label>
  <div class="field-grid">
    <label>
      Unit<input
        required
        maxlength="30"
        placeholder="Litres, kg or sheets"
        bind:value={unit}
      />
    </label>
    <label>
      Amount in stock (optional)<input
        type="number"
        step="0.001"
        min="0"
        max="999999999.999"
        inputmode="decimal"
        bind:value={quantity}
      />
    </label>
  </div>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <div class="form-actions">
    <button type="submit" disabled={busy || !name.trim() || !unit.trim()}>
      <Plus size={16} aria-hidden="true" />Add to stock
    </button>
    {#if onCancel}<button
        type="button"
        class="secondary"
        disabled={busy}
        onclick={onCancel}
      >
        Cancel
      </button>{/if}
  </div>
</form>
