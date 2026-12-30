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
  import { i18n } from "../lib/i18n";
  import type { LifecycleRef, LifecycleStageFilter } from "../lib/lifecycles";
  import type { BatchPrefill } from "../lib/work";
  import type { AskAbout } from "../lib/assistant.svelte";
  import LazyScreen from "./LazyScreen.svelte";

  const loadClimate = () => import("./manage/Climate.svelte");
  const loadConsignments = () => import("./manage/Consignments.svelte");
  const loadCustomers = () => import("./manage/Customers.svelte");
  const loadFigures = () => import("./manage/Figures.svelte");
  const loadInvoices = () => import("./manage/Invoices.svelte");
  const loadLifecycles = () => import("./manage/Lifecycles.svelte");
  const loadLocations = () => import("./manage/Locations.svelte");
  const loadPotSizes = () => import("./manage/PotSizes.svelte");
  const loadConsumables = () => import("./manage/Consumables.svelte");
  const loadMoney = () => import("./manage/Money.svelte");
  const loadPlants = () => import("./manage/Plants.svelte");
  const loadCostsToFillIn = () => import("./manage/CostsToFillIn.svelte");
  const loadPurchases = () => import("./manage/Purchases.svelte");
  const loadSeedStock = () => import("./manage/SeedStock.svelte");
  const loadSuppliers = () => import("./manage/Suppliers.svelte");
  const loadTrace = () => import("./manage/Trace.svelte");
  const loadWhereWeStand = () => import("./manage/WhereWeStand.svelte");
  const loadRegister = () => import("./manage/Register.svelte");
  const loadTreatments = () => import("./manage/Treatments.svelte");
  const loadJobs = () => import("./manage/Jobs.svelte");
  const loadMotherPlants = () => import("./manage/MotherPlants.svelte");

  let {
    section,
    startNew = false,
    initialUnpaidOnly = false,
    isOwner = true,
    userId = null,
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
    onStartHealthCheck,
    onNewCustomer,
    onOpenNurseryDetails,
    nurseryDetailsSaved = false,
    onClearNurseryDetailsSaved,
    onOpenEmailSettings,
    onOpenSensors,
    onOpenResolve,
    onAsk,
  }: {
    section: ManageSection | null;
    startNew?: boolean;
    initialUnpaidOnly?: boolean;
    isOwner?: boolean;
    userId?: string | null;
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
    onStartBatch: (prefill?: BatchPrefill) => void;
    onOpenTray: (
      label: string,
      lifecycleRef?: LifecycleRef | null,
      lifecycleStage?: LifecycleStageFilter | null,
      lifecycleLabel?: string | null,
      placeId?: string | null,
    ) => void;
    onCheckHealth: (id: string) => void;
    onStartHealthCheck?: () => void;
    onMoveTraysHere: (id: string) => void;
    /** Opens Production showing the crops growing in a place. */
    onSeeSeed: (placeId: string, seedStockId?: string) => void;
    onSeeInProduction: (placeId: string, placeName?: string) => void;
    /** Opens Customers, ready to add one, from an invoice with nobody to send it to. */
    onNewCustomer?: () => void;
    /** Opens Settings -> Nursery details, optionally returning straight back to a section after saving. */
    onOpenNurseryDetails?: (returnToSection?: ManageSection) => void;
    nurseryDetailsSaved?: boolean;
    onClearNurseryDetailsSaved?: () => void;
    /** Opens Settings -> Email & alerts, when outgoing mail is not yet configured. */
    onOpenEmailSettings?: () => void;
    /** Opens Settings -> Sensors for the owner from Climate. */
    onOpenSensors?: () => void;
    /** Opens Needs a look -> Missing details, optionally filtered to a category. */
    onOpenResolve?: (category?: string) => void;
    /** Asks Ask Hortiplanner about something, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
  } = $props();

  const nav = getHubNav();
  let linkedPurchaseId = $state<string | null>(null);
  let linkedSupplierId = $state<string | null>(null);
  let linkedSeedStockId = $state<string | null>(null);
  let linkedLifecycle = $state<LifecycleRef | null>(null);
  let linkedPlantId = $state<string | null>(null);
  let linkedUnpaidOnly = $state(false);

  function openUnpaidPurchases() {
    linkedUnpaidOnly = true;
    onSection("purchases");
  }

  function openUnpaidInvoices() {
    linkedUnpaidOnly = true;
    onSection("invoices");
  }
  let linkedConsignmentId = $state<string | null>(null);
  let consignmentInvoiceNumber = $state<number | null>(null);

  function openMakePassport(invoiceNum: number) {
    consignmentInvoiceNumber = invoiceNum;
    onSection("consignments");
  }

  function openConsignment(id?: string) {
    linkedConsignmentId = id ?? null;
    onSection("consignments");
  }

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
    if (section !== "purchases" && section !== "invoices")
      linkedUnpaidOnly = false;
    if (section !== "consignments") {
      consignmentInvoiceNumber = null;
      linkedConsignmentId = null;
    }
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
  <LazyScreen load={loadLifecycles}>
    {#snippet children(Lifecycles)}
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
    {/snippet}
  </LazyScreen>
{:else if open === "seed-stock"}
  <LazyScreen load={loadSeedStock}>
    {#snippet children(SeedStock)}
      <SeedStock
        {isOwner}
        startNew={startNew && open === section}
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
    {/snippet}
  </LazyScreen>
{:else if open === "potSizes" && isOwner}
  <LazyScreen load={loadPotSizes}>
    {#snippet children(PotSizes)}
      <PotSizes startNew={startNew && open === section} onBack={back} />
    {/snippet}
  </LazyScreen>
{:else if open === "consumables" && isOwner}
  <LazyScreen load={loadConsumables}>
    {#snippet children(Consumables)}
      <Consumables
        onBack={back}
        onOpenPurchase={openPurchase}
        onPurchases={() => onSection("purchases")}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "figures"}
  <LazyScreen load={loadFigures}>
    {#snippet children(Figures)}
      <Figures
        onBack={back}
        onCosts={() => onSection("costs")}
        onStartBatch={() => onStartBatch()}
        {onAsk}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "costs"}
  <LazyScreen load={loadCostsToFillIn}>
    {#snippet children(CostsToFillIn)}
      <CostsToFillIn onBack={() => onSection("figures")} />
    {/snippet}
  </LazyScreen>
{:else if open === "money"}
  <LazyScreen load={loadMoney}>
    {#snippet children(Money)}
      <Money
        startNew={startNew && open === section}
        onBack={back}
        {onAsk}
        onOpenUnpaidPurchases={isManageSectionOn("purchases")
          ? openUnpaidPurchases
          : undefined}
        onOpenUnpaidInvoices={isManageSectionOn("invoices")
          ? openUnpaidInvoices
          : undefined}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "purchases"}
  <LazyScreen load={loadPurchases}>
    {#snippet children(Purchases)}
      <Purchases
        {userId}
        startNew={startNew && open === section}
        initialUnpaidOnly={linkedUnpaidOnly || initialUnpaidOnly}
        purchaseId={linkedPurchaseId ?? purchaseId}
        onBack={back}
        {onStartBatch}
        onOpenSupplier={openSupplier}
        onOpenSeedStock={openSeedStock}
        onOpenLifecycle={openLifecycle}
        {onAsk}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "plants"}
  <LazyScreen load={loadPlants}>
    {#snippet children(Plants)}
      <Plants
        canManage={isOwner}
        startNew={startNew && open === section}
        onBack={back}
        plantId={linkedPlantId ?? plantId}
        {onAsk}
        onOpenTray={(label) => onOpenTray(label)}
        {onStartBatch}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "suppliers"}
  <LazyScreen load={loadSuppliers}>
    {#snippet children(Suppliers)}
      <Suppliers
        startNew={startNew && open === section}
        supplierId={linkedSupplierId ?? supplierId}
        onBack={back}
        onOpenPurchase={openPurchase}
        {onAsk}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "places"}
  <LazyScreen load={loadLocations}>
    {#snippet children(Locations)}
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
    {/snippet}
  </LazyScreen>
{:else if open === "mothers"}
  <LazyScreen load={loadMotherPlants}>
    {#snippet children(MotherPlants)}
      <MotherPlants onBack={back} {onTrace} />
    {/snippet}
  </LazyScreen>
{:else if open === "climate"}
  <LazyScreen load={loadClimate}>
    {#snippet children(Climate)}
      <Climate
        onBack={back}
        {onAsk}
        onOpenSensors={isOwner ? onOpenSensors : undefined}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "jobs"}
  <LazyScreen load={loadJobs}>
    {#snippet children(Jobs)}
      <Jobs startNew={startNew && open === section} onBack={back} />
    {/snippet}
  </LazyScreen>
{:else if open === "trace"}
  <LazyScreen load={loadTrace}>
    {#snippet children(Trace)}
      <Trace {batchId} onChoose={onTrace} onBack={back} {onOpenTray} {onAsk} />
    {/snippet}
  </LazyScreen>
{:else if open === "where-we-stand"}
  <LazyScreen load={loadWhereWeStand}>
    {#snippet children(WhereWeStand)}
      <WhereWeStand
        onBack={back}
        onOpenTray={(label) => onOpenTray(label)}
        onOpenConsignments={openConsignment}
        onOpenRegister={() => onSection("register")}
        onOpenTreatments={() => onSection("treatments")}
        onOpenTrace={isManageSectionOn("trace")
          ? () => onSection("trace")
          : undefined}
        onOpenNurseryDetails={onOpenNurseryDetails
          ? () => onOpenNurseryDetails()
          : undefined}
        {onOpenEmailSettings}
        {onOpenResolve}
        {onStartHealthCheck}
        onOpenSection={(target, id) => {
          if (target === "seed-stock" && id) {
            openSeedStock(id);
          } else if (isManageSectionOn(target)) {
            onSection(target);
          }
        }}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "register"}
  <LazyScreen load={loadRegister}>
    {#snippet children(Register)}
      <Register
        onBack={back}
        onTrace={(id) => onTrace(id)}
        onOpenTrace={isManageSectionOn("trace")
          ? () => onSection("trace")
          : undefined}
        onOpenTreatments={() => onSection("treatments")}
        onOpenNurseryDetails={onOpenNurseryDetails
          ? () => onOpenNurseryDetails()
          : undefined}
        onOpenConsignments={() => onSection("consignments")}
        {onStartHealthCheck}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "treatments"}
  <LazyScreen load={loadTreatments}>
    {#snippet children(Treatments)}
      <Treatments
        onBack={isManageSectionOn("register")
          ? () => onSection("register")
          : back}
        onOpenTray={(label) => onOpenTray(label)}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "invoices"}
  <LazyScreen load={loadInvoices}>
    {#snippet children(Invoices)}
      <Invoices
        startNew={startNew && open === section}
        initialUnpaidOnly={linkedUnpaidOnly}
        onBack={back}
        {onNewCustomer}
        onOpenNurseryDetails={onOpenNurseryDetails
          ? () => onOpenNurseryDetails("invoices")
          : undefined}
        {nurseryDetailsSaved}
        {onClearNurseryDetailsSaved}
        onOpenPlant={openPlant}
        onMakePassport={isManageSectionOn("consignments")
          ? openMakePassport
          : undefined}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "consignments"}
  <LazyScreen load={loadConsignments}>
    {#snippet children(Consignments)}
      <Consignments
        startNew={startNew && open === section}
        prefillInvoiceNumber={consignmentInvoiceNumber}
        onPrefillUsed={() => (consignmentInvoiceNumber = null)}
        initialConsignmentId={linkedConsignmentId}
        onConsignmentOpened={() => (linkedConsignmentId = null)}
        onOpenNurseryDetails={onOpenNurseryDetails
          ? () => onOpenNurseryDetails()
          : undefined}
        onBack={back}
      />
    {/snippet}
  </LazyScreen>
{:else if open === "customers"}
  <LazyScreen load={loadCustomers}>
    {#snippet children(Customers)}
      <Customers startNew={startNew && open === section} onBack={back} />
    {/snippet}
  </LazyScreen>
{:else}
  <main class="bottom-bar-root">
    <h1>{i18n.m.nav.more.heading}</h1>
    <p class="muted page-intro">
      {i18n.m.nav.more.intro}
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
    <button class="back" onclick={onBack}>{i18n.m.common.back}</button>
  </main>
{/if}
