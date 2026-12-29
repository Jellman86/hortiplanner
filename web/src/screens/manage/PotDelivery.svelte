<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { formatNumber, i18n } from "../../lib/i18n";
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
        const { data, response } = await api.GET("/api/pot-sizes");
        if (!response.ok || !data) {
          problem = i18n.m.production.potSizes.delivery.loadFailed;
          loading = false;
          return;
        }
        sizes = data.filter((s) => !s.archived);
        if (!sizes.length) sizeId = "new";
        loading = false;
      },
      (message) => {
        problem = message;
        if (message) loading = false;
      },
    );
  });

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    problem = "";
    const d = i18n.m.production.potSizes.delivery;
    await attempt(
      async () => {
        const params = { path: { lineId: line.id } };
        if (removing) {
          const { response } = await api.DELETE(
            "/api/pot-sizes/from-purchase/{lineId}",
            { params },
          );
          if (!response.ok) {
            problem = d.removeLinkFailed;
            return;
          }
        } else {
          if (sizeId === "new") {
            const { data, response } = await api.POST("/api/pot-sizes", {
              body: { name: newName.trim(), quantityInStock: null },
            });
            if (!response.ok || !data) {
              problem = d.addSizeFailed;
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
            problem = error?.message ?? d.linkFailed;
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
    {removing
      ? i18n.m.production.potSizes.delivery.removeHeading
      : i18n.m.production.potSizes.delivery.addHeading}
  </h3>
  <p>{line.description}{line.quantity != null ? " × " + line.quantity : ""}</p>
  {#if removing}
    <p>
      {i18n.t(i18n.m.production.potSizes.delivery.removeExplainer, {
        name: line.stockPotSizeName ?? "",
      })}
    </p>
  {:else if loading}
    {#if !problem}<p role="status">
        {i18n.m.production.potSizes.loading}
      </p>{/if}
  {:else}
    <label>
      {i18n.m.production.potSizes.delivery.potSizeLabel}
      <select required bind:value={sizeId} onchange={() => (fromEmpty = false)}>
        <option value="">
          {i18n.m.production.potSizes.delivery.choosePotSize}
        </option>
        {#each sizes as size (size.id)}<option value={size.id}>
            {size.name}
          </option>{/each}
        <option value="new">
          {i18n.m.production.potSizes.delivery.addNewSize}
        </option>
      </select>
    </label>
    {#if sizeId === "new"}
      <label>
        {i18n.m.production.potSizes.newPotSizeLabel}<input
          required
          maxlength="80"
          placeholder={i18n.m.production.potSizes.delivery.newSizePlaceholder}
          bind:value={newName}
        />
      </label>
    {/if}
    <label>
      {i18n.m.production.potSizes.delivery.numberOfPotsLabel}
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
      {i18n.m.production.potSizes.delivery.numberOfPotsHint}
    </p>
    {#if sizeId && quantity}
      {#if selected?.quantityInStock != null}
        {@const total = Number(selected.quantityInStock) + quantity}
        <p role="status">
          {i18n.plural(
            selected.estimated
              ? i18n.m.production.potSizes.delivery.afterDeliveryAbout
              : i18n.m.production.potSizes.delivery.afterDeliveryExact,
            total,
            { count: formatNumber(total, i18n.locale) },
          )}
        </p>
      {:else}
        {#if canStart}
          <label class="tick">
            <input type="checkbox" bind:checked={fromEmpty} />{i18n.m.production
              .potSizes.delivery.fromEmptyCheckbox}
          </label>
        {/if}
        {#if !canStart || !fromEmpty}<p class="muted">
            {i18n.m.production.potSizes.delivery.recordDeliveryHint}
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
        ? i18n.m.production.potSizes.delivery.removeLinkBtn
        : quantity
          ? i18n.m.production.potSizes.delivery.addPotsBtn
          : i18n.m.production.potSizes.delivery.linkPotSizeBtn}
    </button>
    <button type="button" class="secondary" disabled={busy} onclick={onCancel}>
      {i18n.m.common.cancel}
    </button>
  </div>
</form>
