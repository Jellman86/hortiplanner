<script lang="ts">
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import NewMenu from "./NewMenu.svelte";
  import type { NewItem, NewItemId } from "../lib/newItems";
  import ScanLine from "@lucide/svelte/icons/scan-line";
  import Settings from "@lucide/svelte/icons/settings";
  import Sprout from "@lucide/svelte/icons/sprout";
  import type { Me } from "../lib/boot";

  // The phone's main navigation, within reach of a thumb.
  let {
    me,
    current,
    onHome,
    newItems,
    onPickNew,
    onProduction,
    onPlants,
    onManage,
    onSettings,
  }: {
    me: Me;
    current:
      "home" | "start" | "production" | "plants" | "manage" | "settings" | null;
    onHome: () => void;
    newItems: NewItem[];
    onPickNew: (id: NewItemId) => void;
    onProduction: () => void;
    onPlants: () => void;
    onManage: () => void;
    onSettings: () => void;
  } = $props();

  const here = (item: typeof current) =>
    current === item ? ("page" as const) : undefined;
</script>

<nav class="bottom-nav" aria-label="Phone">
  <button aria-current={here("home")} onclick={onHome}>
    <span class="bottom-nav-icon" aria-hidden="true"
      ><ScanLine size={21} /></span
    >
    <span>Record</span>
  </button>
  <NewMenu items={newItems} onPick={onPickNew} variant="dock" />
  <button aria-current={here("production")} onclick={onProduction}>
    <span class="bottom-nav-icon" aria-hidden="true"><Sprout size={21} /></span>
    <span>Production</span>
  </button>
  {#if me.isOwner}
    <button aria-current={here("manage")} onclick={onManage}>
      <span class="bottom-nav-icon" aria-hidden="true"
        ><LayoutGrid size={21} /></span
      >
      <span>More</span>
    </button>
  {:else}
    <button aria-current={here("plants")} onclick={onPlants}>
      <span class="bottom-nav-icon" aria-hidden="true"
        ><Flower2 size={21} /></span
      >
      <span>Plants</span>
    </button>
  {/if}
  <button aria-current={here("settings")} onclick={onSettings}>
    <span class="bottom-nav-icon" aria-hidden="true"
      ><Settings size={21} /></span
    >
    <span>Settings</span>
  </button>
</nav>
