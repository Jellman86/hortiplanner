<script lang="ts">
  import AssistantSettings from "./settings/AssistantSettings.svelte";
  import LogOut from "@lucide/svelte/icons/log-out";
  import { onMount } from "svelte";
  import type { Me } from "../lib/boot";
  import { canOpen, settingsGroups, type SettingsPage } from "../lib/settings";
  import type { Theme } from "../lib/theme";
  import About from "./settings/About.svelte";
  import Account from "./settings/Account.svelte";
  import ApiAccess from "./settings/ApiAccess.svelte";
  import DataAndBackups from "./settings/DataAndBackups.svelte";
  import EmailSettings from "./settings/EmailSettings.svelte";
  import Features from "./settings/Features.svelte";
  import LabelRolls from "./settings/LabelRolls.svelte";
  import Labels from "./settings/Labels.svelte";
  import MapSettings from "./settings/MapSettings.svelte";
  import NurseryDetails from "./settings/NurseryDetails.svelte";
  import PrinterAdjust from "./settings/PrinterAdjust.svelte";
  import Printers from "./settings/Printers.svelte";
  import Sensors from "./settings/Sensors.svelte";
  import SigningIn from "./settings/SigningIn.svelte";
  import Staff from "./settings/Staff.svelte";
  import Stations from "./settings/Stations.svelte";

  let {
    me,
    page,
    printerId = null,
    theme,
    onPage,
    onTheme,
    onPictureChanged = () => {},
    onBack,
    onSignOut,
    onBecameStation,
  }: {
    me: Me;
    page: SettingsPage | null;
    /** Under Printers, the one to adjust and test. */
    printerId?: string | null;
    theme: Theme;
    onPage: (page: SettingsPage | null, printerId?: string) => void;
    onTheme: (theme: Theme) => void;
    onPictureChanged?: (pictureAt: string | null) => void;
    onBack: () => void;
    onSignOut: () => void;
    onBecameStation: () => void;
  } = $props();

  // A wide screen keeps the list of settings beside the page; a phone shows one or the other.
  const wideQuery = "(min-width: 900px)";
  let wide = $state(matchMedia(wideQuery).matches);

  onMount(() => {
    const query = matchMedia(wideQuery);
    const changed = () => (wide = query.matches);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  });

  const groups = $derived(settingsGroups(me.isOwner));
  const allowed = $derived(page && canOpen(page, me.isOwner) ? page : null);
  const shown = $derived(allowed ?? (wide ? "account" : null));
  const toList = () => onPage(null);
  const signOutLabel = $derived(me.isTeam ? "Sign in as yourself" : "Sign out");
</script>

{#snippet list(asMenu: boolean)}
  {#each groups as group (group.heading)}
    {#if asMenu}
      <!-- On a phone, a menu: each group's buttons under its heading, two to a row on a tablet. -->
      <h2 class="settings-heading">{group.heading}</h2>
      <div class="menu-grid">
        {#each group.items as item (item.page)}
          <button class="secondary menu-item" onclick={() => onPage(item.page)}>
            <item.icon size={20} />
            {item.label}
          </button>
        {/each}
      </div>
    {:else}
      <p class="settings-nav-heading">{group.heading}</p>
      {#each group.items as item (item.page)}
        <button
          aria-current={shown === item.page ? "page" : undefined}
          onclick={() => onPage(item.page)}
        >
          <item.icon size={20} />
          {item.label}
        </button>
      {/each}
    {/if}
  {/each}
{/snippet}

{#if shown === null}
  <main>
    <h1>Settings</h1>
    <p class="muted">Signed in as {me.name}.</p>
    <div class="stack">
      {@render list(true)}
      <div class="menu-grid">
        <button
          class="secondary menu-item settings-sign-out"
          onclick={onSignOut}
        >
          <LogOut size={20} />
          {signOutLabel}
        </button>
      </div>
    </div>
    <button class="back" onclick={onBack}>Back</button>
  </main>
{:else}
  <div class="settings-layout">
    {#if wide}
      <nav class="settings-nav" aria-label="Settings">
        <p class="settings-title">Settings</p>
        {@render list(false)}
      </nav>
    {/if}

    {#if shown === "account"}
      <Account {me} {theme} {onTheme} {onPictureChanged} onBack={toList} />
    {:else if shown === "nursery"}
      <NurseryDetails onBack={toList} />
    {:else if shown === "email"}
      <EmailSettings onBack={toList} />
    {:else if shown === "features"}
      <Features onBack={toList} />
    {:else if shown === "assistant"}
      <AssistantSettings onBack={toList} />
    {:else if shown === "apiAccess"}
      <ApiAccess onBack={toList} />
    {:else if shown === "map"}
      <MapSettings onBack={toList} />
    {:else if shown === "printers" && printerId}
      {#key printerId}
        <PrinterAdjust
          {printerId}
          onPrinters={() => onPage("printers")}
          onLabelRolls={() => onPage("labelRolls")}
        />
      {/key}
    {:else if shown === "printers"}
      <Printers
        onBack={toList}
        onLabels={() => onPage("labels")}
        onLabelRolls={() => onPage("labelRolls")}
        onAdjust={(id) => onPage("printers", id)}
      />
    {:else if shown === "labelRolls"}
      <LabelRolls onBack={toList} onPrinters={() => onPage("printers")} />
    {:else if shown === "labels"}
      <Labels
        onBack={toList}
        onNurseryDetails={() => onPage("nursery")}
        onPrinters={() => onPage("printers")}
      />
    {:else if shown === "staff"}
      <Staff onBack={toList} onSigningIn={() => onPage("signingIn")} />
    {:else if shown === "signingIn"}
      <SigningIn onBack={toList} />
    {:else if shown === "stations"}
      <Stations onBack={toList} {onBecameStation} />
    {:else if shown === "data"}
      <DataAndBackups onBack={toList} />
    {:else if shown === "sensors"}
      <Sensors onBack={toList} />
    {:else if shown === "about"}
      <About onBack={toList} />
    {/if}
  </div>
{/if}
