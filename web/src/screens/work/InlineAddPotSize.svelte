<script lang="ts">
  import Plus from "@lucide/svelte/icons/plus";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";

  let {
    onAdded,
  }: {
    onAdded: (potSizeId: string) => void | Promise<void>;
  } = $props();

  const suggestions = ["7cm", "9cm", "1L", "2L"];

  let open = $state(false);
  let name = $state("");
  let busy = $state(false);
  let problem = $state("");

  async function save() {
    const clean = name.trim();
    if (!clean) {
      problem = i18n.m.work.inlinePotSize.nameRequired;
      return;
    }

    busy = true;
    problem = "";
    try {
      const { data, response } = await api.POST("/api/pot-sizes", {
        body: { name: clean, quantityInStock: null },
      });
      if (response.ok && data && "id" in data) {
        name = "";
        open = false;
        await onAdded(data.id);
        return;
      }
      if (response.status === 409) {
        const list = await api.GET("/api/pot-sizes");
        const match =
          list.response.ok && Array.isArray(list.data)
            ? list.data.find(
                (size) =>
                  !size.archived &&
                  size.name.toLowerCase() === clean.toLowerCase(),
              )
            : undefined;
        if (match) {
          name = "";
          open = false;
          await onAdded(match.id);
          return;
        }
        problem = i18n.m.work.inlinePotSize.duplicate;
        return;
      }
      problem = i18n.m.work.inlinePotSize.saveFailed;
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = false;
    }
  }
</script>

<div class="card stack tight inline-pot-size">
  <p class="muted">{i18n.m.work.inlinePotSize.emptyNotice}</p>
  {#if !open}
    <div>
      <button
        type="button"
        class="secondary"
        onclick={() => {
          open = true;
          problem = "";
        }}
      >
        <Plus size={16} aria-hidden="true" />
        {i18n.m.work.inlinePotSize.addNow}
      </button>
    </div>
  {:else}
    <div
      class="chips"
      role="group"
      aria-label={i18n.m.work.inlinePotSize.commonAria}
    >
      {#each suggestions as size (size)}
        <button
          type="button"
          class="secondary"
          aria-pressed={name.trim().toLowerCase() === size.toLowerCase()}
          disabled={busy}
          onclick={() => {
            name = size;
            problem = "";
          }}
        >
          {size}
        </button>
      {/each}
    </div>
    <label>
      {i18n.m.work.inlinePotSize.nameLabel}
      <input
        bind:value={name}
        maxlength="60"
        placeholder={i18n.m.work.inlinePotSize.namePlaceholder}
        disabled={busy}
        onkeydown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            void save();
          }
        }}
      />
    </label>
    {#if problem}
      <p class="problem" role="alert">{problem}</p>
    {/if}
    <div class="row inline-pot-actions">
      <button type="button" disabled={busy} onclick={() => void save()}>
        {busy
          ? i18n.m.work.inlinePotSize.adding
          : i18n.m.work.inlinePotSize.addButton}
      </button>
      <button
        type="button"
        class="secondary"
        disabled={busy}
        onclick={() => {
          open = false;
          problem = "";
        }}
      >
        {i18n.m.common.cancel}
      </button>
    </div>
  {/if}
</div>

<style>
  .inline-pot-size p {
    margin: 0;
  }

  .inline-pot-actions {
    flex-wrap: wrap;
  }
</style>
