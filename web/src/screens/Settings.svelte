<script lang="ts">
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import LogOut from "@lucide/svelte/icons/log-out";
  import { onMount } from "svelte";
  import type { Me } from "../lib/boot";
  import { i18n } from "../lib/i18n";
  import { canOpen, settingsGroups, type SettingsPage } from "../lib/settings";
  import type { Theme } from "../lib/theme";
  import LazyScreen from "./LazyScreen.svelte";
  import PageHeader from "./PageHeader.svelte";

  const loadAssistantSettings = () =>
    import("./settings/AssistantSettings.svelte");
  const loadAbout = () => import("./settings/About.svelte");
  const loadAccount = () => import("./settings/Account.svelte");
  const loadApiAccess = () => import("./settings/ApiAccess.svelte");
  const loadDataAndBackups = () => import("./settings/DataAndBackups.svelte");
  const loadEmailSettings = () => import("./settings/EmailSettings.svelte");
  const loadFeatures = () => import("./settings/Features.svelte");
  const loadLabelRolls = () => import("./settings/LabelRolls.svelte");
  const loadLabels = () => import("./settings/Labels.svelte");
  const loadMapSettings = () => import("./settings/MapSettings.svelte");
  const loadNurseryDetails = () => import("./settings/NurseryDetails.svelte");
  const loadPrinterAdjust = () => import("./settings/PrinterAdjust.svelte");
  const loadPrinters = () => import("./settings/Printers.svelte");
  const loadPrivacy = () => import("./settings/Privacy.svelte");
  const loadSensors = () => import("./settings/Sensors.svelte");
  const loadSigningIn = () => import("./settings/SigningIn.svelte");
  const loadStaff = () => import("./settings/Staff.svelte");
  const loadStations = () => import("./settings/Stations.svelte");

  let {
    me,
    page,
    printerId = null,
    returnToInvoice = false,
    onReturnToInvoice,
    theme,
    onPage,
    onTheme,
    onPictureChanged = () => {},
    onBack,
    onSignOut,
    onSignOutEverywhere,
    onBecameStation,
  }: {
    me: Me;
    page: SettingsPage | null;
    /** Under Printers, the one to adjust and test. */
    printerId?: string | null;
    returnToInvoice?: boolean;
    onReturnToInvoice?: (savedDetails?: boolean) => void;
    theme: Theme;
    onPage: (page: SettingsPage | null, printerId?: string) => void;
    onTheme: (theme: Theme) => void;
    onPictureChanged?: (pictureAt: string | null) => void;
    onBack: () => void;
    onSignOut: () => void;
    onSignOutEverywhere?: () => Promise<string | null>;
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
  const signOutLabel = $derived(
    me.isTeam
      ? i18n.m.nav.settings.signInAsYourself
      : i18n.m.nav.settings.signOut,
  );
</script>

{#if shown === null}
  <main class="bottom-bar-root">
    <PageHeader
      title={i18n.m.nav.settings.heading}
      subtitle={i18n.t(i18n.m.nav.settings.signedInAs, { name: me.name })}
    />
    <div class="settings-menu">
      {#each groups as group (group.heading)}
        <section>
          <h2 class="settings-heading">{group.heading}</h2>
          <div class="card settings-rows">
            {#each group.items as item (item.page)}
              <button
                type="button"
                class="menu-item settings-row"
                onclick={() => onPage(item.page)}
              >
                <item.icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            {/each}
          </div>
        </section>
      {/each}
      <section class="settings-sign-out">
        <div class="card settings-rows">
          <button
            type="button"
            class="menu-item settings-row"
            onclick={onSignOut}
          >
            <LogOut size={20} aria-hidden="true" />
            <span>{signOutLabel}</span>
          </button>
        </div>
      </section>
    </div>
    <button class="back" onclick={onBack}>{i18n.m.common.back}</button>
  </main>
{:else}
  <div class="settings-layout" data-page={shown}>
    {#if wide}
      <nav class="settings-nav" aria-label={i18n.m.nav.settingsNavAria}>
        <p class="settings-title">{i18n.m.nav.settings.heading}</p>
        {#each groups as group (group.heading)}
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
        {/each}
      </nav>
    {/if}

    {#if shown === "account"}
      <LazyScreen load={loadAccount}>
        {#snippet children(Account)}
          <Account
            {me}
            {theme}
            {onTheme}
            {onPictureChanged}
            {onSignOutEverywhere}
            onBack={toList}
          />
        {/snippet}
      </LazyScreen>
    {:else if shown === "privacy"}
      <LazyScreen load={loadPrivacy}>
        {#snippet children(Privacy)}
          <Privacy onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "nursery"}
      <LazyScreen load={loadNurseryDetails}>
        {#snippet children(NurseryDetails)}
          <NurseryDetails
            onBack={toList}
            {returnToInvoice}
            {onReturnToInvoice}
          />
        {/snippet}
      </LazyScreen>
    {:else if shown === "email"}
      <LazyScreen load={loadEmailSettings}>
        {#snippet children(EmailSettings)}
          <EmailSettings onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "features"}
      <LazyScreen load={loadFeatures}>
        {#snippet children(Features)}
          <Features onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "assistant"}
      <LazyScreen load={loadAssistantSettings}>
        {#snippet children(AssistantSettings)}
          <AssistantSettings onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "apiAccess"}
      <LazyScreen load={loadApiAccess}>
        {#snippet children(ApiAccess)}
          <ApiAccess onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "map"}
      <LazyScreen load={loadMapSettings}>
        {#snippet children(MapSettings)}
          <MapSettings onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "printers" && printerId}
      {#key printerId}
        <LazyScreen load={loadPrinterAdjust}>
          {#snippet children(PrinterAdjust)}
            <PrinterAdjust
              {printerId}
              onPrinters={() => onPage("printers")}
              onLabelRolls={() => onPage("labelRolls")}
            />
          {/snippet}
        </LazyScreen>
      {/key}
    {:else if shown === "printers"}
      <LazyScreen load={loadPrinters}>
        {#snippet children(Printers)}
          <Printers
            onBack={toList}
            onLabels={() => onPage("labels")}
            onLabelRolls={() => onPage("labelRolls")}
            onAdjust={(id) => onPage("printers", id)}
          />
        {/snippet}
      </LazyScreen>
    {:else if shown === "labelRolls"}
      <LazyScreen load={loadLabelRolls}>
        {#snippet children(LabelRolls)}
          <LabelRolls onBack={toList} onPrinters={() => onPage("printers")} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "labels"}
      <LazyScreen load={loadLabels}>
        {#snippet children(Labels)}
          <Labels
            onBack={toList}
            onNurseryDetails={() => onPage("nursery")}
            onPrinters={() => onPage("printers")}
          />
        {/snippet}
      </LazyScreen>
    {:else if shown === "staff"}
      <LazyScreen load={loadStaff}>
        {#snippet children(Staff)}
          <Staff onBack={toList} onSigningIn={() => onPage("signingIn")} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "signingIn"}
      <LazyScreen load={loadSigningIn}>
        {#snippet children(SigningIn)}
          <SigningIn onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "stations"}
      <LazyScreen load={loadStations}>
        {#snippet children(Stations)}
          <Stations onBack={toList} {onBecameStation} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "data"}
      <LazyScreen load={loadDataAndBackups}>
        {#snippet children(DataAndBackups)}
          <DataAndBackups onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "sensors"}
      <LazyScreen load={loadSensors}>
        {#snippet children(Sensors)}
          <Sensors onBack={toList} />
        {/snippet}
      </LazyScreen>
    {:else if shown === "about"}
      <LazyScreen load={loadAbout}>
        {#snippet children(About)}
          <About onBack={toList} />
        {/snippet}
      </LazyScreen>
    {/if}
  </div>
{/if}

<style>
  /* On a phone the settings are a menu: a card for each group, with a row for each page. */
  .settings-menu > section + section {
    margin-top: 1.25rem;
  }

  .settings-menu .settings-heading {
    margin: 0 0 0.5rem;
  }

  .settings-rows {
    gap: 0;
    padding: 0;
    overflow: hidden;
  }

  .settings-row {
    min-height: 3rem;
    padding: 0.6rem var(--card-pad);
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
    color: var(--text);
    font-weight: 500;
    text-align: left;
  }

  .settings-row + .settings-row {
    border-top: 1px solid var(--line);
  }

  .settings-row > span {
    flex: 1;
    min-width: 0;
  }

  .settings-row > :global(svg) {
    flex: none;
    color: var(--muted);
  }

  /* The card trims its corners, so the ring sits just inside the row. */
  .settings-row:focus-visible {
    outline-offset: -3px;
  }

  @media (hover: hover) {
    .settings-row:hover:not(:disabled) {
      border-color: var(--line);
      background: var(--surface-subtle);
    }
  }

  /* On a tablet the groups fill two columns, one after the other. */
  @media (min-width: 640px) {
    .settings-menu:has(> :nth-child(3)) {
      columns: 2;
      column-gap: 1.25rem;
    }

    .settings-menu:has(> :nth-child(3)) > section {
      margin: 0 0 1.25rem;
      break-inside: avoid;
    }
  }
</style>
