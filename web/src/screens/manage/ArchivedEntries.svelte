<script lang="ts">
  import Archive from "@lucide/svelte/icons/archive";
  import {
    listArchived,
    type ArchivableList,
    type Archived,
  } from "../../lib/archive";
  import { i18n } from "../../lib/i18n";
  import { attempt } from "../../lib/types";

  let {
    list,
    onRestored,
  }: { list: ArchivableList; onRestored: () => void | Promise<void> } =
    $props();

  let open = $state(false);
  let entries = $state<Archived[]>([]);
  let problem = $state("");
  let restoringId = $state<string | null>(null);

  const setProblem = (message: string) => (problem = message);

  function show() {
    return attempt(async () => {
      entries = await listArchived(list);
      open = true;
    }, setProblem);
  }

  function bringBack(entry: Archived) {
    if (restoringId !== null) return;

    return attempt(async () => {
      restoringId = entry.id;
      try {
        const response = await fetch(`/api/${list}/${entry.id}/restore`, {
          method: "POST",
        });

        if (response.status === 409) {
          problem = i18n.m.production.archive.restoreConflict;
          return;
        }

        if (response.status === 400 && list === "locations") {
          problem = i18n.m.production.archive.restoreParentArchived;
          return;
        }

        if (!response.ok) {
          problem = i18n.m.production.archive.restoreFailed;
          return;
        }

        entries = entries.filter((item) => item.id !== entry.id);
        await onRestored();
      } finally {
        restoringId = null;
      }
    }, setProblem);
  }
</script>

{#if open}
  <section class="stack archived">
    <h2>{i18n.m.production.archive.noLongerUsedHeading}</h2>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#each entries as entry (entry.id)}
      <div class="card recent">
        <span>{entry.name}</span>
        <div class="row">
          <button
            class="secondary"
            disabled={restoringId !== null}
            onclick={() => bringBack(entry)}
          >
            {restoringId === entry.id
              ? i18n.m.production.archive.restoring
              : i18n.m.production.archive.useAgain}
          </button>
        </div>
      </div>
    {:else}
      <p class="muted">{i18n.m.production.archive.nothingHere}</p>
    {/each}
    <button
      class="link-button"
      onclick={() => {
        open = false;
        problem = "";
      }}
    >
      {i18n.m.production.archive.hideThese}
    </button>
  </section>
{:else}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <button class="link-button" onclick={show}>
    <Archive size={16} aria-hidden="true" />{i18n.m.production.archive
      .showArchived}
  </button>
{/if}
