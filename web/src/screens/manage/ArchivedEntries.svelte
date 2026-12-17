<script lang="ts">
  import Archive from "@lucide/svelte/icons/archive";
  import {
    listArchived,
    type ArchivableList,
    type Archived,
  } from "../../lib/archive";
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
          problem =
            "There's already an active entry with that name. Rename or stop using the current one before restoring this one.";
          return;
        }

        if (response.status === 400 && list === "locations") {
          problem =
            "This place sits inside another place that is no longer used. Restore the place it belongs in first.";
          return;
        }

        if (!response.ok) {
          problem = "That couldn't be restored. Please try again.";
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
    <h2>No longer used</h2>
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
            {restoringId === entry.id ? "Restoring…" : "Use again"}
          </button>
        </div>
      </div>
    {:else}
      <p class="muted">There's nothing here at the moment.</p>
    {/each}
    <button
      class="link-button"
      onclick={() => {
        open = false;
        problem = "";
      }}
    >
      Hide these
    </button>
  </section>
{:else}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <button class="link-button" onclick={show}>
    <Archive size={16} aria-hidden="true" />Show ones no longer used
  </button>
{/if}
