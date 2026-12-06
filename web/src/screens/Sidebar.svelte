<script lang="ts">
  import PanelLeftClose from "@lucide/svelte/icons/panel-left-close";
  import PanelLeftOpen from "@lucide/svelte/icons/panel-left-open";
  import ScanLine from "@lucide/svelte/icons/scan-line";
  import Settings from "@lucide/svelte/icons/settings";
  import type { Me } from "../lib/boot";
  import { currentAppIconSrc } from "../lib/appIcon.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { visibleHubs, type Hub, type HubName } from "../lib/sections";
  import { tooltip } from "../lib/tooltip.svelte";
  import Avatar from "./Avatar.svelte";

  // Only shown on wide screens: phones get the bottom bar instead.
  let {
    me,
    current,
    collapsed,
    onHome,
    onHub,
    onToggleCollapsed,
    onSettings,
  }: {
    me: Me;
    /** The place the person is in, marked in the list. */
    current: HubName | "settings" | null;
    collapsed: boolean;
    onHome: () => void;
    /** Opens a place on its first page. */
    onHub: (hub: Hub) => void;
    onToggleCollapsed: () => void;
    onSettings: () => void;
  } = $props();

  const growingHubs = $derived(
    visibleHubs(me.isOwner).filter((hub) =>
      ["production", "seed-stock", "plants", "places"].includes(hub.hub),
    ),
  );
  const businessHubs = $derived(
    visibleHubs(me.isOwner).filter((hub) =>
      ["selling", "buying", "passports", "money"].includes(hub.hub),
    ),
  );

  const here = (item: typeof current) =>
    current === item ? ("page" as const) : undefined;

  const collapseLabel = $derived(
    collapsed ? "Expand sidebar" : "Collapse sidebar",
  );
</script>

<aside class="sidebar">
  <button
    class="brand"
    aria-label="Hortiplanner, go to Record work"
    use:tooltip={helpCopy.sidebar.brand}
    onclick={onHome}
  >
    <img
      class="brand-icon"
      src={currentAppIconSrc()}
      alt=""
      width="32"
      height="32"
    />
    <span class="nav-text">Hortiplanner</span>
  </button>

  <nav aria-label="Main">
    <p class="nav-heading nav-text">Daily work</p>
    <button
      aria-current={here("home")}
      aria-label="Record work"
      use:tooltip={helpCopy.sidebar.home}
      onclick={onHome}
    >
      <ScanLine size={19} aria-hidden="true" />
      <span class="nav-text">Record work</span>
    </button>

    {#if growingHubs.length > 0}
      <p class="nav-heading nav-text">Growing</p>
      <hr class="nav-rule" />
      {#each growingHubs as hub (hub.hub)}
        <button
          aria-current={here(hub.hub)}
          aria-label={hub.label}
          use:tooltip={helpCopy.sidebar[hub.hub]}
          onclick={() => onHub(hub)}
        >
          <hub.icon size={19} aria-hidden="true" />
          <span class="nav-text">{hub.label}</span>
        </button>
      {/each}
    {/if}

    {#if businessHubs.length > 0}
      <p class="nav-heading nav-text">Office</p>
      <hr class="nav-rule" />
      {#each businessHubs as hub (hub.hub)}
        <button
          aria-current={here(hub.hub)}
          aria-label={hub.label}
          use:tooltip={helpCopy.sidebar[hub.hub]}
          onclick={() => onHub(hub)}
        >
          <hub.icon size={19} aria-hidden="true" />
          <span class="nav-text">{hub.label}</span>
        </button>
      {/each}
    {/if}
  </nav>

  <div class="sidebar-foot">
    <button
      aria-current={here("settings")}
      aria-label="Settings"
      use:tooltip={helpCopy.sidebar.settings}
      onclick={onSettings}
    >
      <Settings size={19} aria-hidden="true" />
      <span class="nav-text">Settings</span>
    </button>
    <button
      aria-label={collapseLabel}
      use:tooltip={collapsed
        ? helpCopy.sidebar.expand
        : helpCopy.sidebar.collapse}
      onclick={onToggleCollapsed}
    >
      {#if collapsed}
        <PanelLeftOpen size={19} aria-hidden="true" />
      {:else}
        <PanelLeftClose size={19} aria-hidden="true" />
      {/if}
      <span class="nav-text">Collapse</span>
    </button>
    <div class="sidebar-user" aria-hidden="true">
      <Avatar id={me.id} name={me.name} pictureAt={me.pictureAt} size={26} />
      <span class="sidebar-user-name nav-text">{me.name}</span>
    </div>
  </div>
</aside>
