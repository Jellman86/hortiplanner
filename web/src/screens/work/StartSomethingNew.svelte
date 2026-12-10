<script lang="ts">
  import {
    groupNewItems,
    type NewItem,
    type NewItemId,
  } from "../../lib/newItems";

  let { items, onPick }: { items: NewItem[]; onPick: (id: NewItemId) => void } =
    $props();
  const groups = $derived(groupNewItems(items));
</script>

<section
  class="card stack home-launchers"
  aria-labelledby="start-something-new"
>
  <h2 class="home-col-heading" id="start-something-new">Start something new</h2>
  {#each groups as { group, items: groupItems } (group)}
    <div class="new-item-group" class:new-item-lists={group === "Lists"}>
      <h3 class="new-group-title">{group}</h3>
      {#each groupItems as item (item.id)}
        <button
          type="button"
          class="secondary new-item"
          onclick={() => onPick(item.id)}
        >
          <item.icon size={18} aria-hidden="true" />
          <span
            ><strong>{item.label}</strong>{#if item.hint}<small
                >{item.hint}</small
              >{/if}</span
          >
        </button>
      {/each}
    </div>
  {/each}
</section>
