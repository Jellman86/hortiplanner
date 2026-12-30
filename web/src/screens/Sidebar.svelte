<script lang="ts">
  import PanelLeftClose from "@lucide/svelte/icons/panel-left-close";
  import PanelLeftOpen from "@lucide/svelte/icons/panel-left-open";
  import ScanLine from "@lucide/svelte/icons/scan-line";
  import Settings from "@lucide/svelte/icons/settings";
  import type { Me } from "../lib/boot";
  import AppLogo from "./AppLogo.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { i18n } from "../lib/i18n";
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

  const dailyHubs = $derived(
    visibleHubs(me.isOwner).filter((hub) => hub.hub === "jobs"),
  );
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
    collapsed ? i18n.m.nav.sidebar.expandAria : i18n.m.nav.sidebar.collapseAria,
  );

  /** Closed, the sidebar only shows pictures: the tip gives the name first, and sits beside the bar. */
  const tip = (name: string, text: string) =>
    collapsed ? { text, name, side: "right" as const } : text;
</script>

<aside class="sidebar">
  <button
    class="brand"
    aria-label={i18n.m.nav.brandAria}
    use:tooltip={tip(i18n.m.nav.brand, helpCopy.sidebar.brand)}
    onclick={onHome}
  >
    <AppLogo plain class="brand-icon" size={32} />
    <span class="nav-text">{i18n.m.nav.brand}</span>
  </button>

  <nav aria-label={i18n.m.nav.mainNavAria}>
    <p class="nav-heading nav-text">{i18n.m.nav.groups.dailyWork}</p>
    <button
      aria-current={here("home")}
      aria-label={i18n.m.nav.sidebar.recordWork}
      use:tooltip={tip(i18n.m.nav.sidebar.recordWork, helpCopy.sidebar.home)}
      onclick={onHome}
    >
      <ScanLine size={19} aria-hidden="true" />
      <span class="nav-text">{i18n.m.nav.sidebar.recordWork}</span>
    </button>
    {#each dailyHubs as hub (hub.hub)}
      <button
        aria-current={here(hub.hub)}
        aria-label={hub.label}
        use:tooltip={tip(hub.label, helpCopy.sidebar[hub.hub])}
        onclick={() => onHub(hub)}
      >
        <hub.icon size={19} aria-hidden="true" />
        <span class="nav-text">{hub.label}</span>
      </button>
    {/each}

    {#if growingHubs.length > 0}
      <p class="nav-heading nav-text">{i18n.m.nav.groups.growing}</p>
      <hr class="nav-rule" />
      {#each growingHubs as hub (hub.hub)}
        <button
          aria-current={here(hub.hub)}
          aria-label={hub.label}
          use:tooltip={tip(hub.label, helpCopy.sidebar[hub.hub])}
          onclick={() => onHub(hub)}
        >
          <hub.icon size={19} aria-hidden="true" />
          <span class="nav-text">{hub.label}</span>
        </button>
      {/each}
    {/if}

    {#if businessHubs.length > 0}
      <p class="nav-heading nav-text">{i18n.m.nav.groups.office}</p>
      <hr class="nav-rule" />
      {#each businessHubs as hub (hub.hub)}
        <button
          aria-current={here(hub.hub)}
          aria-label={hub.label}
          use:tooltip={tip(hub.label, helpCopy.sidebar[hub.hub])}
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
      aria-label={i18n.m.nav.sidebar.settings}
      use:tooltip={tip(i18n.m.nav.sidebar.settings, helpCopy.sidebar.settings)}
      onclick={onSettings}
    >
      <Settings size={19} aria-hidden="true" />
      <span class="nav-text">{i18n.m.nav.sidebar.settings}</span>
    </button>
    <button
      aria-label={collapseLabel}
      use:tooltip={tip(
        collapseLabel,
        collapsed ? helpCopy.sidebar.expand : helpCopy.sidebar.collapse,
      )}
      onclick={onToggleCollapsed}
    >
      {#if collapsed}
        <PanelLeftOpen size={19} aria-hidden="true" />
      {:else}
        <PanelLeftClose size={19} aria-hidden="true" />
      {/if}
      <span class="nav-text">{i18n.m.nav.sidebar.collapse}</span>
    </button>
    <div class="sidebar-user" aria-hidden="true">
      <Avatar id={me.id} name={me.name} pictureAt={me.pictureAt} size={26} />
      <span class="sidebar-user-name nav-text">{me.name}</span>
    </div>
  </div>
</aside>
