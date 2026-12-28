<script lang="ts">
  import { untrack } from "svelte";
  import { api } from "../../api/client";
  import { attempt, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";
  import { i18n } from "../../lib/i18n";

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
            i18n.m.buying.supplyForm.weCouldntAddThisItemCheck;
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
    {line
      ? i18n.m.buying.purchaseDetail.addToConsumables
      : i18n.m.buying.supplyForm.addAConsumable}
  </h2>
  {#if line}
    <p>
      {line.description}{line.quantity != null ? ` × ${line.quantity}` : ""}
    </p>
    <p class="muted">
      {i18n.m.buying.supplyForm.chooseTheUnitYoullUseWhen}
    </p>
  {/if}
  <label>
    {i18n.m.buying.supplyForm.itemName}<input
      required
      maxlength="200"
      placeholder={i18n.m.buying.supplyForm.seedCompost}
      bind:value={name}
    />
  </label>
  <div class="field-grid">
    <label>
      {i18n.m.buying.supplyForm.unit}<input
        required
        maxlength="30"
        placeholder={i18n.m.buying.supplyForm.litresKgOrSheets}
        bind:value={unit}
      />
    </label>
    <label>
      {i18n.m.buying.supplyForm.amountInStockOptional}<input
        type="number"
        step="0.001"
        min="0"
        max="999999999.999"
        inputmode="decimal"
        bind:value={quantity}
      />
    </label>
  </div>
  <FormFooter
    primaryLabel={i18n.m.buying.supplyForm.addToStock}
    primaryType="submit"
    saving={busy}
    primaryDisabled={!name.trim() || !unit.trim()}
    cancelLabel={onCancel ? i18n.m.common.cancel : ""}
    cancelDisabled={busy}
    {onCancel}
    {problem}
    status={!busy && (!name.trim() || !unit.trim())
      ? i18n.m.buying.supplyForm.enterAnItemNameAndUnit
      : ""}
    quiet
  />
</form>
