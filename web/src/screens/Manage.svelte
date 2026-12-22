<script lang="ts">
  import {
    firstPage,
    hubOf,
    isManageSectionOn,
    listedPages,
    visibleHubs,
    type ManageSection,
  } from "../lib/sections";
  import { getHubNav } from "../lib/hubNav";
  import type { LifecycleRef, LifecycleStageFilter } from "../lib/lifecycles";
  import type { BatchPrefill } from "../lib/work";
  import type { AskAbout } from "../lib/assistant.svelte";
  import Climate from "./manage/Climate.svelte";
  import Consignments from "./manage/Consignments.svelte";
  import Customers from "./manage/Customers.svelte";
  import Figures from "./manage/Figures.svelte";
  import Invoices from "./manage/Invoices.svelte";
  import Lifecycles from "./manage/Lifecycles.svelte";
  import Locations from "./manage/Locations.svelte";
  import PotSizes from "./manage/PotSizes.svelte";
  import Consumables from "./manage/Consumables.svelte";
  import Money from "./manage/Money.svelte";
  import Plants from "./manage/Plants.svelte";
  import CostsToFillIn from "./manage/CostsToFillIn.svelte";
  import Purchases from "./manage/Purchases.svelte";
  import SeedStock from "./manage/SeedStock.svelte";
  import Suppliers from "./manage/Suppliers.svelte";
  import Trace from "./manage/Trace.svelte";
  import Register from "./manage/Register.svelte";
  import Jobs from "./manage/Jobs.svelte";
  import MotherPlants from "./manage/MotherPlants.svelte";

  let {
    section,
    startNew = false,
    isOwner = true,
    batchId = null,
    plantId = null,
    seedStockId = null,
    purchaseId = null,
    supplierId = null,
    placeId = null,
    lifecycleRef = null,
    lifecycleStage = null,
    lifecyclePlaceId = null,
    backToPlaceId = null,
    onBackToPlace,
    onOpenTraysIn,
    onSection,
    onTrace,
    onBack,
    onStartBatch,
    onOpenTray,
    onMoveTraysHere,
    onSeeInProduction,
    onSeeSeed,
    onCheckHealth,
    onNewCustomer,
    onOpenNurseryDetails,
    onOpenEmailSettings,
    onAsk,
  }: {
    section: ManageSection | null;
    startNew?: boolean;
    isOwner?: boolean;
    batchId?: string | null;
    /** A plant to open on Plants, such as one chosen in Search. */
    plantId?: string | null;
    seedStockId?: string | null;
    purchaseId?: string | null;
    supplierId?: string | null;
    /** A place to open on Places, such as the one Production was opened from. */
    placeId?: string | null;
    lifecycleRef?: LifecycleRef | null;
    lifecycleStage?: LifecycleStageFilter | null;
    /** A place to filter Production to, such as the one whose page opened it. */
    lifecyclePlaceId?: string | null;
    /** The place whose page opened Production. */
    backToPlaceId?: string | null;
    /** Returns to the place whose page opened Production. */
    onBackToPlace?: () => void;
    /** Opens Trays & bulk work showing what's in a place. */
    onOpenTraysIn?: (placeId: string) => void;
    onSection: (section: ManageSection | null) => void;
    onTrace: (batchId: string | null) => void;
    onBack: () => void;
    onStartBatch: (prefill: BatchPrefill) => void;
    onOpenTray: (
      label: string,
      lifecycleRef?: LifecycleRef | null,
      lifecycleStage?: LifecycleStageFilter | null,
      lifecycleLabel?: string | null,
      placeId?: string | null,
    ) => void;
    onCheckHealth: (id: string) => void;
    onMoveTraysHere: (id: string) => void;
    /** Opens Production showing the crops growing in a place. */
    onSeeSeed: (placeId: string, seedStockId?: string) => void;
    onSeeInProduction: (placeId: string) => void;
    /** Opens Customers, ready to add one, from an invoice with nobody to send it to. */
    onNewCustomer?: () => void;
    /** Opens Settings -> Nursery details, for updating APHA registration details from the register. */
    onOpenNurseryDetails?: () => void;
    /** Opens Settings -> Email & alerts, when outgoing mail is not yet configured. */
    onOpenEmailSettings?: () => void;
    /** Asks Ask Hortiplanner about something, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
  } = $props();

  const nav = getHubNav();
  let linkedPurchaseId = $state<string | null>(null);
  let linkedSupplierId = $state<string | null>(null);
  let linkedSeedStockId = $state<string | null>(null);
  let linkedLifecycle = $state<LifecycleRef | null>(null);
  let linkedPlantId = $state<string | null>(null);

  function openPurchase(id: string) {
    linkedPurchaseId = id;
    onSection("purchases");
  }

  function openSupplier(id: string) {
    linkedSupplierId = id;
    onSection("suppliers");
  }

  function openSeedStock(id: string) {
    linkedSeedStockId = id;
    onSection("seed-stock");
  }

  function openLifecycle(ref: LifecycleRef) {
    linkedLifecycle = ref;
    onSection("lifecycles");
  }

  function openPlant(id: string) {
    linkedPlantId = id;
    onSection("plants");
  }

  $effect(() => {
    if (section !== "purchases") linkedPurchaseId = null;
    if (section !== "suppliers") linkedSupplierId = null;
    if (section !== "seed-stock") linkedSeedStockId = null;
    if (section !== "lifecycles") linkedLifecycle = null;
    if (section !== "plants") linkedPlantId = null;
  });

  /**
   * Back from a page goes where it was reached from: Trace a batch to Production, Jobs to Record work, and the rest to
   * More, which lists them.
   */
  function back() {
    const hub = section ? hubOf(section) : null;

    if (hub?.hub === "home") {
      onBack();
    } else if (hub?.inPhoneBar && nav) {
      const target = firstPage(hub, isOwner);
      if (target === section) {
        onBack();
      } else {
        nav.open(target);
      }
    } else {
      onSection(null);
    }
  }
  // A section whose part of Hortiplanner is turned off isn't opened, even from a remembered screen.
  const open = $derived(section && isManageSectionOn(section) ? section : null);
  // More lists the places that aren't in the phone's bar along the bottom, each with its pages.
  const groups = $derived(
    visibleHubs(isOwner)
      .filter((hub) => !hub.inPhoneBar)
      .map((hub) => ({ hub, pages: listedPages(hub, isOwner) })),
  );
</script>

{#if open === "lifecycles"}
  <Lifecycles
    {isOwner}
    initialLifecycle={linkedLifecycle ?? lifecycleRef}
    initialStage={lifecycleStage}
    initialPlaceId={lifecyclePlaceId}
    {backToPlaceId}
    {onBackToPlace}
    onBack={back}
    {onStartBatch}
    {onOpenTray}
    onOpenTrays={(placeId) =>
      placeId && onOpenTraysIn
        ? onOpenTraysIn(placeId)
        : nav?.open("production")}
    onOpenPurchase={isOwner && isManageSectionOn("purchases")
      ? openPurchase
      : undefined}
    onOpenPurchases={isOwner && isManageSectionOn("purchases")
      ? () => onSection("purchases")
      : undefined}
    onOpenTrace={isOwner ? () => onSection("trace") : undefined}
    onTrace={isOwner ? (id) => onTrace(id) : undefined}
    {onAsk}
  />
{:else if open === "seed-stock"}
  <SeedStock
    {isOwner}
    initialPlaceId={placeId}
    seedStockId={linkedSeedStockId ?? seedStockId}
    onBack={back}
    {onStartBatch}
    onTrace={isOwner ? (id) => onTrace(id) : undefined}
    onOpenPurchase={isOwner && isManageSectionOn("purchases")
      ? openPurchase
      : undefined}
    onOpenLifecycle={openLifecycle}
    onOpenPlant={openPlant}
    {onAsk}
  />
{:else if open === "potSizes" && isOwner}
  <PotSizes onBack={back} />
{:else if open === "consumables" && isOwner}
  <Consumables
    onBack={back}
    onOpenPurchase={openPurchase}
    onPurchases={() => onSection("purchases")}
  />
{:else if open === "figures"}
  <Figures onBack={back} onCosts={() => onSection("costs")} {onAsk} />
{:else if open === "costs"}
  <CostsToFillIn onBack={() => onSection("figures")} />
{:else if open === "money"}
  <Money onBack={back} {onAsk} />
{:else if open === "purchases"}
  <Purchases
    startNew={startNew && open === section}
    purchaseId={linkedPurchaseId ?? purchaseId}
    onBack={back}
    {onStartBatch}
    onOpenSupplier={openSupplier}
    onOpenSeedStock={openSeedStock}
    onOpenLifecycle={openLifecycle}
    {onAsk}
  />
{:else if open === "plants"}
  <Plants
    canManage={isOwner}
    startNew={startNew && open === section}
    onBack={back}
    plantId={linkedPlantId ?? plantId}
    {onAsk}
  />
{:else if open === "suppliers"}
  <Suppliers
    startNew={startNew && open === section}
    supplierId={linkedSupplierId ?? supplierId}
    onBack={back}
    onOpenPurchase={openPurchase}
    {onAsk}
  />
{:else if open === "places"}
  <Locations
    canManage={isOwner}
    startNew={startNew && open === section}
    {placeId}
    onBack={back}
    {onOpenTray}
    onOpenPlant={openPlant}
    {onSeeInProduction}
    {onSeeSeed}
    {onMoveTraysHere}
    {onCheckHealth}
    {onAsk}
  />
{:else if open === "mothers"}
  <MotherPlants onBack={back} {onTrace} />
{:else if open === "climate"}
  <Climate onBack={back} {onAsk} />
{:else if open === "jobs"}
  <Jobs startNew={startNew && open === section} onBack={back} />
{:else if open === "trace"}
  <Trace {batchId} onChoose={onTrace} onBack={back} {onOpenTray} {onAsk} />
{:else if open === "register"}
  <Register
    onBack={back}
    onTrace={(id) => onTrace(id)}
    onOpenTrace={isManageSectionOn("trace")
      ? () => onSection("trace")
      : undefined}
    {onOpenNurseryDetails}
    onOpenConsignments={() => onSection("consignments")}
    onNavigate={(where) => {
      if (
        (where === "plants" ||
          where === "seed-stock" ||
          where === "lifecycles" ||
          where === "purchases") &&
        isManageSectionOn(where)
      ) {
        onSection(where);
      }
    }}
    {onOpenEmailSettings}
  />
{:else if open === "invoices"}
  <Invoices
    startNew={startNew && open === section}
    onBack={back}
    {onNewCustomer}
    {onOpenNurseryDetails}
  />
{:else if open === "consignments"}
  <Consignments startNew={startNew && open === section} onBack={back} />
{:else if open === "customers"}
  <Customers startNew={startNew && open === section} onBack={back} />
{:else}
  <main>
    <h1>More</h1>
    <p class="muted page-intro">
      These are the parts of Hortiplanner that don't fit in the bar below.
    </p>
    {#each groups as { hub, pages } (hub.hub)}
      <section class="stack menu-group">
        <h2 class="settings-heading">{hub.label}</h2>
        <div class="menu-grid">
          {#each pages as item (item.page)}
            <button
              class="secondary menu-item"
              onclick={() => onSection(item.page as ManageSection)}
            >
              <item.icon size={20} aria-hidden="true" />
              {item.label}
            </button>
          {/each}
        </div>
      </section>
    {/each}
    <p class="muted">
      Trace a batch is at the top of Production, and the jobs are on Record
      work. The nursery's details, labels, staff and signing in are under
      Settings.
    </p>
    <button class="back" onclick={onBack}>Back</button>
  </main>
{/if}
