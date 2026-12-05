<script lang="ts">
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import Plus from "@lucide/svelte/icons/plus";
  import ScanLine from "@lucide/svelte/icons/scan-line";
  import Settings from "@lucide/svelte/icons/settings";
  import Sprout from "@lucide/svelte/icons/sprout";
  import type { Me } from "../lib/boot";

  // The phone's main navigation, within reach of a thumb.
  let {
    me,
    current,
    onHome,
    onNewBatch,
    onProduction,
    onPlants,
    onManage,
    onSettings,
  }: {
    me: Me;
    current:
      "home" | "start" | "production" | "plants" | "manage" | "settings" | null;
    onHome: () => void;
    onNewBatch: () => void;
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
  <button aria-current={here("start")} onclick={onNewBatch}>
    <span class="bottom-nav-icon" aria-hidden="true"><Plus size={21} /></span>
    <span>New batch</span>
  </button>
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
