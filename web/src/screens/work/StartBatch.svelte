<script lang="ts">
  import { seedThumb } from "../../lib/seedDisplay";
  import { isOn } from "../../lib/features.svelte";
  import { homeCountry, rememberHomeCountry } from "../../lib/homeCountry";
  import Camera from "@lucide/svelte/icons/camera";
  import Check from "@lucide/svelte/icons/check";
  import FileText from "@lucide/svelte/icons/file-text";
  import FileUp from "@lucide/svelte/icons/file-up";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Scissors from "@lucide/svelte/icons/scissors";
  import Sprout from "@lucide/svelte/icons/sprout";
  import {
    batchPurposeLabel,
    batchPurposeOptions,
  } from "../../lib/batchPurpose";
  import { onDestroy, onMount, tick } from "svelte";
  import { dayLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
  import { formatList, formatNumber, i18n } from "../../lib/i18n";
  import {
    cleanInvoiceDescriptionForPlantSearch,
    extractStartableInvoiceLines,
    filterActiveSeedStock,
    filterInvoiceLines,
    type BatchOrigin,
    type StartableInvoiceLine,
  } from "../../lib/lifecycleBench";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    isActiveSeedStock,
    sowingUsedAmount,
    type SeedStockItem,
  } from "../../lib/seedStock";
  import { tooltip } from "../../lib/tooltip.svelte";
  import { focusHeading, onStepChange } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import { api, sessionEnded } from "../../api/client";
  import { plantThumbUrl, shrinkPhoto } from "../../lib/photo";
  import {
    addPendingPhoto,
    updatePendingPhoto,
  } from "../../lib/pendingPhotos.svelte";
  import {
    alreadySavedBatchMessage,
    clearPendingEventId,
    confirmFromRecent,
    findRecentBatchByEvent,
    finishPendingRequest,
    preparePendingRequest,
    stableBatchKey,
  } from "../../lib/pendingIdentity";
  import { activeOwner } from "../../lib/queue";
  import { reveal } from "../../lib/reveal";
  import { useScreenWork } from "../../lib/screenWork";
  import {
    lookupTimeoutMs,
    photoTimeoutMs,
    withTimeout,
  } from "../../lib/timeout";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import {
    formatSpeciesBotanical,
    money,
    outcomeProblem,
    plantName,
    submit,
    work,
    workPlaces,
    type BatchPrefill,
    type PickedPlant,
    type WorkRequest,
  } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";
  import AddPlaces from "../manage/AddPlaces.svelte";
  import FormFooter from "../FormFooter.svelte";
  import InlineAddPotSize from "./InlineAddPotSize.svelte";
  import LoadError from "../LoadError.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PlantSearch from "./PlantSearch.svelte";
  import PlantThumb from "./PlantThumb.svelte";
  import ReadLabel from "./ReadLabel.svelte";
  import Stepper from "./Stepper.svelte";
  import TrayLayoutPicker from "./TrayLayoutPicker.svelte";
  import {
    layoutForRequest,
    trayLayoutInLower,
    trayLayoutText,
  } from "../../lib/trayLayout";
  import SowByPicker from "./SowByPicker.svelte";
  import SupplierRegistrations from "./SupplierRegistrations.svelte";
  import SeedPassportFields from "./SeedPassportFields.svelte";
  import { promptForSeedPassport } from "../../lib/seedPassport";
  import { sowByWords } from "../../lib/sowBy";
  import { halfOf, moneyProblem, readMoney } from "../../lib/costs";
  import {
    packetShares,
    sowingChoices,
    sowingWords,
    startsCounted,
    type PacketShare,
    type SownMeasure,
  } from "../../lib/sowing";
  import DayPicker from "../DayPicker.svelte";
  import { dayWordsLower, isoDay, momentOn } from "../../lib/days";
  import { originCountries } from "../../lib/countries";
  import {
    clearSentStartBatchDraft,
    clearStartBatchDraft,
    readStartBatchDraft,
    writeStartBatchDraft,
    type StartBatchDraft,
    type StartBatchPhotoKind,
  } from "../../lib/startBatchDraft";

  type PhotoKind = StartBatchPhotoKind;

  let {
    userId = null,
    prefill,
    embedded = false,
    isOwner = false,
    initialOrigin = null,
    onLogInvoice,
    onDone,
    onOpenTray,
    onCancel,
  }: {
    userId?: string | null;
    prefill?: BatchPrefill;
    embedded?: boolean;
    isOwner?: boolean;
    initialOrigin?: BatchOrigin | null;
    onLogInvoice?: () => void;
    onDone: (
      message: string,
      eventId: string,
      newLabel?: string,
      batchId?: string,
    ) => void;
    onOpenTray?: (label: string) => void;
    onCancel: () => void;
  } = $props();

  const stages = $derived([
    i18n.m.work.startBatch.stages.findPlant,
    i18n.m.work.startBatch.stages.howMany,
    i18n.m.work.startBatch.stages.whereFrom,
    i18n.m.work.startBatch.stages.photos,
    i18n.m.work.startBatch.stages.whereGoing,
    i18n.m.work.startBatch.stages.checkAndStart,
  ]);

  const photoChoices = $derived<{ kind: PhotoKind; label: string }[]>([
    { kind: "Packet", label: i18n.m.work.startBatch.photoChoices.Packet },
    { kind: "Label", label: i18n.m.work.startBatch.photoChoices.Label },
    { kind: "Packaging", label: i18n.m.work.startBatch.photoChoices.Packaging },
    { kind: "Plant", label: i18n.m.work.startBatch.photoChoices.Plant },
  ]);

  const sources = $derived<{ source: Schemas["BatchSource"]; label: string }[]>(
    [
      { source: "SeedLot", label: i18n.m.work.startBatch.sources.SeedLot },
      { source: "BoughtIn", label: i18n.m.work.startBatch.sources.BoughtIn },
      { source: "Cuttings", label: i18n.m.work.startBatch.sources.Cuttings },
    ],
  );

  const existingStageOptions = $derived<
    {
      stage: "Germinated" | "PottedOn" | "Ready";
      label: string;
    }[]
  >([
    {
      stage: "Germinated",
      label: i18n.m.work.startBatch.existingStages.Germinated,
    },
    {
      stage: "PottedOn",
      label: i18n.m.work.startBatch.existingStages.PottedOn,
    },
    { stage: "Ready", label: i18n.m.work.startBatch.existingStages.Ready },
  ]);

  type OriginTab = "seed-stock" | "invoice" | null;

  const canUsePurchases = $derived(isOwner && isOn("Purchases"));

  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let allLocations = $state<Schemas["LocationResponse"][]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let addingPlace = $state(false);
  let addedSite = $state<{ id: string; name: string } | null>(null);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let activeSeedStock = $state<SeedStockItem[]>([]);
  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let originsLoaded = $state(false);
  let plantsOk = $state(false);
  let plantsFailed = $state(false);
  let suppliersOk = $state(false);
  let suppliersFailed = $state(false);
  let locationsOk = $state(false);
  let locationsFailed = $state(false);
  let potSizesOk = $state(false);
  let potSizesFailed = $state(false);
  let seedStockOk = $state(false);
  let seedStockFailed = $state(false);
  let purchasesLoaded = $state(false);
  let purchasesOk = $state(false);
  let purchasesFailed = $state(false);
  let mothersFailed = $state(false);
  let draftLoadProblem = $state("");
  let seedStockQuery = $state("");
  let invoiceQuery = $state("");
  let showStartedInvoiceLines = $state(false);
  // svelte-ignore state_referenced_locally
  let originTab = $state<OriginTab>(
    !prefill && initialOrigin === "seed-stock"
      ? "seed-stock"
      : !prefill && initialOrigin === "invoice" && isOwner && isOn("Purchases")
        ? "invoice"
        : null,
  );
  // svelte-ignore state_referenced_locally
  let cuttingsMode = $state(!prefill && initialOrigin === "cuttings");
  // svelte-ignore state_referenced_locally
  let alreadyGrowingMode = $state(
    !prefill && initialOrigin === "already-growing",
  );
  let startingStage = $state<"Germinated" | "PottedOn" | "Ready">("PottedOn");
  let dismissedSeedStorePrompt = $state(false);
  let chosenInvoiceLine = $state<{
    purchaseLineId: string;
    supplierId: string;
    supplierName: string;
    receivedOn: string;
    description: string;
    quantity: number;
    reference: string | null;
  } | null>(null);
  let chosenStock = $state<{
    id: string;
    description: string;
    plantId: string | null;
    unit: Schemas["SeedStockUnit"];
    remainingAmount: number;
    remainingUncertain: boolean;
    seedsPerPacket: number | null;
    packetSays: string | null;
    supplierId: string | null;
    sourceReference: string | null;
    sowBy: string | null;
    originCountry: string;
    hasValidPassport: boolean;
    ownSavedSeed: boolean;
  } | null>(null);
  let packetCount = $state(1);
  let invalidQuantity = $state<string | null>(null);
  let invalidAboutSeeds = $state<string | null>(null);
  let invalidPacketCount = $state<string | null>(null);

  let stage = $state(1);
  let picked = $state<PickedPlant | null>(null);
  let details = $state<Schemas["SpeciesDetailsResponse"] | null>(null);
  let variety = $state("");
  let plantId = $state("");
  const selectedPlant = $derived(
    plants.find((plant) => plant.id === plantId) ?? null,
  );
  // The species pick and variety a plant was made for, so a changed variety makes a new plant.
  let plantMadeFor = "";
  const batchHistory = createWizardHistory<number>({
    stepKey: "batchStage",
    trailKey: "batchTrail",
    initialStep: 1,
  });

  const lastLocationKey = "hortiplanner.startBatch.locationId";
  const recentLocationsKey = "hortiplanner.startBatch.recentLocationIds";
  const lastPotSizeKey = "hortiplanner.startBatch.potSizeId";

  let recentLocationIds = $state<string[]>(readRecentLocationIds());
  let placeQuery = $state("");
  let editingFromCheck = $state(false);

  let draftRestored = $state(false);
  let draftWarnings = $state<string[]>([]);
  let restoringDraft = $state(false);
  let pendingRestoredMotherId = $state("");
  let mothersLoadedForPlantId = $state("");

  /** A start that may have reached the server, kept until there is a definite answer. */
  let pending: WorkRequest | null = null;

  function clearDraft() {
    clearStartBatchDraft(userId);
  }

  function saveDraft() {
    if (
      !userId ||
      prefill ||
      embedded ||
      initialOrigin ||
      (!picked && !chosenStock && !chosenInvoiceLine)
    ) {
      return;
    }
    const photoKinds = Object.keys(photos) as PhotoKind[];
    const draft: StartBatchDraft = {
      version: 2,
      userId,
      stage,
      picked: picked ? $state.snapshot(picked) : null,
      variety,
      plantId,
      plantMadeFor,
      quantity,
      sownAs,
      packetShare,
      packetCount,
      aboutSeeds,
      grams,
      packetSays,
      purpose,
      containerKind,
      trays,
      traysChosen,
      moduleTrays,
      customCellSize,
      cellsPerTray,
      potSizeId,
      source,
      startedOn: startedOnChosen ? startedOn : null,
      startedOnChosen,
      supplierId,
      newSupplier,
      newPassport,
      newOther,
      sourceReference,
      sowBy,
      originCountry,
      otherCountry,
      cost,
      costNothing,
      locationId,
      cuttingsMode,
      alreadyGrowingMode,
      startingStage: alreadyGrowingMode ? startingStage : null,
      startDateUnknown: alreadyGrowingMode ? startDateUnknown : false,
      motherId: motherId || pendingRestoredMotherId,
      newMother,
      chosenStock: chosenStock
        ? {
            id: chosenStock.id,
            description: chosenStock.description,
            remainingAmount: Number(chosenStock.remainingAmount),
          }
        : null,
      chosenInvoiceLine: chosenInvoiceLine
        ? {
            purchaseLineId: chosenInvoiceLine.purchaseLineId,
            description: chosenInvoiceLine.description,
            supplierName: chosenInvoiceLine.supplierName,
          }
        : null,
      seedPassport: seedPassport ? $state.snapshot(seedPassport) : null,
      packet: packet ? $state.snapshot(packet) : null,
      fromPhoto: { ...$state.snapshot(fromPhoto) },
      madeSeed,
      photoKinds,
      sent: pending
        ? {
            eventId: pending.body.eventId,
            occurredAt: pending.body.occurredAt,
          }
        : null,
    };
    writeStartBatchDraft(userId, draft);
  }

  function defaultLocationId(): string {
    const saved = readRemembered(lastLocationKey) ?? recentLocationIds[0];
    return saved && places.some((place) => place.id === saved) ? saved : "";
  }

  function defaultPotSizeId(): string {
    const saved = readRemembered(lastPotSizeKey);
    return saved && potSizes.some((size) => size.id === saved) ? saved : "";
  }

  async function startFresh() {
    // An earlier try may have been saved, so find out before this becomes a separate batch.
    problem = "";
    alreadySaved = null;
    if (!(await resolvePendingBeforeSwitch())) {
      return;
    }
    clearDraft();
    for (const photo of Object.values(photos)) {
      URL.revokeObjectURL(photo.url);
    }
    photos = {};
    packetPhotoRead = false;
    packet = null;
    fromPhoto = {};
    madeSeed = false;
    chosenStock = null;
    chosenInvoiceLine = null;
    cuttingsMode = false;
    alreadyGrowingMode = false;
    startingStage = "PottedOn";
    dismissedSeedStorePrompt = false;
    originTab = null;
    picked = null;
    details = null;
    variety = "";
    plantId = "";
    plantMadeFor = "";
    quantity = 1;
    sownAs = "Counted";
    packetShare = "Whole";
    packetCount = 1;
    aboutSeeds = 200;
    grams = "";
    packetSays = "";
    leaveOverdrawUnmeasured = false;
    purpose = "ForSale";
    containerKind = "Tray";
    trays = 1;
    traysChosen = false;
    moduleTrays = false;
    customCellSize = null;
    cellsPerTray = null;
    potSizeId = defaultPotSizeId();
    source = "SeedLot";
    startedOn = isoDay(new Date());
    startedOnChosen = false;
    supplierId = "";
    newSupplier = "";
    newPassport = "";
    newOther = "";
    sourceReference = "";
    sowBy = "";
    originCountry = homeCountry();
    otherCountry = false;
    cost = "";
    costNothing = false;
    costChecked = false;
    locationId = defaultLocationId();
    motherId = "";
    newMother = "";
    pendingRestoredMotherId = "";
    mothersLoadedForPlantId = "";
    seedPassport = null;
    problem = "";
    draftRestored = false;
    draftWarnings = [];
    editingFromCheck = false;
    placeQuery = "";
    searchFor = "";
    searchSeed += 1;
    stage = 1;
    batchHistory.start(1, false);
    void focusHeading();
  }

  async function reloadPotSizesAfterAdd(createdId: string) {
    try {
      const res = await api.GET("/api/pot-sizes");
      if (res.response.ok && Array.isArray(res.data)) {
        potSizes = res.data.filter((size) => !size.archived);
        potSizesOk = true;
        potSizesFailed = false;
        potSizeId = createdId;
      }
    } catch {
      problem = i18n.m.work.startBatch.potSizesRefreshFailed;
    }
  }

  async function reloadPlacesAfterAdd(
    added: {
      id: string;
      name: string;
      kind: string;
    } | null,
  ) {
    try {
      const { data, response } = await api.GET("/api/locations");
      if (!response.ok || !data) {
        problem = i18n.m.work.startBatch.placesRefreshFailed;
        return;
      }
      allLocations = data;
      places = workPlaces(allLocations);
      locationsOk = true;
      locationsFailed = false;
      if (added && places.some((place) => place.id === added.id)) {
        locationId = added.id;
        addingPlace = false;
        addedSite = null;
      } else if (added?.kind === "Site") {
        addedSite = { id: added.id, name: added.name };
        addingPlace = true;
      }
    } catch {
      problem = i18n.m.work.startBatch.placesRefreshFailed;
    }
  }

  function readRemembered(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function readRecentLocationIds(): string[] {
    try {
      const raw = localStorage.getItem(recentLocationsKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (id): id is string =>
                typeof id === "string" && id.trim().length > 0,
            )
            .slice(0, 8);
        }
      }
      const single = localStorage.getItem(lastLocationKey);
      return single ? [single] : [];
    } catch {
      return [];
    }
  }

  function rememberStartDefaults(place: string, potSize: string) {
    try {
      if (place) {
        localStorage.setItem(lastLocationKey, place);
        const nextRecent = [
          place,
          ...recentLocationIds.filter((id) => id !== place),
        ].slice(0, 8);
        recentLocationIds = nextRecent;
        localStorage.setItem(recentLocationsKey, JSON.stringify(nextRecent));
      }
      if (potSize) localStorage.setItem(lastPotSizeKey, potSize);
    } catch {
      // Private browsing or full storage should never stop a batch being started.
    }
  }
  let quantity = $state(1);
  // svelte-ignore state_referenced_locally
  let source = $state<Schemas["BatchSource"]>(
    !prefill &&
      (initialOrigin === "cuttings" || initialOrigin === "already-growing")
      ? "Cuttings"
      : "SeedLot",
  );
  let purpose = $state<Schemas["BatchPurpose"]>("ForSale");
  let sourceReference = $state("");
  let supplierId = $state("");
  let newSupplier = $state("");
  let newPassport = $state("");
  // Sown, arrived or taken today unless someone says otherwise; for already-growing stock, choose no date.
  // svelte-ignore state_referenced_locally
  let startedOn = $state(
    !prefill && initialOrigin === "already-growing" ? "" : isoDay(new Date()),
  );
  let startedOnChosen = $state(false);
  let startDateUnknown = $state(false);
  let seedPassport = $state<Schemas["SeedPassportDetails"] | null>(null);
  const seedBotanical = $derived(
    picked?.kind === "species"
      ? formatSpeciesBotanical(picked.scientificName, picked.rank)
      : picked?.botanicalName,
  );
  const showSeedPassport = $derived(
    purpose !== "PersonalUse" &&
      isOn("Passports") &&
      (source === "BoughtIn" ||
        (source === "SeedLot" &&
          !chosenStock?.hasValidPassport &&
          !chosenStock?.ownSavedSeed &&
          promptForSeedPassport(
            seedBotanical,
            picked?.commonName,
            chosenStock?.description,
          ))),
  );
  const passportIncomplete = $derived(
    showSeedPassport &&
      !!seedPassport &&
      (!supplierId ||
        !seedPassport.partA.trim().includes(" ") ||
        !seedPassport.partB.trim() ||
        (source === "SeedLot" && !(seedPassport.partC ?? "").trim()) ||
        !/^[a-z]{2}$/i.test(seedPassport.partD.trim()) ||
        !seedPassport.receivedOn ||
        seedPassport.receivedOn > (startedOn || isoDay(new Date()))),
  );
  let newOther = $state("");
  let lastPassportContext = "";
  $effect(() => {
    // Changing the plant or supplier invalidates the passport entered for the original lot.
    const nextContext = `${picked?.kind ?? ""}:${picked?.kind === "plant" || picked?.kind === "species" ? picked.id : (picked?.commonName ?? "")}|${supplierId}|${source}`;
    if (
      lastPassportContext &&
      nextContext !== lastPassportContext &&
      !restoringDraft
    ) {
      seedPassport = null;
    }
    lastPassportContext = nextContext;
  });
  let sowBy = $state("");
  // What the seed or plants cost, if anyone knows. Optional, and the owner can add it later.
  let cost = $state("");
  let costNothing = $state(false);
  // A cost that isn't money is pointed out only once Next is pressed, not while it's being typed.
  let costChecked = $state(false);
  let costBox = $state<HTMLInputElement>();
  // Cuttings: the mother plant they're taken from, for plants already on the list.
  let mothers = $state<Schemas["MotherSummary"][]>([]);
  let motherId = $state("");
  let newMother = $state("");

  async function loadMothers(forPlantId: string, expectedMotherId = "") {
    mothersFailed = false;
    if (!forPlantId || !isOn("MotherPlants")) {
      mothers = [];
      return;
    }
    try {
      const { data, response } = await api.GET("/api/mother-plants", {
        params: { query: { plantId: forPlantId } },
      });
      if (forPlantId !== plantId) return;
      if (!response.ok || data === undefined) {
        mothersFailed = true;
        if (expectedMotherId) {
          pendingRestoredMotherId = expectedMotherId;
        }
        return;
      }
      mothers = data;
      mothersLoadedForPlantId = forPlantId;
      mothersFailed = false;
      if (expectedMotherId) {
        pendingRestoredMotherId = "";
        if (mothers.some((m) => m.id === expectedMotherId)) {
          motherId = expectedMotherId;
        } else {
          draftWarnings = [
            ...draftWarnings,
            i18n.m.work.startBatch.draftWarnings.motherGone,
          ];
        }
      }
    } catch {
      if (forPlantId !== plantId) return;
      mothersFailed = true;
      if (expectedMotherId) {
        pendingRestoredMotherId = expectedMotherId;
      }
    }
  }

  $effect(() => {
    const id = plantId;
    if (id && id === mothersLoadedForPlantId) {
      return;
    }
    const expectedMotherId = pendingRestoredMotherId;
    motherId = "";
    mothers = [];
    mothersFailed = false;
    mothersLoadedForPlantId = "";

    if (id && isOn("MotherPlants")) {
      void loadMothers(id, expectedMotherId);
    }
  });

  const addMother = () =>
    attempt(async () => {
      const { data, response } = await api.POST("/api/mother-plants", {
        body: {
          plantId,
          name: newMother.trim(),
          locationId: null,
          notes: null,
        },
      });

      if (data) {
        const refreshed = await api.GET("/api/mother-plants", {
          params: { query: { plantId } },
        });
        if (refreshed.response.ok && refreshed.data) {
          mothers = refreshed.data;
        } else {
          problem = i18n.m.work.startBatch.motherAddedListFailed;
        }
        motherId = data.id;
        newMother = "";
      } else {
        problem =
          response.status === 409
            ? i18n.m.work.startBatch.motherDuplicate
            : i18n.m.work.startBatch.motherNameRequired;
      }
    }, setProblem);
  // How the seed was measured; only "I counted them" starts the tray with a number.
  let sownAs = $state<SownMeasure>("Counted");
  let aboutSeeds = $state(200);
  let grams = $state("");
  let packetShare = $state<PacketShare>("Whole");
  let packetSays = $state("");
  let leaveOverdrawUnmeasured = $state(false);

  const seed = $derived(source === "SeedLot" && !alreadyGrowingMode);
  const counting = $derived(
    alreadyGrowingMode || !seed || startsCounted(sownAs),
  );
  const matchingSeedStock = $derived.by(() => {
    if (
      chosenStock ||
      chosenInvoiceLine ||
      prefill ||
      alreadyGrowingMode ||
      dismissedSeedStorePrompt ||
      source !== "SeedLot" ||
      picked?.kind !== "plant" ||
      !plantId
    ) {
      return [] as SeedStockItem[];
    }
    return activeSeedStock.filter((item) => item.plantId === plantId);
  });
  $effect(() => {
    if (
      alreadyGrowingMode &&
      purpose !== "ForSale" &&
      startingStage === "Ready"
    ) {
      startingStage = "PottedOn";
    }
  });
  $effect(() => {
    void plantId;
    dismissedSeedStorePrompt = false;
  });
  const sowing = $derived(
    sowingWords({
      sownAs: seed ? sownAs : null,
      sownAmount: sownAs === "About" ? aboutSeeds : Number(grams),
      packetShare,
      packetSays: packetSays.trim() || null,
    }),
  );
  let locationId = $state("");
  let potSizeId = $state("");
  // svelte-ignore state_referenced_locally
  let containerKind = $state<Schemas["ContainerKind"]>(
    !prefill && initialOrigin === "already-growing" ? "PotGroup" : "Tray",
  );
  let trays = $state(1);
  let traysChosen = $state(false);
  let moduleTrays = $state(false);
  let customCellSize = $state<string | null>(null);
  let cellsPerTray = $state<number | null>(null);
  let layoutComplete = $state(true);
  // Grown here starts as this nursery's own country; bought-in plants must have their origin chosen.
  let originCountry = $state(homeCountry());
  let otherCountry = $state(false);

  const whenAsked = $derived<Record<Schemas["BatchSource"], string>>({
    SeedLot: i18n.m.work.startBatch.whenAsked.SeedLot,
    BoughtIn: i18n.m.work.startBatch.whenAsked.BoughtIn,
    Cuttings: i18n.m.work.startBatch.whenAsked.Cuttings,
  });
  const whenAskedAlreadyGrowing = $derived<
    Record<Schemas["BatchSource"], string>
  >({
    SeedLot: i18n.m.work.startBatch.whenAskedAlreadyGrowing.SeedLot,
    BoughtIn: i18n.m.work.startBatch.whenAskedAlreadyGrowing.BoughtIn,
    Cuttings: i18n.m.work.startBatch.whenAskedAlreadyGrowing.Cuttings,
  });
  const started = $derived<Record<Schemas["BatchSource"], string>>({
    SeedLot: i18n.m.work.startBatch.startedLabel.SeedLot,
    BoughtIn: i18n.m.work.startBatch.startedLabel.BoughtIn,
    Cuttings: i18n.m.work.startBatch.startedLabel.Cuttings,
  });

  function chooseSource(chosen: Schemas["BatchSource"]) {
    // A cost given for seed isn't the cost of bought-in plants, nor the other way round.
    if (chosen !== source) {
      cost = "";
      costNothing = false;
      costChecked = false;
      // A packet's price is the seed's, never the cost of plants bought in.
      forget("cost");
    }

    source = chosen;

    // Seed from a purchase can't have been sown before it was bought.
    if (
      chosen === "SeedLot" &&
      prefill?.receivedOn &&
      startedOn < prefill.receivedOn
    ) {
      startedOn = prefill.receivedOn;
    }

    // Only seed can go in uncounted: plants and cuttings are always a number.
    if (chosen !== "SeedLot" && !startsCounted(sownAs)) {
      sownAs = "Counted";
      quantity = Math.max(1, quantity);
    }

    if (chosen === "BoughtIn") {
      originCountry = "";
      // Suppliers come most recently used first.
      supplierId = supplierId || (suppliers[0]?.id ?? "");
    } else if (!originCountry) {
      originCountry = homeCountry();
    }
  }
  let photos = $state<Partial<Record<PhotoKind, { blob: Blob; url: string }>>>(
    {},
  );
  let problem = $state("");
  let busy = $state(false);
  // What was read from a seed packet photo, and which fields it filled in, until the person changes them.
  let packet = $state<Schemas["LabelRead"] | null>(null);
  let fromPhoto = $state<Record<string, boolean>>({});
  let searchFor = $state("");
  let searchSeed = $state(0);
  // Whether the packet photo came from reading a packet, rather than being taken by hand at Photos.
  let packetPhotoRead = false;
  // Whether reading a packet changed the source to Seed from something else, to say so.
  let madeSeed = $state(false);
  let packetNote = $state<HTMLParagraphElement>();
  const forget = (field: string) => (fromPhoto[field] = false);
  // With nothing at all to choose from it's the signal, so that's said once rather than list by list.
  const nothingLoaded = $derived(
    plantsFailed &&
      suppliersFailed &&
      locationsFailed &&
      potSizesFailed &&
      seedStockFailed,
  );
  const packetName = $derived(
    packet ? (packet.commonName ?? packet.botanicalName ?? "") : "",
  );
  // The nursery's own plants that match the packet come first.
  const recentPlants = $derived(
    packet
      ? [
          ...packet.plantMatches,
          ...plants.filter(
            (plant) =>
              !packet!.plantMatches.some((match) => match.id === plant.id),
          ),
        ]
      : plants,
  );

  /** Fills in what was read from a seed packet: nothing is saved until Start batch. */
  async function usePacket(
    read: Schemas["LabelRead"],
    blob: Blob,
    keep: boolean,
  ) {
    const marks: Record<string, boolean> = {};

    // Whatever an earlier packet filled in goes, so nothing from it is left looking typed by hand.
    if (fromPhoto.sourceReference) sourceReference = "";
    if (fromPhoto.sowBy) sowBy = "";
    if (fromPhoto.packetSays) packetSays = "";
    if (fromPhoto.aboutSeeds) aboutSeeds = 200;
    if (fromPhoto.variety) variety = "";
    if (fromPhoto.cost) cost = "";
    if (fromPhoto.supplier) {
      supplierId = "";
      newSupplier = "";
      newPassport = "";
    }

    madeSeed = source !== "SeedLot";
    cuttingsMode = false;
    originTab = null;
    packet = read;
    chooseSource("SeedLot");

    if (read.contentsAsPrinted) {
      packetSays = read.contentsAsPrinted.slice(0, 200);
      marks.packetSays = true;
    }
    if (read.seedCount) {
      aboutSeeds = Number(read.seedCount);
      marks.aboutSeeds = true;
    }
    if (read.supplierId) {
      supplierId = read.supplierId;
      newSupplier = "";
      newPassport = "";
      marks.supplier = true;
    } else if (read.supplierName) {
      supplierId = "";
      newSupplier = read.supplierName;
      newPassport = read.supplierPassportNumber ?? "";
      marks.supplier = true;
    }
    if (read.lotOrReference) {
      sourceReference = read.lotOrReference;
      marks.sourceReference = true;
    }
    if (read.sowBy) {
      sowBy = read.sowBy;
      marks.sowBy = true;
    }
    // Filled in below, from the price and how much of the packet went in.
    if (read.price && isOn("Costs")) {
      costNothing = false;
      marks.cost = true;
    }
    if (keep) {
      const previous = photos.Packet;
      if (previous) {
        URL.revokeObjectURL(previous.url);
      }
      photos.Packet = { blob, url: URL.createObjectURL(blob) };
      packetPhotoRead = true;
    } else if (packetPhotoRead && photos.Packet) {
      // A photo kept from an earlier packet goes; one taken by hand stays.
      URL.revokeObjectURL(photos.Packet.url);
      delete photos.Packet;
      packetPhotoRead = false;
    }

    fromPhoto = marks;
    searchFor = packetName;
    searchSeed += 1;
    await tick();
    packetNote?.focus();
  }

  // The packet's price, for what this batch used of it: all of it, half, or a part nobody can price.
  const packetPrice = $derived(
    seed && packet?.price ? Number(packet.price) : null,
  );
  const usedOfPacket = $derived(sownAs === "Packet" ? packetShare : null);
  $effect(() => {
    if (packetPrice !== null && fromPhoto.cost) {
      cost =
        usedOfPacket === "Half"
          ? halfOf(packetPrice).toFixed(2)
          : usedOfPacket === "Part"
            ? ""
            : packetPrice.toFixed(2);
    }
  });
  // Shown while the cost is the packet's, and for part of a packet as long as there's a price to work from.
  const packetPriceWords = $derived.by(() => {
    if (
      packetPrice === null ||
      costNothing ||
      (!fromPhoto.cost && usedOfPacket !== "Part")
    ) {
      return "";
    }

    const price = money(packetPrice);
    const m = i18n.m.work.startBatch;

    switch (usedOfPacket) {
      case "Whole":
        return i18n.t(m.packetPriceWhole, { price });
      case "Half":
        return i18n.t(m.packetPriceHalf, {
          price,
          half: money(halfOf(packetPrice)),
        });
      case "Part":
        return i18n.t(m.packetPricePart, { price });
      default:
        return i18n.t(m.packetPriceDefault, { price });
    }
  });
  const costFromPhoto = $derived(
    !!fromPhoto.cost && !!cost && !costNothing && packetPrice !== null,
  );

  // A filled-in value changed by hand, however it was changed, is no longer "read from the photo".
  $effect(() => {
    if (packet && aboutSeeds !== Number(packet.seedCount ?? NaN)) {
      fromPhoto.aboutSeeds = false;
    }
  });
  $effect(() => {
    if (packet && sowBy !== (packet.sowBy ?? "")) {
      fromPhoto.sowBy = false;
    }
  });

  const setProblem = (message: string) => (problem = message);

  const confirming = $derived(stage === 1 && picked?.kind === "species");

  const chosenName = $derived.by(() => {
    if (picked?.kind === "species") {
      return plantName(
        picked.commonName ?? picked.scientificName,
        variety.trim(),
      );
    }

    return picked ? plantName(picked.commonName, picked.variety) : "";
  });

  const usedFromStock = $derived(
    chosenStock && seed
      ? sowingUsedAmount({
          unit: chosenStock.unit,
          sownAs,
          packetShare,
          packetCount,
          quantity,
          aboutSeeds,
          grams,
          seedsPerPacket: chosenStock.seedsPerPacket,
        })
      : null,
  );
  const usedExceedsRemaining = $derived(
    Boolean(
      chosenStock &&
      seed &&
      usedFromStock !== null &&
      usedFromStock > Number(chosenStock.remainingAmount),
    ),
  );
  const sowingReady = $derived(
    (counting
      ? quantity >= 1 && invalidQuantity == null
      : sownAs === "Grams"
        ? Number(grams) > 0
        : sownAs === "About"
          ? aboutSeeds >= 1 && invalidAboutSeeds == null
          : !(
              chosenStock &&
              chosenStock.unit === "Packets" &&
              packetShare === "Whole" &&
              chosenStock.remainingAmount > 1 &&
              invalidPacketCount != null
            )) &&
      (!usedExceedsRemaining || leaveOverdrawUnmeasured) &&
      (containerKind !== "Tray" || layoutComplete),
  );

  $effect(() => {
    if (!usedExceedsRemaining) {
      leaveOverdrawUnmeasured = false;
    }
  });
  const stockRemainderPreview = $derived.by(() => {
    if (!chosenStock || !seed) return "";
    const m = i18n.m.work.startBatch;
    if (usedExceedsRemaining) {
      return i18n.t(m.overdrawMessage, {
        remaining: formatSeedAmount(
          Number(chosenStock.remainingAmount),
          chosenStock.unit,
        ),
        used: formatSeedAmount(usedFromStock ?? 0, chosenStock.unit),
      });
    }
    if (usedFromStock === null) {
      return m.stockUnmeasuredPreview;
    }
    if (chosenStock.remainingUncertain) {
      return i18n.t(m.stockUncertainPreview, {
        used: formatSeedAmount(usedFromStock, chosenStock.unit),
      });
    }
    const left = Math.max(
      0,
      Math.round((chosenStock.remainingAmount - usedFromStock) * 1000) / 1000,
    );
    return i18n.t(m.stockRemainderPreview, {
      used: formatSeedAmount(usedFromStock, chosenStock.unit),
      left: formatSeedAmount(left, chosenStock.unit),
    });
  });

  const plantPhotoById = $derived(
    new Map(
      plants.map((plant) => [
        plant.id,
        plant.hasPhoto ? plantThumbUrl(plant.id) : null,
      ]),
    ),
  );
  const filteredSeedStock = $derived(
    filterActiveSeedStock(activeSeedStock, seedStockQuery),
  );
  const seedPacketsForSearch = $derived.by(() => {
    if (
      prefill ||
      chosenStock ||
      chosenInvoiceLine ||
      cuttingsMode ||
      alreadyGrowingMode ||
      originTab === "seed-stock"
    ) {
      return [];
    }
    return activeSeedStock.map((item) => {
      const subtitle = [
        item.locationPath ?? item.locationName,
        item.supplierName,
        item.sourceReference
          ? i18n.t(i18n.m.work.startBatch.lotMeta, {
              reference: item.sourceReference,
            })
          : null,
        item.sowBy
          ? i18n.t(i18n.m.work.startBatch.sowByMeta, {
              date: sowByWords(item.sowBy),
            })
          : null,
      ]
        .filter(Boolean)
        .join(" · ");
      return {
        id: item.id,
        title: item.plantName ?? item.description,
        subtitle,
        remaining: formatSeedRemaining(
          item.remainingAmount,
          item.unit,
          item.remainingUncertain,
        ),
        thumbUrl: seedThumb(item, !!plantPhotoById.get(item.plantId ?? "")),
        unlinked: !item.plantId,
        searchText: [
          item.description,
          item.plantName,
          item.supplierName,
          item.sourceReference,
          item.locationName,
          item.locationPath,
          item.notes,
        ]
          .filter(Boolean)
          .join(" "),
      };
    });
  });
  const orderedPlaces = $derived.by(() => {
    if (recentLocationIds.length === 0) return places;
    const rank = new Map(recentLocationIds.map((id, index) => [id, index]));
    return [...places].sort((a, b) => {
      const ra = rank.get(a.id);
      const rb = rank.get(b.id);
      if (ra !== undefined && rb !== undefined) return ra - rb;
      if (ra !== undefined) return -1;
      if (rb !== undefined) return 1;
      return 0;
    });
  });
  const visiblePlaces = $derived.by(() => {
    const tokens = placeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return orderedPlaces;
    return orderedPlaces.filter((place) => {
      const lower = place.label.toLowerCase();
      return tokens.every((token) => lower.includes(token));
    });
  });
  const hasRecentPlaceOrder = $derived(
    recentLocationIds.some((id) => places.some((place) => place.id === id)) ||
      allLocations.some(
        (loc) =>
          Boolean(loc.lastUsedAt) &&
          places.some((place) => place.id === loc.id),
      ),
  );
  const extractedInvoiceLines = $derived(
    extractStartableInvoiceLines(purchases, activeSeedStock),
  );
  const invoiceStartableCount = $derived(
    extractedInvoiceLines.unstartedPlantLines.length +
      extractedInvoiceLines.seedLines.length,
  );
  const visiblePlantLines = $derived(
    filterInvoiceLines(
      showStartedInvoiceLines
        ? [
            ...extractedInvoiceLines.unstartedPlantLines,
            ...extractedInvoiceLines.startedPlantLines,
          ]
        : extractedInvoiceLines.unstartedPlantLines,
      invoiceQuery,
    ),
  );
  const visibleSeedLines = $derived(
    filterInvoiceLines(extractedInvoiceLines.seedLines, invoiceQuery),
  );
  const linkedPurchaseLineId = $derived(
    chosenStock
      ? null
      : (chosenInvoiceLine?.purchaseLineId ?? prefill?.purchaseLineId ?? null),
  );
  const linkedReceivedOn = $derived(
    chosenInvoiceLine?.receivedOn ?? prefill?.receivedOn ?? null,
  );

  function applyStock(
    stock: {
      id: string;
      description: string;
      plantId: string | null;
      unit: Schemas["SeedStockUnit"];
      remainingAmount: number;
      remainingUncertain: boolean;
      seedsPerPacket: number | null;
      packetSays: string | null;
      supplierId: string | null;
      sourceReference: string | null;
      sowBy: string | null;
      originCountry: string;
      hasValidPassport: boolean;
      ownSavedSeed: boolean;
    },
    autoAdvance = true,
  ) {
    chosenInvoiceLine = null;
    cuttingsMode = false;
    alreadyGrowingMode = false;
    originTab = null;
    packet = null;
    fromPhoto = {};
    madeSeed = false;
    cost = "";
    costNothing = false;
    costChecked = false;
    chosenStock = stock;
    source = "SeedLot";
    supplierId = stock.supplierId ?? "";
    sourceReference = stock.sourceReference ?? "";
    sowBy = stock.sowBy ?? "";
    originCountry = stock.originCountry || homeCountry();
    packetSays = stock.packetSays ?? "";
    packetCount = 1;
    if (stock.unit === "Packets") {
      sownAs = "Packet";
      packetShare = stock.remainingAmount < 1 ? "Half" : "Whole";
    } else if (stock.unit === "Grams") {
      sownAs = "Grams";
    } else {
      sownAs = "Counted";
    }

    if (stock.plantId) {
      const match = plants.find((p) => p.id === stock.plantId);
      if (match) {
        picked = {
          kind: "plant",
          id: match.id,
          commonName: match.commonName,
          variety: match.variety ?? null,
          botanicalName: match.botanicalName ?? null,
          photoUrl: match.hasPhoto ? plantThumbUrl(match.id) : null,
        };
        plantId = match.id;
        if (autoAdvance) {
          goTo(2);
        }
        return;
      }
    }

    const hint = cleanInvoiceDescriptionForPlantSearch(stock.description);
    if (hint) {
      searchFor = hint;
      searchSeed += 1;
    }
  }

  async function selectSeedStockItem(item: SeedStockItem) {
    // Seed of another plant starts another batch, so first find out whether the last try was saved.
    if (pending && item.plantId && item.plantId !== plantId) {
      const resolved = await resolvePendingBeforeSwitch();
      if (!resolved || !screenWork.isOpen()) {
        return;
      }
    }
    applyStock({
      id: item.id,
      description: item.description,
      plantId: item.plantId ?? null,
      unit: item.unit,
      remainingAmount: Number(item.remainingAmount),
      remainingUncertain: item.remainingUncertain,
      seedsPerPacket:
        item.seedsPerPacket != null ? Number(item.seedsPerPacket) : null,
      packetSays: item.packetSays ?? null,
      supplierId: item.supplierId ?? null,
      sourceReference: item.sourceReference ?? null,
      sowBy: item.sowBy ?? null,
      originCountry: item.originCountry,
      hasValidPassport: item.hasValidPassport,
      ownSavedSeed: item.ownSavedSeed,
    });
  }

  function clearChosenStock() {
    chosenStock = null;
    sownAs = "Counted";
    supplierId = "";
    sourceReference = "";
    sowBy = "";
    packetSays = "";
    originCountry = homeCountry();
    picked = null;
    plantId = "";
    searchFor = "";
    searchSeed += 1;
    originTab = "seed-stock";
    if (stage > 1) {
      jumpBackTo(1);
    }
  }

  async function selectInvoiceLine(line: StartableInvoiceLine) {
    // Seed invoice lines with a Seed store packet must link via seedStockId rather than purchaseLineId.
    if (line.kind === "Seed" && line.seedStockId) {
      const matched = activeSeedStock.find((s) => s.id === line.seedStockId);
      if (matched) {
        await selectSeedStockItem(matched);
        return;
      }
      const res = await api
        .GET("/api/seed-stock/{id}", {
          params: { path: { id: line.seedStockId } },
        })
        .catch(() => null);
      if (
        res?.response.ok &&
        res.data?.item &&
        isActiveSeedStock(res.data.item)
      ) {
        await selectSeedStockItem(res.data.item);
        return;
      }
      if (!res || (!res.response.ok && res.response.status !== 404)) {
        problem = i18n.m.work.startBatch.seedPacketCheckFailed;
        return;
      }
      problem = i18n.m.work.startBatch.seedPacketNoLongerActive;
      return;
    }

    const today = isoDay(new Date());
    chosenStock = null;
    cuttingsMode = false;
    originTab = null;
    packet = null;
    fromPhoto = {};
    madeSeed = false;
    chosenInvoiceLine = {
      purchaseLineId: line.purchaseLineId,
      supplierId: line.supplierId,
      supplierName: line.supplierName,
      receivedOn: line.purchasedOn,
      description: line.description,
      quantity: line.quantity,
      reference: line.reference,
    };
    source = "BoughtIn";
    supplierId = line.supplierId;
    startedOn =
      line.purchasedOn && line.purchasedOn <= today ? line.purchasedOn : today;
    quantity = Math.max(1, line.quantity);
    sownAs = "Counted";
    originCountry = "";
    cost = "";
    costNothing = false;
    costChecked = false;
    picked = null;
    plantId = "";
    searchFor = cleanInvoiceDescriptionForPlantSearch(line.description);
    searchSeed += 1;
  }

  function clearChosenInvoiceLine() {
    chosenInvoiceLine = null;
    source = "SeedLot";
    supplierId = "";
    originCountry = homeCountry();
    quantity = 1;
    startedOn = isoDay(new Date());
    picked = null;
    plantId = "";
    searchFor = "";
    searchSeed += 1;
    originTab = canUsePurchases ? "invoice" : null;
    if (stage > 1) {
      jumpBackTo(1);
    }
  }

  async function loadPurchasesOnDemand() {
    try {
      const { data, response } = await api.GET("/api/purchases");
      if (response.ok && Array.isArray(data)) {
        purchases = data;
        purchasesOk = true;
        purchasesFailed = false;
        purchasesLoaded = true;
      } else {
        purchasesFailed = true;
        purchasesLoaded = true;
      }
    } catch {
      purchasesFailed = true;
      purchasesLoaded = true;
    }
  }

  function toggleOriginTab(tab: Exclude<OriginTab, null>) {
    cuttingsMode = false;
    if (alreadyGrowingMode) {
      alreadyGrowingMode = false;
      startDateUnknown = false;
      if (!startedOn) startedOn = isoDay(new Date());
    }
    if (originTab === tab) {
      originTab = null;
      return;
    }
    originTab = tab;
    if (tab === "invoice" && !purchasesLoaded && canUsePurchases) {
      void loadPurchasesOnDemand();
    }
  }

  function toggleCuttingsOrigin() {
    originTab = null;
    if (alreadyGrowingMode) {
      alreadyGrowingMode = false;
      startDateUnknown = false;
      if (!startedOn) startedOn = isoDay(new Date());
    }
    if (cuttingsMode) {
      cuttingsMode = false;
      chooseSource("SeedLot");
    } else {
      cuttingsMode = true;
      chooseSource("Cuttings");
    }
  }

  function toggleAlreadyGrowingOrigin() {
    originTab = null;
    cuttingsMode = false;
    if (alreadyGrowingMode) {
      alreadyGrowingMode = false;
      containerKind = "Tray";
      startDateUnknown = false;
      if (!startedOn) startedOn = isoDay(new Date());
      chooseSource("SeedLot");
    } else {
      alreadyGrowingMode = true;
      startingStage = "PottedOn";
      containerKind = "PotGroup";
      sownAs = "Counted";
      startedOn = "";
      startedOnChosen = false;
      startDateUnknown = false;
      chooseSource("Cuttings");
    }
  }

  function formatFailedLookupList(names: string[]): string {
    return formatList(names, i18n.locale);
  }

  async function loadOrigins() {
    const fetchPurchases = isOwner && isOn("Purchases");
    const [
      plantsRes,
      suppliersRes,
      locationsRes,
      potRes,
      stockRes,
      purchasesRes,
    ] = await Promise.all([
      api.GET("/api/plants").catch(() => null),
      api.GET("/api/suppliers").catch(() => null),
      api.GET("/api/locations").catch(() => null),
      api.GET("/api/pot-sizes").catch(() => null),
      api.GET("/api/seed-stock").catch(() => null),
      fetchPurchases
        ? api.GET("/api/purchases").catch(() => null)
        : Promise.resolve(null),
    ]);

    if (plantsRes?.response.ok && Array.isArray(plantsRes.data)) {
      plants = plantsRes.data;
      plantsOk = true;
      plantsFailed = false;
    } else {
      plantsOk = false;
      plantsFailed = true;
    }

    if (suppliersRes?.response.ok && Array.isArray(suppliersRes.data)) {
      suppliers = suppliersRes.data;
      suppliersOk = true;
      suppliersFailed = false;
    } else {
      suppliersOk = false;
      suppliersFailed = true;
    }

    if (locationsRes?.response.ok && Array.isArray(locationsRes.data)) {
      allLocations = locationsRes.data;
      places = workPlaces(allLocations);
      locationsOk = true;
      locationsFailed = false;
    } else {
      locationsOk = false;
      locationsFailed = true;
    }

    if (potRes?.response.ok && Array.isArray(potRes.data)) {
      potSizes = potRes.data;
      potSizesOk = true;
      potSizesFailed = false;
    } else {
      potSizesOk = false;
      potSizesFailed = true;
    }

    if (stockRes?.response.ok && Array.isArray(stockRes.data)) {
      activeSeedStock = stockRes.data.filter(isActiveSeedStock);
      seedStockOk = true;
      seedStockFailed = false;
    } else {
      seedStockOk = false;
      seedStockFailed = true;
    }

    if (fetchPurchases) {
      if (purchasesRes?.response.ok && Array.isArray(purchasesRes.data)) {
        purchases = purchasesRes.data;
        purchasesOk = true;
        purchasesFailed = false;
      } else {
        purchasesOk = false;
        purchasesFailed = true;
      }
      purchasesLoaded = true;
    } else {
      purchases = [];
      purchasesOk = false;
      purchasesFailed = false;
      purchasesLoaded = false;
    }

    originsLoaded = true;

    if (!draftRestored) {
      const savedLocationId =
        readRemembered(lastLocationKey) ?? recentLocationIds[0] ?? null;
      const savedPotSizeId = readRemembered(lastPotSizeKey);
      if (locationsOk && !locationId) {
        locationId =
          savedLocationId &&
          places.some((place) => place.id === savedLocationId)
            ? savedLocationId
            : "";
      }
      if (potSizesOk && !potSizeId) {
        potSizeId =
          savedPotSizeId && potSizes.some((size) => size.id === savedPotSizeId)
            ? savedPotSizeId
            : "";
      }
    }

    const keptDraft =
      !draftRestored && !prefill && !embedded && !initialOrigin
        ? readStartBatchDraft(userId)
        : null;
    if (keptDraft) {
      const dl = i18n.m.work.startBatch.draftLookupNames;
      const dw = i18n.m.work.startBatch.draftWarnings;
      const blockedBy: string[] = [];
      if (keptDraft.picked?.kind === "plant" && !plantsOk) {
        blockedBy.push(dl.plants);
      }
      if (
        keptDraft.containerKind !== "Tray" &&
        keptDraft.potSizeId &&
        !potSizesOk
      ) {
        blockedBy.push(dl.potSizes);
      }
      if (keptDraft.locationId && !locationsOk) {
        blockedBy.push(dl.places);
      }
      if (
        !keptDraft.chosenInvoiceLine &&
        !keptDraft.chosenStock &&
        keptDraft.supplierId &&
        !suppliersOk
      ) {
        blockedBy.push(dl.suppliers);
      }
      if (keptDraft.chosenInvoiceLine && canUsePurchases && !purchasesOk) {
        blockedBy.push(dl.supplierInvoices);
      }

      let restoredMothers: Schemas["MotherSummary"][] | null = null;
      if (
        keptDraft.motherId &&
        keptDraft.source === "Cuttings" &&
        keptDraft.plantId &&
        isOn("MotherPlants")
      ) {
        const mothersRes = await api
          .GET("/api/mother-plants", {
            params: { query: { plantId: keptDraft.plantId } },
          })
          .catch(() => null);
        if (mothersRes?.response.ok && mothersRes.data !== undefined) {
          restoredMothers = mothersRes.data;
        } else {
          blockedBy.push(dl.motherPlants);
        }
      }

      let singleStockItem: SeedStockItem | null = null;
      let stockCheckFailed = false;
      if (keptDraft.chosenStock) {
        if (seedStockOk) {
          singleStockItem =
            activeSeedStock.find(
              (item) => item.id === keptDraft.chosenStock!.id,
            ) ?? null;
          if (!singleStockItem) {
            const single = await api
              .GET("/api/seed-stock/{id}", {
                params: { path: { id: keptDraft.chosenStock.id } },
              })
              .catch(() => null);
            if (!single) {
              stockCheckFailed = true;
            } else if (single.response.ok && single.data?.item) {
              if (isActiveSeedStock(single.data.item)) {
                singleStockItem = single.data.item;
              }
            } else if (single.response.status !== 404) {
              stockCheckFailed = true;
            }
          }
        } else {
          const single = await api
            .GET("/api/seed-stock/{id}", {
              params: { path: { id: keptDraft.chosenStock.id } },
            })
            .catch(() => null);
          if (single?.response.ok && single.data?.item) {
            if (isActiveSeedStock(single.data.item)) {
              singleStockItem = single.data.item;
            }
          } else if (!single || single.response.status !== 404) {
            stockCheckFailed = true;
          }
        }
        if (stockCheckFailed) {
          blockedBy.push(dl.seedStore);
        }
      }

      if (blockedBy.length > 0) {
        draftLoadProblem = i18n.t(i18n.m.work.startBatch.draftLoadBlocked, {
          lookups: formatFailedLookupList(blockedBy),
        });
        return;
      }

      draftLoadProblem = "";
      restoringDraft = true;
      try {
        const warnings: string[] = [];
        let targetStage = Math.min(Math.max(1, keptDraft.stage), stages.length);
        let returnToChooseOrigin = false;

        // The same batch keeps the same identity, so a first try that was saved is never started twice.
        pending = keptDraft.sent
          ? { url: "/api/batches", body: { ...keptDraft.sent } }
          : null;
        picked = keptDraft.picked;
        variety = keptDraft.variety ?? "";
        plantId = keptDraft.plantId ?? "";
        plantMadeFor = keptDraft.plantMadeFor ?? "";
        quantity = keptDraft.quantity ?? 1;
        sownAs = keptDraft.sownAs ?? "Counted";
        packetShare = keptDraft.packetShare ?? "Whole";
        packetCount = keptDraft.packetCount ?? 1;
        aboutSeeds = keptDraft.aboutSeeds ?? 200;
        grams = keptDraft.grams ?? "";
        packetSays = keptDraft.packetSays ?? "";
        leaveOverdrawUnmeasured = false;
        purpose = keptDraft.purpose ?? "ForSale";
        containerKind = keptDraft.containerKind ?? "Tray";
        trays = keptDraft.trays ?? 1;
        traysChosen = keptDraft.traysChosen ?? false;
        moduleTrays = keptDraft.moduleTrays ?? false;
        customCellSize = keptDraft.customCellSize ?? null;
        cellsPerTray = keptDraft.cellsPerTray ?? null;
        source = keptDraft.source ?? "SeedLot";
        cuttingsMode = Boolean(keptDraft.cuttingsMode);
        alreadyGrowingMode = Boolean(keptDraft.alreadyGrowingMode);
        startingStage =
          keptDraft.startingStage === "Germinated" ||
          keptDraft.startingStage === "PottedOn" ||
          keptDraft.startingStage === "Ready"
            ? keptDraft.startingStage
            : "PottedOn";
        newSupplier = keptDraft.newSupplier ?? "";
        newPassport = keptDraft.newPassport ?? "";
        newOther = keptDraft.newOther ?? "";
        sourceReference = keptDraft.sourceReference ?? "";
        sowBy = keptDraft.sowBy ?? "";
        originCountry = keptDraft.originCountry ?? homeCountry();
        otherCountry = Boolean(keptDraft.otherCountry);
        cost = keptDraft.cost ?? "";
        costNothing = Boolean(keptDraft.costNothing);
        newMother = keptDraft.newMother ?? "";
        packet = keptDraft.packet ?? null;
        fromPhoto = keptDraft.fromPhoto ? { ...keptDraft.fromPhoto } : {};
        madeSeed = Boolean(keptDraft.madeSeed);
        seedPassport = keptDraft.seedPassport ?? null;

        startDateUnknown = Boolean(
          alreadyGrowingMode && keptDraft.startDateUnknown,
        );
        if (alreadyGrowingMode) {
          if (startDateUnknown) {
            startedOn = "";
            startedOnChosen = true;
          } else if (keptDraft.startedOnChosen && keptDraft.startedOn) {
            startedOn = keptDraft.startedOn;
            startedOnChosen = true;
          } else {
            startedOn = "";
            startedOnChosen = false;
          }
        } else if (keptDraft.startedOnChosen && keptDraft.startedOn) {
          startedOn = keptDraft.startedOn;
          startedOnChosen = true;
        } else {
          startedOn = isoDay(new Date());
          startedOnChosen = false;
        }

        if (keptDraft.potSizeId && containerKind !== "Tray") {
          if (potSizes.some((size) => size.id === keptDraft.potSizeId)) {
            potSizeId = keptDraft.potSizeId;
          } else {
            potSizeId = "";
            warnings.push(dw.potSizeUnavailable);
          }
        } else {
          potSizeId = "";
        }

        if (keptDraft.locationId) {
          if (places.some((place) => place.id === keptDraft.locationId)) {
            locationId = keptDraft.locationId;
          } else {
            locationId = "";
            warnings.push(dw.placeUnavailable);
          }
        } else {
          locationId = "";
        }

        if (keptDraft.chosenStock) {
          if (singleStockItem) {
            chosenStock = {
              id: singleStockItem.id,
              description: singleStockItem.description,
              plantId: singleStockItem.plantId ?? null,
              unit: singleStockItem.unit,
              remainingAmount: Number(singleStockItem.remainingAmount),
              remainingUncertain: singleStockItem.remainingUncertain,
              seedsPerPacket:
                singleStockItem.seedsPerPacket != null
                  ? Number(singleStockItem.seedsPerPacket)
                  : null,
              packetSays: singleStockItem.packetSays ?? null,
              supplierId: singleStockItem.supplierId ?? null,
              sourceReference: singleStockItem.sourceReference ?? null,
              sowBy: singleStockItem.sowBy ?? null,
              originCountry: singleStockItem.originCountry,
              hasValidPassport: singleStockItem.hasValidPassport,
              ownSavedSeed: singleStockItem.ownSavedSeed,
            };
            source = "SeedLot";
            supplierId =
              singleStockItem.supplierId ?? keptDraft.supplierId ?? "";
            const liveUsed = sowingUsedAmount({
              unit: singleStockItem.unit,
              sownAs,
              packetShare,
              packetCount,
              quantity,
              aboutSeeds,
              grams,
              seedsPerPacket: chosenStock.seedsPerPacket,
            });
            if (
              liveUsed !== null &&
              liveUsed > Number(singleStockItem.remainingAmount)
            ) {
              warnings.push(dw.lessSeedLeft);
              if (targetStage > 2) {
                targetStage = 2;
              }
            }
            if (!picked) {
              const hint = cleanInvoiceDescriptionForPlantSearch(
                singleStockItem.description,
              );
              if (hint) {
                searchFor = hint;
                searchSeed += 1;
              }
            }
          } else {
            chosenStock = null;
            originTab = "seed-stock";
            returnToChooseOrigin = true;
            warnings.push(
              i18n.t(dw.seedPacketGone, {
                description: keptDraft.chosenStock.description,
              }),
            );
          }
        } else if (keptDraft.chosenInvoiceLine) {
          const targetLineId = keptDraft.chosenInvoiceLine.purchaseLineId;
          let liveLine: StartableInvoiceLine | null = null;
          if (canUsePurchases) {
            for (const purchase of purchases) {
              if (!purchase || purchase.voided) continue;
              const found = purchase.lines.find(
                (line) =>
                  line.id === targetLineId &&
                  line.kind === "Plants" &&
                  !line.notForNursery,
              );
              if (found) {
                const rawQty = Number(found.quantity);
                liveLine = {
                  purchaseId: purchase.id,
                  purchaseLineId: found.id,
                  supplierId: purchase.supplierId,
                  supplierName: purchase.supplierName,
                  purchasedOn: purchase.purchasedOn,
                  reference: purchase.reference ?? null,
                  description: found.description,
                  quantity:
                    Number.isFinite(rawQty) && rawQty > 0
                      ? Math.round(rawQty)
                      : 1,
                  kind: "Plants",
                  batchCount: Number(found.batchCount ?? 0),
                  seedStockId: null,
                };
                break;
              }
            }
          }
          if (liveLine) {
            const today = isoDay(new Date());
            chosenInvoiceLine = {
              purchaseLineId: liveLine.purchaseLineId,
              supplierId: liveLine.supplierId,
              supplierName: liveLine.supplierName,
              receivedOn: liveLine.purchasedOn,
              description: liveLine.description,
              quantity: liveLine.quantity,
              reference: liveLine.reference,
            };
            source = "BoughtIn";
            supplierId = liveLine.supplierId;
            if (!keptDraft.startedOnChosen) {
              startedOn =
                liveLine.purchasedOn && liveLine.purchasedOn <= today
                  ? liveLine.purchasedOn
                  : today;
            }
            if (!picked) {
              searchFor = cleanInvoiceDescriptionForPlantSearch(
                liveLine.description,
              );
              searchSeed += 1;
            }
          } else {
            chosenInvoiceLine = null;
            originTab = canUsePurchases ? "invoice" : null;
            returnToChooseOrigin = true;
            warnings.push(
              i18n.t(dw.invoiceItemGone, {
                description: keptDraft.chosenInvoiceLine.description,
              }),
            );
          }
        }

        if (!chosenInvoiceLine && !chosenStock) {
          if (keptDraft.supplierId) {
            if (suppliers.some((item) => item.id === keptDraft.supplierId)) {
              supplierId = keptDraft.supplierId;
            } else {
              supplierId = "";
              warnings.push(dw.supplierGone);
            }
          } else {
            supplierId = "";
          }
        }

        if (picked?.kind === "plant" && plantId) {
          if (!plants.some((item) => item.id === plantId)) {
            picked = null;
            plantId = "";
            returnToChooseOrigin = true;
            warnings.push(dw.plantGone);
          }
        } else if (picked?.kind === "species") {
          const speciesId = picked.id;
          void api
            .GET("/api/species/{id}/details", {
              params: { path: { id: speciesId } },
            })
            .then(({ data, response }) => {
              if (response.ok && data) details = data;
            })
            .catch(() => {});
        }

        if (
          restoredMothers !== null &&
          keptDraft.motherId &&
          source === "Cuttings" &&
          plantId
        ) {
          mothers = restoredMothers;
          mothersLoadedForPlantId = plantId;
          mothersFailed = false;
          pendingRestoredMotherId = "";
          if (restoredMothers.some((m) => m.id === keptDraft.motherId)) {
            motherId = keptDraft.motherId;
          } else {
            motherId = "";
            warnings.push(dw.motherGone);
          }
        } else if (keptDraft.motherId && source === "Cuttings" && plantId) {
          pendingRestoredMotherId = keptDraft.motherId;
        }

        if (
          Array.isArray(keptDraft.photoKinds) &&
          keptDraft.photoKinds.length > 0
        ) {
          const labels = keptDraft.photoKinds.map(
            (kind) =>
              photoChoices.find((choice) => choice.kind === kind)?.label ??
              kind,
          );
          warnings.push(
            labels.length === 1
              ? i18n.t(dw.photoNotKeptOne, {
                  label: i18n.inSentence(labels[0]),
                })
              : i18n.t(dw.photoNotKeptMany, {
                  labels: formatFailedLookupList(
                    labels.map((label) => i18n.inSentence(label)),
                  ),
                }),
          );
        }

        stage = returnToChooseOrigin ? 1 : targetStage;
        batchHistory.start(stage, false);
        draftRestored = true;
        draftWarnings = warnings;
        await tick();
      } finally {
        restoringDraft = false;
      }
    }
  }

  onMount(() =>
    attempt(async () => {
      await loadOrigins();

      if (prefill?.seedStockId) {
        const live = activeSeedStock.find((s) => s.id === prefill.seedStockId);
        applyStock({
          id: prefill.seedStockId,
          description: live?.description ?? prefill.description,
          plantId: live?.plantId ?? prefill.plantId ?? null,
          unit: live?.unit ?? prefill.unit ?? "Packets",
          remainingAmount: Number(
            live?.remainingAmount ?? prefill.remainingAmount ?? 1,
          ),
          remainingUncertain:
            live?.remainingUncertain ?? prefill.remainingUncertain ?? false,
          seedsPerPacket:
            live?.seedsPerPacket != null
              ? Number(live.seedsPerPacket)
              : (prefill.seedsPerPacket ?? null),
          packetSays: live?.packetSays ?? prefill.packetSays ?? null,
          supplierId: live?.supplierId ?? (prefill.supplierId || null),
          sourceReference:
            live?.sourceReference ?? prefill.sourceReference ?? null,
          sowBy: live?.sowBy ?? prefill.sowBy ?? null,
          originCountry:
            live?.originCountry ?? prefill.originCountry ?? homeCountry(),
          hasValidPassport:
            live?.hasValidPassport ?? prefill.hasValidPassport ?? false,
          ownSavedSeed: live?.ownSavedSeed ?? prefill.ownSavedSeed ?? false,
        });
      } else if (
        prefill?.plantId &&
        !prefill.purchaseLineId &&
        !prefill.supplierId
      ) {
        const match = plants.find((p) => p.id === prefill.plantId);
        source = prefill.source ?? "SeedLot";
        if (match) {
          picked = {
            kind: "plant",
            id: match.id,
            commonName: match.commonName,
            variety: match.variety ?? null,
            botanicalName: match.botanicalName ?? null,
            photoUrl: match.hasPhoto ? plantThumbUrl(match.id) : null,
          };
          plantId = match.id;
          goTo(2);
        } else if (prefill.description) {
          searchFor = prefill.description;
          searchSeed += 1;
        }
      } else if (prefill) {
        source = prefill.source ?? "BoughtIn";
        supplierId = prefill.supplierId;

        // Seed is sown when it's sown, often weeks after it was bought, and a line's quantity is a number of packets.
        if (source === "SeedLot") {
          if (prefill.receivedOn && startedOn < prefill.receivedOn) {
            startedOn = prefill.receivedOn;
          }
        } else {
          originCountry = "";
          startedOn =
            prefill.receivedOn && prefill.receivedOn <= startedOn
              ? prefill.receivedOn
              : startedOn;
          quantity = prefill.quantity;
        }
      }
    }, setProblem),
  );

  onMount(() => onStepChange(stepped));

  $effect(() => {
    if (
      !originsLoaded ||
      restoringDraft ||
      draftLoadProblem ||
      prefill ||
      embedded ||
      initialOrigin ||
      !userId
    ) {
      return;
    }
    if (picked || chosenStock || chosenInvoiceLine) {
      saveDraft();
    }
  });

  onDestroy(() => {
    for (const photo of Object.values(photos)) {
      URL.revokeObjectURL(photo.url);
    }
  });

  function pick(choice: PickedPlant) {
    void pickAsync(choice);
  }

  async function pickAsync(choice: PickedPlant) {
    if (pending) {
      const samePlant = choice.kind === "plant" && choice.id === plantId;
      if (!samePlant) {
        const resolved = await resolvePendingBeforeSwitch();
        if (!resolved || !screenWork.isOpen()) {
          return;
        }
      }
    }
    problem = "";
    picked = choice;
    details = null;
    plantId = choice.kind === "plant" ? choice.id : "";

    if (choice.kind === "species" && packet?.variety && !variety.trim()) {
      variety = packet.variety;
      fromPhoto.variety = true;
    }

    if (choice.kind === "species") {
      void attempt(
        async () => {
          const { data, response } = await api.GET(
            "/api/species/{id}/details",
            {
              params: { path: { id: choice.id } },
            },
          );
          if (response.ok) {
            details = data ?? null;
          }
        },
        () => {
          // Optional species summary; batch creation still works without it.
        },
      );
    }

    if (choice.kind !== "species") {
      goTo(2);
    }
  }

  // Each step is a step in the browser's history, so the phone's Back button goes back a step,
  // keeping what was entered, rather than leaving New batch.
  function goTo(next: number) {
    if (next === stages.length) {
      editingFromCheck = false;
    }
    stage = next;
    batchHistory.push(next);
    void focusHeading();
  }

  function jumpBackTo(target: number) {
    if (target < 1 || target === stage) return;
    if (target > stage) {
      if (target === stages.length && editingFromCheck) {
        void returnToCheck();
      }
      return;
    }
    problem = "";
    const previous = stage;
    const mode = batchHistory.jumpTo(target, previous);
    if (mode !== "history") {
      stage = target;
    }
    if (target === 1 && picked?.kind !== "species") {
      picked = null;
    }
    void focusHeading();
  }

  function stepped() {
    const kept = batchHistory.readStep(1);

    if (kept === stages.length) {
      editingFromCheck = false;
    }

    if (kept < stage) {
      stage = kept;

      if (stage === 1 && picked?.kind !== "species") {
        picked = null;
      }
    } else {
      stage = kept;
    }

    void focusHeading();
  }

  function back() {
    problem = "";

    if (stage > 1) {
      const target =
        stage === 4 && chosenStock && whereFromDone ? 2 : stage - 1;
      const mode = batchHistory.back(target);
      if (mode !== "history") {
        stage = target;
        if (target === 1 && picked?.kind !== "species") {
          picked = null;
        }
      }
      void focusHeading();
    } else if (picked) {
      picked = null;
      clearDraft();
    } else {
      clearDraft();
      onCancel();
    }
  }

  const chosenSupplier = $derived(
    suppliers.find((item) => item.id === supplierId),
  );

  async function reloadSuppliers() {
    try {
      const { data, response } = await api.GET("/api/suppliers");
      if (response.ok && data !== undefined) {
        suppliers = data;
        suppliersOk = true;
        suppliersFailed = false;
      } else {
        suppliersFailed = true;
        problem = i18n.m.work.startBatch.suppliersRefreshFailed;
      }
    } catch {
      suppliersFailed = true;
      problem = i18n.m.work.startBatch.suppliersRefreshFailed;
    }
  }

  async function validateCurrentStep(): Promise<boolean> {
    problem = "";

    // A new mother plant typed in but not added yet is added now, rather than left behind.
    if (
      stage === 3 &&
      source === "Cuttings" &&
      isOn("MotherPlants") &&
      plantId &&
      !motherId &&
      newMother.trim()
    ) {
      await addMother();

      if (!motherId) {
        return false;
      }
    }

    // A supplier typed in but not added would be lost: say so rather than carry on without them.
    if (
      stage === 3 &&
      source !== "Cuttings" &&
      !supplierId &&
      newSupplier.trim()
    ) {
      problem = i18n.t(i18n.m.work.startBatch.pressAddSupplierFirst, {
        name: newSupplier.trim(),
      });
      return false;
    }

    if (stage === 3 && costProblem) {
      costChecked = true;
      costBox?.focus();
      return false;
    }

    return true;
  }

  async function next() {
    if (!(await validateCurrentStep())) {
      return;
    }

    if (stage === 2 && chosenStock && whereFromDone) {
      // Where from? is already known from seed stock; still editable via Change on the check step.
      goTo(4);
      return;
    }

    goTo(stage + 1);
  }

  async function returnToCheck() {
    if (!(await validateCurrentStep())) {
      return;
    }
    if (!picked || !sowingReady || !whereFromDone || costProblem) {
      return;
    }
    goTo(stages.length);
  }

  // Jump directly to the chosen step inside New batch without ever overshooting browser history.
  function change(target: number) {
    editingFromCheck = true;
    jumpBackTo(target);
  }

  // Cuttings taken here cost nothing to buy, and a batch from a purchase or seed stock takes its cost from there.
  const asksCost = $derived(
    isOn("Costs") &&
      source !== "Cuttings" &&
      !linkedPurchaseLineId &&
      !chosenStock,
  );
  const paid = $derived(
    !asksCost ? null : costNothing ? 0 : cost.trim() ? readMoney(cost) : null,
  );
  const costProblem = $derived(
    asksCost && !costNothing && cost.trim() !== "" && paid === null,
  );
  const showCostProblem = $derived(costProblem && costChecked);
  // One bought-in plant is "it", not "all 1 of them".
  const onePlant = $derived(source === "BoughtIn" && quantity === 1);

  const step2BlockedReason = $derived.by(() => {
    if (sowingReady) return "";
    const b = i18n.m.work.startBatch.step2Blocked;
    if (counting && (quantity < 1 || invalidQuantity != null)) {
      return b.quantity;
    }
    if (!counting && sownAs === "Grams" && !(Number(grams) > 0)) {
      return b.grams;
    }
    if (
      !counting &&
      sownAs === "About" &&
      (aboutSeeds < 1 || invalidAboutSeeds != null)
    ) {
      return b.about;
    }
    if (invalidPacketCount != null) {
      return b.packets;
    }
    if (usedExceedsRemaining && !leaveOverdrawUnmeasured) {
      return b.overdraw;
    }
    if (containerKind === "Tray" && !layoutComplete) {
      return b.layout;
    }
    return b.generic;
  });

  const startDateReady = $derived(
    !alreadyGrowingMode || Boolean(startedOn || startDateUnknown),
  );

  const step3BlockedReason = $derived.by(() => {
    if (whereFromDone) return "";
    const b = i18n.m.work.startBatch.step3Blocked;
    if (!startDateReady) {
      return b.startDate;
    }
    const missingSupplier = source === "BoughtIn" && !supplierId;
    const missingOrigin = originCountry.trim().length !== 2;
    if (missingSupplier && missingOrigin) {
      return b.supplierAndOrigin;
    }
    if (missingSupplier) {
      return b.supplier;
    }
    if (source === "BoughtIn") {
      return b.boughtInOrigin;
    }
    return b.origin;
  });

  const startBlockedReason = $derived.by(() => {
    if (busy) return "";
    const b = i18n.m.work.startBatch.startBlocked;
    if (!picked) return b.plant;
    if (!sowingReady) return step2BlockedReason;
    if (!whereFromDone) return step3BlockedReason;
    if (costProblem) {
      return b.cost;
    }
    if (passportIncomplete) {
      return b.passport;
    }
    return "";
  });

  // The answers on "Where from?" must be complete, even if the browser's Forward skipped past it.
  const whereFromDone = $derived(
    originCountry.trim().length === 2 &&
      (source !== "BoughtIn" || !!supplierId) &&
      startDateReady,
  );

  const canReturnToCheck = $derived(
    editingFromCheck &&
      stage > 1 &&
      stage < stages.length &&
      Boolean(picked) &&
      sowingReady &&
      whereFromDone &&
      !costProblem,
  );

  /** Everything about to be recorded, each with the step that changes it. */
  const summary = $derived.by(() => {
    const sm = i18n.m.work.startBatch.summary;
    const supplier =
      suppliers.find((item) => item.id === supplierId)?.name ??
      (chosenInvoiceLine?.supplierId === supplierId
        ? chosenInvoiceLine.supplierName
        : undefined);
    const country =
      originCountries.find((item) => item.code === originCountry)?.name ??
      originCountry;
    const potSize =
      containerKind === "Tray"
        ? undefined
        : potSizes.find((item) => item.id === potSizeId)?.name;
    const photoCount = Object.keys(photos).length;
    const rows: {
      name: string;
      value: string;
      stage: number;
      field?: string;
    }[] = [
      { name: sm.plant, value: chosenName, stage: 1 },
      {
        name: counting ? sm.howMany : sm.seedSown,
        // Module trays with a count lead with the cells used, as the tray's page will: "210 cells used in 2½ module
        // trays of 104".
        value:
          containerKind === "Tray" &&
          counting &&
          cellsPerTray != null &&
          quantity <= Math.floor(trays * cellsPerTray)
            ? `${trayLayoutText(trays, cellsPerTray, quantity)}${potSize ? `, ${potSize}` : ""}`
            : `${counting ? (i18n.locale === "en" ? quantity : formatNumber(quantity, i18n.locale)) : sowing}, ${
                (containerKind === "Tray"
                  ? trayLayoutInLower(trays, cellsPerTray)
                  : null) ??
                i18n.m.work.startBatch.inContainerKind[containerKind]
              }${potSize ? `, ${potSize}` : ""}`,
        stage: 2,
        field: !seed
          ? undefined
          : sownAs === "About"
            ? "aboutSeeds"
            : sownAs === "Packet"
              ? "packetSays"
              : undefined,
      },
      {
        name:
          alreadyGrowingMode && startDateUnknown
            ? sm.startDate
            : started[source],
        value:
          alreadyGrowingMode && startDateUnknown
            ? sm.notKnownToday
            : startedOn
              ? dayWordsLower(startedOn)
              : sm.notChosenYet,
        stage: 3,
      },
      ...(alreadyGrowingMode
        ? [
            {
              name: sm.stage,
              value:
                existingStageOptions.find(
                  (item) => item.stage === startingStage,
                )?.label ?? startingStage,
              stage: 2,
            },
          ]
        : []),
      ...(purpose !== "ForSale"
        ? [
            {
              name: sm.purpose,
              value: batchPurposeLabel(purpose),
              stage: 2,
            },
          ]
        : []),
    ];

    if (source !== "Cuttings") {
      rows.push({
        name: sm.supplier,
        value: supplier ?? i18n.m.work.startBatch.notListed,
        stage: 3,
        field: "supplier",
      });
      if (chosenInvoiceLine) {
        rows.push({
          name: sm.invoice,
          value: chosenInvoiceLine.reference
            ? `${chosenInvoiceLine.reference} · ${chosenInvoiceLine.description}`
            : chosenInvoiceLine.description,
          stage: 1,
        });
      }
      if (sourceReference.trim()) {
        rows.push({
          name: sm.lotOrReference,
          value: sourceReference.trim(),
          stage: 3,
          field: "sourceReference",
        });
      }

      if (source === "SeedLot" && sowBy) {
        rows.push({
          name: sm.sowBy,
          value: sowByWords(sowBy),
          stage: 3,
          field: "sowBy",
        });
      }
    }

    rows.push(
      ...(source === "Cuttings" && motherId
        ? [
            {
              name: sm.takenFrom,
              value:
                mothers.find((item) => item.id === motherId)?.name ??
                sm.motherPlantFallback,
              stage: 3,
            },
          ]
        : []),
      ...(asksCost
        ? [
            {
              name: seed
                ? sm.seedCost
                : onePlant
                  ? sm.onePlantCost
                  : sm.manyPlantsCost,
              value:
                paid === 0
                  ? sm.costNothing
                  : costProblem
                    ? i18n.t(sm.costInvalidValue, { value: cost.trim() })
                    : paid === null
                      ? sm.costNotAdded
                      : money(paid),
              stage: 3,
              field: costFromPhoto && !costProblem ? "cost" : undefined,
            },
          ]
        : []),
      { name: sm.originCountry, value: country, stage: 3 },
      {
        name: sm.photos,
        value:
          photoCount === 0
            ? sm.photosNone
            : formatNumber(photoCount, i18n.locale),
        stage: 4,
      },
      {
        name: sm.place,
        value:
          places.find((item) => item.id === locationId)?.label ??
          i18n.m.work.startBatch.notSet,
        stage: 5,
      },
    );

    return rows;
  });

  const addSupplier = () =>
    attempt(async () => {
      const name = newSupplier.trim();
      const { data, response } = await api.POST("/api/suppliers", {
        body: {
          name,
          contactName: null,
          phone: null,
          email: null,
          address: null,
          accountReference: null,
          supplies: null,
          typicalLeadTimeDays: null,
          passportRegistrationNumber: newPassport.trim() || null,
          notes: null,
          otherRegistrations: newOther.trim() || null,
        },
      });

      if (data) {
        const listRes = await api.GET("/api/suppliers").catch(() => null);
        if (listRes?.response.ok && listRes.data) {
          suppliers = listRes.data;
          suppliersOk = true;
          suppliersFailed = false;
        } else {
          suppliersFailed = true;
          suppliers = [
            ...suppliers.filter((s) => s.id !== data.id),
            {
              id: data.id,
              name,
              contactName: null,
              phone: null,
              email: null,
              address: null,
              accountReference: null,
              supplies: null,
              typicalLeadTimeDays: null,
              passportRegistrationNumber: newPassport.trim() || null,
              otherRegistrations: newOther.trim() || null,
              notes: null,
              archived: false,
              hasLogo: false,
              purchaseCount: 0,
            },
          ];
        }
        supplierId = data.id;
        newSupplier = "";
        newPassport = "";
        newOther = "";
        problem = "";
      } else {
        problem =
          response.status === 409
            ? i18n.m.work.startBatch.supplierAlreadyListed
            : i18n.m.work.startBatch.supplierNameRequired;
      }
    }, setProblem);

  async function choosePhoto(event: Event, kind: PhotoKind) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const blob = await shrinkPhoto(file);
    const previous = photos[kind];

    if (previous) {
      URL.revokeObjectURL(previous.url);
    }

    photos[kind] = { blob, url: URL.createObjectURL(blob) };
    input.value = "";
  }

  /** Adds the plant only now, so abandoning the steps leaves nothing behind. */
  async function resolvePlant(): Promise<string | null> {
    const madeFor =
      picked?.kind === "species" ? `${picked.id}|${variety.trim()}` : "";

    if (
      !picked ||
      picked.kind === "plant" ||
      (plantId && plantMadeFor === madeFor)
    ) {
      return plantId;
    }

    if (picked.kind === "species") {
      const { data, response } = await api.POST("/api/plants/from-species", {
        body: {
          speciesId: picked.id,
          variety: optional(variety),
          botanicalName:
            formatSpeciesBotanical(picked.scientificName, picked.rank) || null,
          category: null,
          position: details?.suggestedPosition ?? null,
          watering: details?.suggestedWatering ?? null,
          hardiness: details?.suggestedHardiness ?? null,
          xylellaHost: null,
          protectedVariety: false,
          prices: [],
        },
      });

      if (!data) {
        problem =
          response.status === 409
            ? i18n.m.work.startBatch.plantErrors.archived
            : i18n.m.work.startBatch.plantErrors.addSpeciesFailed;
      }

      return data?.id ?? null;
    }

    const { data, response } = await api.POST("/api/plants", {
      body: {
        commonName: picked.commonName,
        variety: picked.variety,
        botanicalName: picked.botanicalName,
        category: null,
        position: null,
        watering: null,
        hardiness: null,
        xylellaHost: null,
        protectedVariety: false,
        prices: [],
      },
    });

    if (!data) {
      problem =
        response.status === 409
          ? i18n.m.work.startBatch.plantErrors.alreadyOnList
          : i18n.m.work.startBatch.plantErrors.checkName;
    }

    return data?.id ?? null;
  }

  async function sendPhotos(
    batchId: string,
    savedPlantId: string,
    owner: string | null,
    containerId: string | null,
    trayLabel: string | null,
  ) {
    let failed = 0;
    let signedOut = false;

    const keepBatchPhoto = (
      kind: Schemas["BatchPhotoKind"],
      blob: Blob,
      message: string,
    ) => {
      const added = addPendingPhoto({
        owner,
        batchId,
        containerId,
        trayLabel,
        kind,
        blob,
      });
      updatePendingPhoto(added.id, { problem: message });
    };

    for (const [kind, photo] of Object.entries(photos)) {
      // With batch photos turned off only the plant's own picture is kept.
      if (kind !== "Plant" && !isOn("BatchPhotos")) {
        continue;
      }

      const at = containerId ? `&containerId=${containerId}` : "";
      const address =
        kind === "Plant"
          ? `/api/plants/${savedPlantId}/photo`
          : `/api/batches/${batchId}/photos?kind=${kind}${at}`;

      try {
        const response = await withTimeout(photoTimeoutMs, (signal) =>
          fetch(address, {
            method: kind === "Plant" ? "PUT" : "POST",
            headers: owner ? { "X-Expected-Actor": owner } : undefined,
            body: photo.blob,
            signal,
          }),
        );

        let problemCode: string | null = null;
        if (response.status === 409) {
          try {
            const body = (await response.json()) as { problem?: string };
            problemCode = body.problem ?? null;
          } catch {
            problemCode = null;
          }
        }

        if (response.ok) {
          continue;
        }

        failed += 1;
        if (response.status === 401 || problemCode === "actor_mismatch") {
          signedOut = true;
          if (kind !== "Plant") {
            keepBatchPhoto(
              kind as Schemas["BatchPhotoKind"],
              photo.blob,
              i18n.m.work.startBatch.photoErrors.signedOut,
            );
          }
        } else if (
          kind !== "Plant" &&
          response.status !== 413 &&
          response.status !== 415
        ) {
          keepBatchPhoto(
            kind as Schemas["BatchPhotoKind"],
            photo.blob,
            i18n.m.work.startBatch.photoErrors.offline,
          );
        }
      } catch {
        failed += 1;
        if (kind !== "Plant") {
          keepBatchPhoto(
            kind as Schemas["BatchPhotoKind"],
            photo.blob,
            i18n.m.work.startBatch.photoErrors.offline,
          );
        }
      }
    }

    if (signedOut) {
      window.dispatchEvent(new Event(sessionEnded));
    }

    return failed;
  }

  const screenWork = useScreenWork();
  let alreadySaved = $state<{
    message: string;
    labelCode: string | null;
    /** This very batch was saved, so another only starts when someone asks for a separate one. */
    sameBatch?: boolean;
  } | null>(null);

  const loadRecentActions = async () => {
    const res = await withTimeout(lookupTimeoutMs, (signal) =>
      api.GET("/api/events/recent", {
        params: { query: { limit: 50 } },
        signal,
      }),
    );
    return res.response.ok ? res.data : null;
  };

  /** Looks up an unresolved earlier draft before switching plants so we never silently start a duplicate. */
  async function resolvePendingBeforeSwitch(): Promise<boolean> {
    if (!pending) {
      return true;
    }
    const oldId = pending.body.eventId;
    const owner = activeOwner();
    const lookup = await findRecentBatchByEvent(oldId, loadRecentActions);
    if (lookup.status === "found") {
      clearPendingEventId(owner, oldId);
      pending = null;
      alreadySaved = {
        message: lookup.batch.labelCode
          ? i18n.t(i18n.m.work.startBatch.earlierBatchSavedCode, {
              code: lookup.batch.labelCode,
            })
          : i18n.m.work.startBatch.earlierBatchSavedPlain,
        labelCode: lookup.batch.labelCode ?? null,
      };
      return true;
    }
    if (lookup.status === "notFound") {
      clearPendingEventId(owner, oldId);
      pending = null;
      return true;
    }
    problem = i18n.m.work.startBatch.earlierBatchCheckFailed;
    return false;
  }

  const start = () =>
    attempt(async () => {
      busy = true;
      alreadySaved = null;

      try {
        const savedPlantId = await resolvePlant();

        if (!savedPlantId || !screenWork.isOpen()) {
          return;
        }

        plantId = savedPlantId;
        plantMadeFor =
          picked?.kind === "species" ? `${picked.id}|${variety.trim()}` : "";
        const base = work.startBatch(
          {
            plantId: savedPlantId,
            quantity: counting ? quantity : 0,
            sownAs: seed ? sownAs : null,
            sownAmount: !seed
              ? null
              : sownAs === "About"
                ? aboutSeeds
                : sownAs === "Grams"
                  ? Number(grams)
                  : sownAs === "Packet" &&
                      packetShare === "Whole" &&
                      packetCount > 1
                    ? packetCount
                    : null,
            packetShare: seed && sownAs === "Packet" ? packetShare : null,
            packetSays:
              seed && sownAs === "Packet" ? packetSays.trim() || null : null,
            source,
            sourceReference:
              source === "Cuttings" ? null : optional(sourceReference),
            supplierId: source === "Cuttings" ? null : supplierId || null,
            parentBatchId: null,
            motherPlant: null,
            motherPlantId: source === "Cuttings" && motherId ? motherId : null,
            originCountry,
            containerKind,
            ...layoutForRequest(containerKind, trays, cellsPerTray),
            locationId: locationId || null,
            potSizeId: containerKind === "Tray" ? null : potSizeId || null,
            purchaseLineId: chosenStock
              ? null
              : (chosenInvoiceLine?.purchaseLineId ??
                prefill?.purchaseLineId ??
                null),
            seedStockId: chosenStock?.id ?? null,
            seedStockUsed:
              chosenStock && !usedExceedsRemaining ? usedFromStock : null,
            leaveSeedStockUnmeasured: Boolean(
              chosenStock &&
              (usedFromStock === null ||
                (usedExceedsRemaining && leaveOverdrawUnmeasured)),
            ),
            sowBy: source === "SeedLot" && sowBy ? sowBy : null,
            // Nought is taken as it costing nothing.
            costAmount: paid ? paid : null,
            costNothing: paid === 0,
            seedPassport: showSeedPassport ? seedPassport : null,
            purpose,
            ...(alreadyGrowingMode ? { startingStage, startDateUnknown } : {}),
          } as never,
          alreadyGrowingMode && startDateUnknown
            ? new Date().toISOString()
            : momentOn(startedOn),
        );
        const owner = activeOwner();
        const batchKey = stableBatchKey(
          base,
          alreadyGrowingMode && startDateUnknown ? "unknown" : startedOn,
        );
        const prepared = preparePendingRequest(owner, batchKey, base, pending, {
          keepDraft: true,
        });
        pending = prepared.request;
        saveDraft();
        let outcome = await submit(pending, owner ?? undefined);
        if (
          screenWork.isOpen() &&
          (outcome.kind === "serverError" || outcome.kind === "unreachable")
        ) {
          const confirmed = await confirmFromRecent(
            pending.body.eventId,
            loadRecentActions,
          );
          if (confirmed) {
            outcome = confirmed;
          }
        }
        if (
          screenWork.isOpen() &&
          outcome.kind === "refused" &&
          outcome.problem === "IdInUse"
        ) {
          const lookup = await findRecentBatchByEvent(
            pending.body.eventId,
            loadRecentActions,
          );
          if (lookup.status === "found") {
            clearPendingEventId(owner, pending.body.eventId);
            pending = null;
            clearDraft();
            problem = "";
            alreadySaved = {
              message: alreadySavedBatchMessage(lookup.batch),
              labelCode: lookup.batch.labelCode ?? null,
              sameBatch: true,
            };
            return;
          }
          if (lookup.status === "notFound") {
            clearPendingEventId(owner, pending.body.eventId);
            pending = null;
            clearDraft();
            problem = "";
            alreadySaved = {
              message: i18n.m.work.startBatch.alreadySavedProduction,
              labelCode: null,
              sameBatch: true,
            };
            return;
          }
          problem = i18n.m.work.startBatch.alreadySavedUncertain;
          return;
        }
        const cleared = finishPendingRequest(
          owner,
          batchKey,
          outcome,
          prepared.wasAttempted,
          pending.body.eventId,
        );
        if (cleared) {
          const answeredId = pending.body.eventId;
          pending = null;
          if (outcome.kind === "stored") {
            // Even after leaving this screen, or coming back would offer a batch that's already saved.
            clearSentStartBatchDraft(userId, answeredId);
          } else if (screenWork.isOpen()) {
            saveDraft();
          }
        }

        if (!screenWork.isOpen()) {
          return;
        }

        if (outcome.kind !== "stored") {
          problem = outcomeProblem(outcome);
          return;
        }

        rememberStartDefaults(
          locationId,
          containerKind === "Tray" ? "" : potSizeId,
        );
        clearDraft();

        const failed = outcome.batchId
          ? await sendPhotos(
              outcome.batchId,
              savedPlantId,
              owner,
              outcome.containerId ?? null,
              outcome.labelCode ?? null,
            )
          : Object.keys(photos).length;

        if (!screenWork.isOpen()) {
          return;
        }

        const m = i18n.m.work.startBatch;
        const code = outcome.labelCode ?? "";
        const qtyText =
          i18n.locale === "en"
            ? String(quantity)
            : formatNumber(quantity, i18n.locale);
        const doneMessage = counting
          ? failed > 0
            ? i18n.plural(m.doneCountedPhotosFailed, failed, {
                quantity: qtyText,
                plant: chosenName,
                code,
              })
            : i18n.t(m.doneCounted, {
                quantity: qtyText,
                plant: chosenName,
                code,
              })
          : sownAs !== "Unknown" && sowing
            ? failed > 0
              ? i18n.plural(m.doneFromSowingPhotosFailed, failed, {
                  plant: chosenName,
                  sowing,
                  code,
                })
              : i18n.t(m.doneFromSowing, { plant: chosenName, sowing, code })
            : failed > 0
              ? i18n.plural(m.doneFromSeedPhotosFailed, failed, {
                  plant: chosenName,
                  code,
                })
              : i18n.t(m.doneFromSeed, { plant: chosenName, code });

        if (source !== "BoughtIn") rememberHomeCountry(originCountry);
        onDone(
          doneMessage,
          outcome.eventId,
          outcome.labelCode,
          outcome.batchId ?? undefined,
        );
      } finally {
        busy = false;
      }
    }, setProblem);
</script>

{#snippet tag(field: string)}
  {#if fromPhoto[field]}<span class="pill read-tag">
      {i18n.m.work.startBatch.readFromPhotoTag}
    </span>{/if}
{/snippet}

<!-- On the last step the finishing bar says what went wrong, beside the button that was pressed. -->
<ActionFrame
  title={stages[stage - 1]}
  problem={stage === stages.length ? "" : problem}
  onCancel={back}
  {embedded}
  hideBack={stage > 1}
  {busy}
>
  <WizardSteps
    steps={stages}
    current={stage}
    label={i18n.m.work.startBatch.stepsAria}
    {busy}
    canVisit={(target) =>
      target < stage || (target === stages.length && canReturnToCheck)}
    onSelect={jumpBackTo}
  />
  {#if draftLoadProblem}
    <LoadError message={draftLoadProblem} onRetry={() => void loadOrigins()} />
  {/if}
  {#if draftRestored && !alreadySaved?.sameBatch}
    <div
      class="card draft-banner"
      class:caution={draftWarnings.length > 0}
      role="status"
    >
      <div class="stack tight draft-banner-copy">
        <p>
          {draftWarnings.length > 0
            ? i18n.m.work.startBatch.draftRestoredWithWarnings
            : i18n.m.work.startBatch.draftRestoredPlain}
        </p>
        {#each draftWarnings as warning (warning)}
          <p>{warning}</p>
        {/each}
      </div>
      <button type="button" class="secondary" onclick={startFresh}>
        {i18n.m.work.startBatch.startAgain}
      </button>
    </div>
  {/if}
  {#if alreadySaved}
    <div
      class="card notice stack tight"
      role="status"
      data-testid="already-saved-batch"
      use:reveal={alreadySaved.message}
    >
      <p>{alreadySaved.message}</p>
      {#if alreadySaved.sameBatch}
        <p>{i18n.m.work.startBatch.startSeparateHint}</p>
      {/if}
      {#if (alreadySaved.labelCode && onOpenTray) || alreadySaved.sameBatch}
        <div class="row">
          {#if alreadySaved.labelCode && onOpenTray}
            <button
              type="button"
              onclick={() => onOpenTray(alreadySaved!.labelCode!)}
            >
              {i18n.t(i18n.m.work.startBatch.openLabelButton, {
                code: alreadySaved.labelCode,
              })}
            </button>
          {/if}
          {#if alreadySaved.sameBatch}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={start}
            >
              {i18n.m.work.startBatch.startSeparateButton}
            </button>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
  {#if chosenStock}
    <div class="card origin-banner">
      <span>
        {i18n.m.work.startBatch.fromSeedStoreBanner}
        <strong>{chosenStock.description}</strong> · {formatSeedRemaining(
          chosenStock.remainingAmount,
          chosenStock.unit,
          chosenStock.remainingUncertain,
        )}
      </span>
      {#if !prefill}
        <button type="button" class="link-button" onclick={clearChosenStock}>
          {i18n.m.common.change}
        </button>
      {/if}
    </div>
  {:else if chosenInvoiceLine}
    <div class="card origin-banner">
      <span>
        {i18n.m.work.startBatch.fromInvoiceBanner}
        <strong>
          {chosenInvoiceLine.supplierName}
        </strong>{chosenInvoiceLine.reference
          ? ` ${chosenInvoiceLine.reference}`
          : ""} ·
        {chosenInvoiceLine.description}
      </span>
      <button
        type="button"
        class="link-button"
        onclick={clearChosenInvoiceLine}
      >
        {i18n.m.common.change}
      </button>
    </div>
  {:else if prefill && (prefill.purchaseLineId || prefill.supplierId)}
    <div class="card origin-banner">
      <span>
        {i18n.m.work.startBatch.fromSupplierInvoiceBanner}
        <strong>{prefill.description}</strong>
      </span>
    </div>
  {/if}

  {#key `${stage}:${confirming ? 1 : 0}`}
    <div class="stack wizard-step">
      {#if stage === 1 && !confirming && nothingLoaded}
        {#if !draftLoadProblem}
          <LoadError
            message={i18n.m.work.startBatch.nothingLoaded}
            onRetry={() => void loadOrigins()}
          />
        {/if}
      {:else if stage === 1 && !confirming}
        {#if !prefill && !chosenStock && !chosenInvoiceLine}
          <div class="card stack tight origin-card">
            <h2 class="origin-heading">
              {i18n.m.work.startBatch.whereFromHeading}
            </h2>
            <div class="origin-buttons">
              {#if activeSeedStock.length > 0 || seedStockFailed || originTab === "seed-stock"}
                <button
                  type="button"
                  class="secondary"
                  aria-pressed={originTab === "seed-stock"}
                  use:tooltip={helpCopy.startBatch.fromSeedStore}
                  onclick={() => toggleOriginTab("seed-stock")}
                >
                  <PackageOpen size={17} aria-hidden="true" />
                  {seedStockOk
                    ? i18n.t(i18n.m.work.startBatch.sowFromSeedStoreCount, {
                        count: formatNumber(
                          activeSeedStock.length,
                          i18n.locale,
                        ),
                      })
                    : i18n.m.work.startBatch.sowFromSeedStore}
                </button>
              {/if}
              {#if canUsePurchases}
                <button
                  type="button"
                  class="secondary"
                  aria-pressed={originTab === "invoice"}
                  use:tooltip={helpCopy.startBatch.fromInvoice}
                  onclick={() => toggleOriginTab("invoice")}
                >
                  <FileText size={17} aria-hidden="true" />
                  {purchasesOk
                    ? i18n.t(i18n.m.work.startBatch.fromSupplierInvoiceCount, {
                        count: formatNumber(invoiceStartableCount, i18n.locale),
                      })
                    : i18n.m.work.startBatch.fromSupplierInvoice}
                </button>
              {/if}
              <button
                type="button"
                class="secondary"
                aria-pressed={cuttingsMode}
                use:tooltip={helpCopy.startBatch.takeCuttings}
                onclick={toggleCuttingsOrigin}
              >
                <Scissors size={17} aria-hidden="true" />
                {i18n.m.work.startBatch.takeCuttings}
              </button>
              <button
                type="button"
                class="secondary"
                aria-pressed={alreadyGrowingMode}
                use:tooltip={helpCopy.startBatch.alreadyGrowing}
                onclick={toggleAlreadyGrowingOrigin}
              >
                <Sprout size={17} aria-hidden="true" />
                {i18n.m.work.startBatch.alreadyGrowing}
              </button>
            </div>

            {#if seedStockFailed && originTab !== "seed-stock"}
              <LoadError
                message={i18n.m.work.startBatch.seedStoreLoadFailed}
                onRetry={() => void loadOrigins()}
              />
            {/if}

            {#if originTab === "seed-stock"}
              <div class="stack tight origin-panel">
                {#if seedStockFailed}
                  <LoadError
                    message={i18n.m.work.startBatch.seedStoreLoadFailed}
                    onRetry={() => void loadOrigins()}
                  />
                {:else}
                  <label>
                    <span class="visually-hidden">
                      {i18n.m.work.startBatch.searchSeedPacketsAria}
                    </span>
                    <input
                      type="search"
                      bind:value={seedStockQuery}
                      autocomplete="off"
                      placeholder={i18n.m.work.startBatch
                        .searchSeedPacketsPlaceholder}
                    />
                  </label>
                  {#if !originsLoaded}
                    <p class="muted">
                      {i18n.m.work.startBatch.loadingSeedStore}
                    </p>
                  {:else if activeSeedStock.length === 0}
                    <p class="muted">
                      {i18n.m.work.startBatch.noActiveSeedPackets}
                    </p>
                  {:else if filteredSeedStock.length === 0}
                    <p class="muted">
                      {i18n.m.work.startBatch.noMatchingSeedPackets}
                    </p>
                  {:else}
                    <div
                      class="origin-list"
                      aria-label={i18n.m.work.startBatch.seedPacketsListAria}
                    >
                      {#each filteredSeedStock as item (item.id)}
                        <button
                          type="button"
                          class="secondary origin-row"
                          onclick={() => void selectSeedStockItem(item)}
                        >
                          <PlantThumb
                            url={seedThumb(
                              item,
                              !!plantPhotoById.get(item.plantId ?? ""),
                            )}
                          />
                          <span class="origin-row-body">
                            <strong>
                              {item.plantName ?? item.description}
                            </strong>
                            <span class="origin-row-sub">
                              {[
                                item.locationPath ?? item.locationName,
                                item.supplierName,
                                item.sourceReference
                                  ? i18n.t(i18n.m.work.startBatch.lotMeta, {
                                      reference: item.sourceReference,
                                    })
                                  : null,
                                item.sowBy
                                  ? i18n.t(i18n.m.work.startBatch.sowByMeta, {
                                      date: sowByWords(item.sowBy),
                                    })
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          <span class="origin-row-meta">
                            {formatSeedRemaining(
                              item.remainingAmount,
                              item.unit,
                              item.remainingUncertain,
                            )}
                          </span>
                        </button>
                      {/each}
                    </div>
                  {/if}
                {/if}
              </div>
            {:else if originTab === "invoice" && canUsePurchases}
              <div class="stack tight origin-panel">
                {#if purchasesFailed}
                  <LoadError
                    message={i18n.m.work.startBatch.invoiceLoadFailed}
                    onRetry={() => void loadOrigins()}
                  />
                {:else}
                  <label>
                    <span class="visually-hidden">
                      {i18n.m.work.startBatch.searchInvoiceItemsAria}
                    </span>
                    <input
                      type="search"
                      bind:value={invoiceQuery}
                      autocomplete="off"
                      placeholder={i18n.m.work.startBatch
                        .searchInvoiceItemsPlaceholder}
                    />
                  </label>
                  {#if extractedInvoiceLines.startedPlantLines.length > 0}
                    <label class="tick">
                      <input
                        type="checkbox"
                        bind:checked={showStartedInvoiceLines}
                      />
                      {i18n.t(i18n.m.work.startBatch.showStartedPlantLines, {
                        count: formatNumber(
                          extractedInvoiceLines.startedPlantLines.length,
                          i18n.locale,
                        ),
                      })}
                    </label>
                  {/if}
                  {#if !originsLoaded || !purchasesLoaded}
                    <p class="muted">
                      {i18n.m.work.startBatch.loadingInvoices}
                    </p>
                  {:else if visiblePlantLines.length === 0 && visibleSeedLines.length === 0}
                    <p class="muted">
                      {invoiceQuery.trim()
                        ? i18n.m.work.startBatch.noMatchingInvoiceItems
                        : i18n.m.work.startBatch.noUnstartedInvoiceLines}
                    </p>
                  {:else}
                    <div
                      class="origin-list"
                      aria-label={i18n.m.work.startBatch.invoiceItemsListAria}
                    >
                      {#each visiblePlantLines as line (line.purchaseLineId)}
                        <button
                          type="button"
                          class="secondary origin-row"
                          onclick={() => void selectInvoiceLine(line)}
                        >
                          <span class="origin-row-body">
                            <strong>{line.description}</strong>
                            <span class="origin-row-sub">
                              {line.supplierName}{line.reference
                                ? ` · ${line.reference}`
                                : ""} · {dayLabel(line.purchasedOn)}
                            </span>
                          </span>
                          <span class="origin-row-meta">
                            {i18n.plural(
                              line.batchCount > 0
                                ? i18n.m.work.startBatch
                                    .invoiceLinePlantsStarted
                                : i18n.m.work.startBatch.invoiceLinePlantsCount,
                              line.quantity,
                            )}
                          </span>
                        </button>
                      {/each}
                      {#each visibleSeedLines as line (line.purchaseLineId)}
                        <button
                          type="button"
                          class="secondary origin-row"
                          onclick={() => void selectInvoiceLine(line)}
                        >
                          <span class="origin-row-body">
                            <strong>{line.description}</strong>
                            <span class="origin-row-sub">
                              {line.supplierName}{line.reference
                                ? ` · ${line.reference}`
                                : ""} · {dayLabel(line.purchasedOn)}
                            </span>
                          </span>
                          <span class="origin-row-meta">
                            {i18n.m.work.startBatch.seedStoreBadge}
                          </span>
                        </button>
                      {/each}
                    </div>
                  {/if}
                {/if}
                {#if onLogInvoice}
                  <div class="origin-panel-foot">
                    <button
                      type="button"
                      class="secondary"
                      use:tooltip={helpCopy.startBatch.logInvoice}
                      onclick={onLogInvoice}
                    >
                      <FileUp size={16} aria-hidden="true" />
                      {i18n.m.work.startBatch.logNewInvoicePdf}
                    </button>
                  </div>
                {/if}
              </div>
            {:else if cuttingsMode}
              <div class="origin-cuttings-banner">
                <span>{i18n.m.work.startBatch.cuttingsBanner}</span>
                <button
                  type="button"
                  class="link-button"
                  onclick={toggleCuttingsOrigin}
                >
                  {i18n.m.common.change}
                </button>
              </div>
            {:else if alreadyGrowingMode}
              <div class="origin-cuttings-banner">
                <span>{i18n.m.work.startBatch.alreadyGrowingBanner}</span>
                <button
                  type="button"
                  class="link-button"
                  onclick={toggleAlreadyGrowingOrigin}
                >
                  {i18n.m.common.change}
                </button>
              </div>
            {/if}
          </div>
        {/if}
        {#if !prefill && !chosenStock && !chosenInvoiceLine}
          <ReadLabel onUse={usePacket} />
        {/if}
        {#if packetName}
          <p class="muted" tabindex="-1" bind:this={packetNote}>
            {i18n.t(i18n.m.work.startBatch.packetSaysPlant, {
              name: packetName,
            })}
          </p>
        {/if}
        {#if chosenStock && !chosenStock.plantId}
          <p class="muted">
            {i18n.m.work.startBatch.unlinkedSeedStockHint}
          </p>
        {/if}
        {#if plantsFailed}
          <LoadError
            message={i18n.m.work.startBatch.plantsLoadFailed}
            onRetry={() => void loadOrigins()}
          />
        {/if}
        {#key searchSeed}
          <PlantSearch
            recent={recentPlants}
            onPick={pick}
            seedPackets={seedPacketsForSearch}
            onPickSeedPacket={(id) => {
              const item = activeSeedStock.find((stock) => stock.id === id);
              if (item) void selectSeedStockItem(item);
            }}
            initialQuery={searchFor}
          />
        {/key}
      {:else if stage === 1 && picked?.kind === "species"}
        <div class="card">
          <div class="plant-head">
            <PlantThumb url={picked.photoUrl} />
            <span class="plant-names">
              <strong>{picked.commonName ?? picked.scientificName}</strong>
              {#if picked.commonName}<em>
                  {formatSpeciesBotanical(picked.scientificName, picked.rank)}
                </em>{/if}
            </span>
          </div>
          {#if picked.credit}<p class="muted credit">{picked.credit}</p>{/if}
        </div>
        {#if details?.suggestedPosition || details?.suggestedWatering || details?.suggestedHardiness}
          <p class="muted">
            {i18n.t(i18n.m.work.startBatch.wikipediaSuggestions, {
              details: [
                details.suggestedPosition,
                details.suggestedWatering,
                details.suggestedHardiness,
              ]
                .filter(Boolean)
                .join(". "),
            })}
          </p>
        {/if}
        <label>
          {i18n.m.work.startBatch.varietyLabel}
          {@render tag("variety")}
          <input bind:value={variety} oninput={() => forget("variety")} />
        </label>
        <FormFooter
          primaryLabel={i18n.m.common.next}
          onPrimary={next}
          secondaryLabel={i18n.m.work.startBatch.chooseDifferentPlant}
          onSecondary={() => (picked = null)}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          sticky={!embedded}
        />
      {:else if stage === 2}
        <p class="muted">{chosenName}</p>
        {#if matchingSeedStock.length > 0}
          <div class="card notice stack tight" role="status">
            {#if matchingSeedStock.length === 1}
              {@const match = matchingSeedStock[0]}
              <p>
                {i18n.t(i18n.m.work.startBatch.matchingSeedSingle, {
                  remaining: formatSeedRemaining(
                    match.remainingAmount,
                    match.unit,
                    match.remainingUncertain,
                  ),
                  plant: chosenName,
                })}
              </p>
              <div class="row">
                <button
                  type="button"
                  onclick={() =>
                    applyStock(
                      {
                        id: match.id,
                        description: match.description,
                        plantId: match.plantId ?? null,
                        unit: match.unit,
                        remainingAmount: Number(match.remainingAmount),
                        remainingUncertain: match.remainingUncertain,
                        seedsPerPacket:
                          match.seedsPerPacket != null
                            ? Number(match.seedsPerPacket)
                            : null,
                        packetSays: match.packetSays ?? null,
                        supplierId: match.supplierId ?? null,
                        sourceReference: match.sourceReference ?? null,
                        sowBy: match.sowBy ?? null,
                        originCountry: match.originCountry,
                        hasValidPassport: match.hasValidPassport,
                        ownSavedSeed: match.ownSavedSeed,
                      },
                      false,
                    )}
                >
                  {match.unit === "Packets"
                    ? i18n.m.work.startBatch.useThisPacket
                    : i18n.m.work.startBatch.useThisSeed}
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (dismissedSeedStorePrompt = true)}
                >
                  {i18n.m.work.startBatch.useSeedElsewhere}
                </button>
              </div>
            {:else}
              <p>
                {i18n.plural(
                  i18n.m.work.startBatch.matchingSeedMultiple,
                  matchingSeedStock.length,
                  { plant: chosenName },
                )}
              </p>
              <div class="stack tight">
                {#each matchingSeedStock as match (match.id)}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() =>
                      applyStock(
                        {
                          id: match.id,
                          description: match.description,
                          plantId: match.plantId ?? null,
                          unit: match.unit,
                          remainingAmount: Number(match.remainingAmount),
                          remainingUncertain: match.remainingUncertain,
                          seedsPerPacket:
                            match.seedsPerPacket != null
                              ? Number(match.seedsPerPacket)
                              : null,
                          packetSays: match.packetSays ?? null,
                          supplierId: match.supplierId ?? null,
                          sourceReference: match.sourceReference ?? null,
                          sowBy: match.sowBy ?? null,
                          originCountry: match.originCountry,
                          hasValidPassport: match.hasValidPassport,
                          ownSavedSeed: match.ownSavedSeed,
                        },
                        false,
                      )}
                  >
                    {i18n.t(i18n.m.work.startBatch.useNamedLot, {
                      description: match.description,
                      remaining: formatSeedRemaining(
                        match.remainingAmount,
                        match.unit,
                        match.remainingUncertain,
                      ),
                    })}
                  </button>
                {/each}
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (dismissedSeedStorePrompt = true)}
                >
                  {i18n.m.work.startBatch.useSeedElsewhere}
                </button>
              </div>
            {/if}
          </div>
        {/if}
        {#if alreadyGrowingMode}
          <fieldset class="day-picker">
            <legend class="field-label">
              {i18n.m.work.startBatch.stageQuestion}
            </legend>
            <div
              class="segmented"
              role="group"
              aria-label={i18n.m.work.startBatch.stageQuestion}
            >
              {#each existingStageOptions as option (option.stage)}
                <button
                  type="button"
                  aria-pressed={startingStage === option.stage}
                  disabled={option.stage === "Ready" && purpose !== "ForSale"}
                  onclick={() => (startingStage = option.stage)}
                >
                  {option.label}
                </button>
              {/each}
            </div>
            {#if purpose !== "ForSale"}
              <p class="muted">{i18n.m.work.startBatch.onlyForSaleReady}</p>
            {/if}
          </fieldset>
        {/if}
        {#if packet?.contentsAsPrinted}
          <p class="muted">
            {i18n.t(i18n.m.work.startBatch.packetHolds, {
              contents: packet.contentsAsPrinted.replace(/\.$/, ""),
            })}
          </p>
        {/if}
        {#if seed}
          <fieldset class="day-picker">
            <legend class="field-label">
              {i18n.m.work.startBatch.howMuchSeedLegend}
            </legend>
            <div class="segmented sowing-choices">
              {#each sowingChoices as choice (choice.measure)}
                <button
                  aria-pressed={sownAs === choice.measure}
                  onclick={() => (sownAs = choice.measure)}
                >
                  {choice.label}
                </button>
              {/each}
            </div>
          </fieldset>
        {/if}
        {#if counting}
          <Stepper
            bind:value={quantity}
            bind:invalidEntry={invalidQuantity}
            presets={[10, 24, 40, 42, 84]}
          />
        {:else if sownAs === "About"}
          <p class="muted">{i18n.m.work.startBatch.aboutSeedsHint}</p>
          {@render tag("aboutSeeds")}
          <Stepper
            bind:value={aboutSeeds}
            bind:invalidEntry={invalidAboutSeeds}
            presets={[50, 100, 250, 500]}
          />
        {:else if sownAs === "Grams"}
          <label>
            {i18n.m.work.startBatch.gramsLabel}
            <input bind:value={grams} inputmode="decimal" placeholder="0.5" />
          </label>
        {:else if sownAs === "Packet"}
          <div class="segmented">
            {#each packetShares as item (item.share)}
              <button
                aria-pressed={packetShare === item.share}
                onclick={() => (packetShare = item.share)}
              >
                {item.label}
              </button>
            {/each}
          </div>
          {#if chosenStock && chosenStock.unit === "Packets" && packetShare === "Whole" && chosenStock.remainingAmount > 1}
            <p class="muted">{i18n.m.work.startBatch.howManyWholePackets}</p>
            <Stepper
              bind:value={packetCount}
              bind:invalidEntry={invalidPacketCount}
              presets={[1, 2, 3, 5].filter(
                (n) => n <= chosenStock!.remainingAmount,
              )}
            />
          {/if}
          <label>
            {i18n.m.work.startBatch.packetSaysLabel}
            {@render tag("packetSays")}
            <input
              oninput={() => forget("packetSays")}
              bind:value={packetSays}
              maxlength="200"
              placeholder={i18n.m.work.startBatch.packetSaysPlaceholder}
            />
          </label>
        {/if}
        {#if usedExceedsRemaining}
          <div class="card overdraw-callout">
            <p style="margin: 0">
              <strong>{i18n.m.work.startBatch.overdrawLead}</strong>
              {stockRemainderPreview}
            </p>
            <label class="row overdraw-check">
              <input type="checkbox" bind:checked={leaveOverdrawUnmeasured} />
              <span>{i18n.m.work.startBatch.overdrawCheckbox}</span>
            </label>
          </div>
        {:else if stockRemainderPreview}
          <p class="muted">{stockRemainderPreview}</p>
        {/if}
        {#if !counting}
          <p class="muted">{i18n.m.work.startBatch.uncountedTrayNote}</p>
        {/if}
        <fieldset class="day-picker">
          <legend class="field-label">
            {i18n.m.work.startBatch.purposeLegend}
          </legend>
          <div
            class="segmented"
            role="group"
            aria-label={i18n.m.work.startBatch.purposeLegend}
          >
            {#each batchPurposeOptions as option (option.value)}
              <button
                type="button"
                aria-pressed={purpose === option.value}
                onclick={() => (purpose = option.value)}
              >
                {option.label}
              </button>
            {/each}
          </div>
          <p class="muted">
            {batchPurposeOptions.find((item) => item.value === purpose)?.hint}
          </p>
        </fieldset>
        <label>
          {i18n.m.work.startBatch.goingIntoLabel}
          <select bind:value={containerKind}>
            <option value="Tray">
              {i18n.m.work.startBatch.containerKinds.Tray}
            </option>
            <option value="PotGroup">
              {i18n.m.work.startBatch.containerKinds.PotGroup}
            </option>
            <option value="BenchLot">
              {i18n.m.work.startBatch.containerKinds.BenchLot}
            </option>
            <option value="GardenBed">
              {i18n.m.work.startBatch.containerKinds.GardenBed}
            </option>
          </select>
        </label>
        {#if containerKind === "Tray"}
          <TrayLayoutPicker
            bind:trays
            bind:traysChosen
            bind:modules={moduleTrays}
            bind:customCellSize
            bind:cellsPerTray
            bind:complete={layoutComplete}
            plants={counting ? quantity : null}
          />
        {:else if potSizesFailed}
          <LoadError
            message={i18n.m.work.startBatch.potSizesLoadFailed}
            onRetry={() => void loadOrigins()}
          />
        {:else if potSizesOk && potSizes.length === 0}
          {#if isOwner}
            <InlineAddPotSize onAdded={reloadPotSizesAfterAdd} />
          {:else}
            <p class="muted">{i18n.m.work.startBatch.noPotSizesStaff}</p>
          {/if}
        {:else}
          <label>
            {i18n.m.work.startBatch.potSizeLabel}
            <select bind:value={potSizeId}>
              <option value="">{i18n.m.work.startBatch.notSet}</option>
              {#each potSizes as size (size.id)}
                <option value={size.id}>{size.name}</option>
              {/each}
            </select>
          </label>
        {/if}
        {#if potSizesOk && potSizes.length > 0 && containerKind === "PotGroup" && !potSizeId}
          <p class="caution">{i18n.m.work.startBatch.noPotSizeCostWarning}</p>
        {/if}
        {#if step2BlockedReason}
          <p class="muted">{step2BlockedReason}</p>
        {/if}
        <FormFooter
          primaryLabel={i18n.m.common.next}
          primaryDisabled={!sowingReady}
          onPrimary={next}
          secondaryLabel={i18n.m.common.back}
          onSecondary={back}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          sticky={!embedded}
        >
          {#snippet extra()}
            {#if canReturnToCheck}
              <button
                type="button"
                class="secondary"
                onclick={() => void returnToCheck()}
              >
                {i18n.m.work.startBatch.backToCheck}
              </button>
            {/if}
          {/snippet}
        </FormFooter>
      {:else if stage === 3}
        {#if alreadyGrowingMode}
          <p class="muted">{i18n.m.work.startBatch.alreadyGrowingStep3Hint}</p>
        {/if}
        <div class="segmented">
          {#each sources as item (item.source)}
            <button
              class={source === item.source ? "" : "secondary"}
              aria-pressed={source === item.source}
              disabled={!!chosenInvoiceLine}
              onclick={() => {
                madeSeed = false;
                chooseSource(item.source);
              }}
            >
              {item.label}
            </button>
          {/each}
        </div>
        {#if selectedPlant?.protectedVariety && (source === "Cuttings" || chosenStock?.ownSavedSeed)}
          <p class="card caution" role="status">
            {i18n.t(i18n.m.work.startBatch.protectedVarietyWarning, {
              plant: plantName(selectedPlant.commonName, selectedPlant.variety),
            })}
          </p>
        {/if}
        {#if chosenInvoiceLine}
          <p class="muted">{i18n.m.work.startBatch.invoiceLineStep3Note}</p>
        {/if}
        {#if madeSeed && source === "SeedLot"}
          <p class="muted">{i18n.m.work.startBatch.madeSeedNote}</p>
        {/if}
        <DayPicker
          bind:value={startedOn}
          bind:unknown={startDateUnknown}
          label={alreadyGrowingMode
            ? whenAskedAlreadyGrowing[source]
            : whenAsked[source]}
          quickChoices={alreadyGrowingMode ? "none" : "past"}
          unknownLabel={alreadyGrowingMode
            ? i18n.m.work.startBatch.iDontKnow
            : undefined}
          disabled={!!chosenInvoiceLine}
          min={linkedReceivedOn && source === "SeedLot"
            ? linkedReceivedOn
            : null}
          onChoose={() => {
            startedOnChosen = true;
            startDateUnknown = false;
          }}
          onUnknown={() => {
            startedOnChosen = true;
          }}
        />
        {#if source === "Cuttings" && plantId && isOn("MotherPlants")}
          {#if mothersFailed}
            <LoadError
              message={i18n.m.work.startBatch.mothersLoadFailed}
              onRetry={() => void loadMothers(plantId, pendingRestoredMotherId)}
            />
          {:else}
            <label>
              {i18n.m.work.startBatch.takenFromLabel}
              <select bind:value={motherId}>
                <option value="">
                  {i18n.m.work.startBatch.noMotherPlantRecorded}
                </option>
                {#each mothers as mother (mother.id)}
                  <option value={mother.id}>
                    {mother.name}{mother.locationName
                      ? ` · ${mother.locationName}`
                      : ""}
                  </option>
                {/each}
              </select>
            </label>
          {/if}
          {#if !motherId}
            <div class="row">
              <label class="grow">
                {i18n.m.work.startBatch.newMotherLabel}
                <input
                  bind:value={newMother}
                  maxlength="100"
                  placeholder={i18n.m.work.startBatch.newMotherPlaceholder}
                />
              </label>
              {#if newMother.trim()}
                <button type="button" class="secondary" onclick={addMother}>
                  {i18n.m.work.startBatch.addMotherButton}
                </button>
              {/if}
            </div>
          {/if}
        {/if}
        {#if source !== "Cuttings"}
          {#if suppliersFailed && !chosenInvoiceLine}
            <LoadError
              message={i18n.m.work.startBatch.suppliersLoadFailed}
              onRetry={() => void loadOrigins()}
            />
          {:else}
            <label>
              {i18n.m.work.startBatch.supplierLabel}
              {@render tag("supplier")}
              <select
                bind:value={supplierId}
                disabled={!!chosenInvoiceLine}
                onchange={() => forget("supplier")}
              >
                <option value="">{i18n.m.work.startBatch.notListed}</option>
                {#if chosenInvoiceLine && !suppliers.some((s) => s.id === chosenInvoiceLine?.supplierId)}
                  <option value={chosenInvoiceLine.supplierId}>
                    {chosenInvoiceLine.supplierName}
                  </option>
                {/if}
                {#each suppliers as supplier (supplier.id)}
                  <option value={supplier.id}>{supplier.name}</option>
                {/each}
              </select>
            </label>
          {/if}
          {#if !supplierId}
            <label>
              {i18n.m.work.startBatch.newSupplierLabel}
              {@render tag("supplier")}
              <input
                bind:value={newSupplier}
                oninput={() => forget("supplier")}
              />
            </label>
            {#if fromPhoto.supplier && newSupplier.trim()}
              <p class="muted">
                {i18n.t(i18n.m.work.startBatch.newSupplierPhotoHint, {
                  name: newSupplier.trim(),
                })}
              </p>
            {/if}
            {#if newSupplier.trim()}
              {#if isOn("Passports")}
                <label>
                  {i18n.m.work.startBatch.newSupplierPassportLabel}
                  <input
                    bind:value={newPassport}
                    autocapitalize="characters"
                    placeholder={i18n.m.work.startBatch
                      .newSupplierPassportPlaceholder}
                  />
                </label>
              {/if}
              <label>
                {i18n.m.work.startBatch.newSupplierOtherLabel}
                <textarea
                  bind:value={newOther}
                  rows="2"
                  placeholder={i18n.m.work.startBatch
                    .newSupplierOtherPlaceholder}
                  aria-describedby="start-batch-other-reg-note"></textarea>
              </label>
              <p class="muted" id="start-batch-other-reg-note">
                {helpCopy.terms.otherRegistrations}
              </p>
              <button class="secondary" onclick={addSupplier}>
                {i18n.m.work.startBatch.addSupplierButton}
              </button>
            {/if}
          {:else if chosenSupplier}
            <SupplierRegistrations
              supplier={chosenSupplier}
              onSaved={reloadSuppliers}
            />
          {/if}
          <label>
            {i18n.m.work.startBatch.lotOrReferenceLabel}
            {@render tag("sourceReference")}
            <input
              bind:value={sourceReference}
              oninput={() => forget("sourceReference")}
              aria-describedby="start-batch-lot-note"
            />
          </label>
          <p class="muted" id="start-batch-lot-note">
            {i18n.m.work.startBatch.lotOrReferenceHint}
          </p>
          {#if source === "SeedLot"}
            <SowByPicker bind:value={sowBy}>{@render tag("sowBy")}</SowByPicker>
          {/if}
        {/if}
        {#if asksCost}
          <label>
            {seed
              ? i18n.m.work.startBatch.costLabelSeed
              : onePlant
                ? i18n.m.work.startBatch.costLabelOnePlant
                : i18n.m.work.startBatch.costLabelPlants}
            {#if costFromPhoto}{@render tag("cost")}{/if}
            <input
              bind:this={costBox}
              bind:value={cost}
              oninput={() => forget("cost")}
              inputmode="decimal"
              autocomplete="off"
              disabled={costNothing}
              aria-describedby={[
                showCostProblem ? "new-cost-problem" : "",
                packetPriceWords ? "new-cost-packet" : "",
                "new-cost-help",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-invalid={showCostProblem ? "true" : undefined}
            />
          </label>
          {#if showCostProblem}<p class="problem" id="new-cost-problem">
              {moneyProblem()}
            </p>{/if}
          {#if packetPriceWords}<p id="new-cost-packet">
              {packetPriceWords}
            </p>{/if}
          <p class="muted" id="new-cost-help">
            {seed
              ? i18n.m.work.startBatch.costHelpSeed
              : onePlant
                ? i18n.m.work.startBatch.costHelpOnePlant
                : i18n.t(i18n.m.work.startBatch.costHelpManyPlants, {
                    quantity: formatNumber(quantity, i18n.locale),
                  })}
          </p>
          <label class="tick">
            <input type="checkbox" bind:checked={costNothing} />
            {seed
              ? i18n.m.work.startBatch.costNothingSeed
              : onePlant
                ? i18n.m.work.startBatch.costNothingOnePlant
                : i18n.m.work.startBatch.costNothingManyPlants}
          </label>
        {:else if isOn("Costs") && linkedPurchaseLineId}
          <p class="muted">{i18n.m.work.startBatch.costFromInvoiceNote}</p>
        {/if}
        <label>
          {i18n.m.work.startBatch.originCountryLabel}
          <select
            aria-describedby="start-batch-origin-note"
            value={originCountries.some((item) => item.code === originCountry)
              ? originCountry
              : originCountry
                ? "other"
                : ""}
            onchange={(event) => {
              const chosen = event.currentTarget.value;
              originCountry = chosen === "other" ? "" : chosen;
              otherCountry = chosen === "other";
            }}
          >
            <option value="">{i18n.m.work.startBatch.choosePlaceholder}</option>
            {#each originCountries as item (item.code)}
              <option value={item.code}>{item.name}</option>
            {/each}
            <option value="other">
              {i18n.m.work.startBatch.somewhereElse}
            </option>
          </select>
        </label>
        <p class="muted" id="start-batch-origin-note">
          {i18n.m.work.startBatch.originCountryHint}
        </p>
        {#if otherCountry}
          <label>
            {i18n.m.work.startBatch.twoLetterCodeLabel}
            <input
              bind:value={originCountry}
              maxlength="2"
              autocapitalize="characters"
            />
          </label>
        {/if}
        {#if step3BlockedReason}
          <p class="muted">{step3BlockedReason}</p>
        {/if}
        <FormFooter
          primaryLabel={i18n.m.common.next}
          primaryDisabled={!whereFromDone}
          onPrimary={next}
          secondaryLabel={i18n.m.common.back}
          onSecondary={back}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          sticky={!embedded}
        >
          {#snippet extra()}
            {#if canReturnToCheck}
              <button
                type="button"
                class="secondary"
                onclick={() => void returnToCheck()}
              >
                {i18n.m.work.startBatch.backToCheck}
              </button>
            {/if}
          {/snippet}
        </FormFooter>
      {:else if stage === 4}
        <p class="muted">{i18n.m.work.startBatch.photosHint}</p>
        <div class="card-grid">
          {#each photoChoices.filter((choice) => choice.kind === "Plant" || isOn("BatchPhotos")) as choice (choice.kind)}
            <label class="photo-choice">
              {#if photos[choice.kind]}
                <img
                  class="plant-thumb"
                  src={photos[choice.kind]?.url}
                  alt=""
                />
              {:else}
                <span class="plant-thumb placeholder">
                  <Camera size={26} />
                </span>
              {/if}
              <span>{choice.label}</span>
              <input
                type="file"
                accept="image/*"
                onchange={(event) => choosePhoto(event, choice.kind)}
              />
            </label>
          {/each}
        </div>
        <FormFooter
          primaryLabel={Object.keys(photos).length > 0
            ? i18n.m.common.next
            : i18n.m.work.startBatch.skipPhotos}
          onPrimary={next}
          secondaryLabel={i18n.m.common.back}
          onSecondary={back}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          sticky={!embedded}
        >
          {#snippet extra()}
            {#if canReturnToCheck}
              <button
                type="button"
                class="secondary"
                onclick={() => void returnToCheck()}
              >
                {i18n.m.work.startBatch.backToCheck}
              </button>
            {/if}
          {/snippet}
        </FormFooter>
      {:else if stage === 5}
        {#if locationsFailed}
          <LoadError
            message={i18n.m.work.startBatch.placesLoadFailed}
            onRetry={() => void loadOrigins()}
          />
        {:else if locationsOk && places.length === 0}
          <div class="card stack tight">
            <p>
              {#if addedSite}
                {i18n.t(i18n.m.work.startBatch.addedSitePrompt, {
                  site: addedSite.name,
                })}
              {:else if allLocations.some((p) => !p.archived)}
                {isOwner
                  ? i18n.m.work.startBatch.siteWithoutAreasOwner
                  : i18n.m.work.startBatch.siteWithoutAreasStaff}
              {:else}
                {isOwner
                  ? i18n.m.work.startBatch.noPlacesOwner
                  : i18n.m.work.startBatch.noPlacesStaff}
              {/if}
            </p>
            {#if isOwner && !addingPlace}
              <div>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (addingPlace = true)}
                >
                  {i18n.m.work.startBatch.addPlaceNow}
                </button>
              </div>
            {/if}
            {#if isOwner && addingPlace}
              {#key addedSite?.id ?? "root"}
                <AddPlaces
                  places={allLocations}
                  inside={addedSite?.id ?? null}
                  onAdded={reloadPlacesAfterAdd}
                />
              {/key}
            {/if}
          </div>
        {:else}
          <fieldset class="day-picker">
            <legend class="field-label">
              {i18n.m.work.startBatch.placeLabel}
            </legend>
            {#if hasRecentPlaceOrder}
              <p class="muted">{i18n.m.work.startBatch.placesOrderHint}</p>
            {/if}
            {#if orderedPlaces.length > 8}
              <label>
                {i18n.m.work.startBatch.findPlaceLabel}
                <input
                  type="search"
                  bind:value={placeQuery}
                  autocomplete="off"
                  placeholder={i18n.m.work.startBatch.findPlacePlaceholder}
                />
              </label>
            {/if}
            {#if visiblePlaces.length === 0}
              <p class="muted">{i18n.m.work.startBatch.noMatchingPlaces}</p>
            {:else}
              <div class="place-choice-grid">
                {#each visiblePlaces as place (place.id)}
                  <button
                    type="button"
                    class={locationId === place.id
                      ? "place-choice selected"
                      : "secondary place-choice"}
                    aria-pressed={locationId === place.id}
                    onclick={() => {
                      locationId = place.id;
                    }}
                  >
                    <span class="place-choice-label">{place.label}</span>
                    {#if locationId === place.id}
                      <Check size={16} aria-hidden="true" />
                    {/if}
                  </button>
                {/each}
                {#if !placeQuery.trim()}
                  <button
                    type="button"
                    class={locationId === ""
                      ? "place-choice selected"
                      : "secondary place-choice"}
                    aria-pressed={locationId === ""}
                    onclick={() => {
                      locationId = "";
                    }}
                  >
                    <span class="place-choice-label">
                      {i18n.m.work.startBatch.notSet}
                    </span>
                    {#if locationId === ""}
                      <Check size={16} aria-hidden="true" />
                    {/if}
                  </button>
                {/if}
              </div>
            {/if}
          </fieldset>
        {/if}
        <FormFooter
          primaryLabel={i18n.m.common.next}
          onPrimary={next}
          secondaryLabel={i18n.m.common.back}
          onSecondary={back}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          sticky={!embedded}
        />
      {:else}
        <p class="muted">{i18n.m.work.startBatch.checkIntro}</p>
        <dl class="facts card batch-check">
          {#each summary as row (row.name)}
            <dt>{row.name}</dt>
            <dd>
              <span>
                {row.value}
                {#if row.field}{@render tag(row.field)}{/if}
              </span>
              <button
                type="button"
                class="small-button"
                aria-label={i18n.t(i18n.m.work.startBatch.summary.changeSr, {
                  field: i18n.inSentence(row.name),
                })}
                onclick={() => change(row.stage)}
              >
                <Pencil size={16} aria-hidden="true" />
                {i18n.m.common.change}
              </button>
            </dd>
          {/each}
        </dl>
        {#if !whereFromDone}
          <p class="problem" role="alert">
            {i18n.m.work.startBatch.whereFromIncompleteError}
          </p>
        {/if}
        {#if costProblem}
          <p class="problem" role="alert">
            {i18n.m.work.startBatch.costInvalidError}
          </p>
        {/if}
        {#if showSeedPassport}
          <SeedPassportFields
            bind:passport={seedPassport}
            botanicalName={seedBotanical ?? ""}
            registration={suppliers.find(
              (supplier) => supplier.id === supplierId,
            )?.passportRegistrationNumber ?? ""}
            receivedOn={linkedReceivedOn ?? (startedOn || isoDay(new Date()))}
            sownOn={startedOn || isoDay(new Date())}
            hasSupplier={!!supplierId}
            disabled={busy}
            kind={source === "BoughtIn" ? "BoughtIn" : "SeedLot"}
            {originCountry}
          />
        {/if}
        {#if startBlockedReason}
          <p class="muted">{startBlockedReason}</p>
        {/if}
        <FormFooter
          primaryLabel={!alreadySaved?.sameBatch
            ? i18n.m.work.startBatch.startBatchButton
            : ""}
          saving={busy}
          primaryDisabled={passportIncomplete ||
            !whereFromDone ||
            costProblem ||
            !picked ||
            !sowingReady}
          onPrimary={start}
          secondaryLabel={i18n.m.common.back}
          onSecondary={back}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          {problem}
          sticky={!embedded}
        />
      {/if}
    </div>
  {/key}
</ActionFrame>

<style>
  .draft-banner {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 0.9rem;
    padding: 0.75rem 0.95rem;
    font-size: 0.92rem;
  }

  .draft-banner-copy {
    flex: 1 1 15rem;
    min-width: 0;
  }

  .draft-banner-copy p {
    margin: 0;
  }

  .origin-banner {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid color-mix(in srgb, var(--accent) 32%, var(--line));
    background: var(--surface-subtle);
    font-size: 0.92rem;
  }

  .origin-heading {
    margin: 0;
    font-size: 1rem;
  }

  .origin-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .origin-buttons > button {
    flex: 1 1 auto;
    min-width: 0;
    padding: 0.5rem 0.75rem;
    font-size: 0.9rem;
  }

  /* One under another on a phone, the icons and the words each start on the same line. */
  @container page (max-width: 36rem) {
    .origin-buttons > button {
      flex-basis: 100%;
      justify-content: flex-start;
      gap: 0.65rem;
      text-align: start;
    }
  }

  .origin-panel {
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .origin-list {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    max-height: 19rem;
    overflow-y: auto;
  }

  .origin-row {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: 0.7rem;
    width: 100%;
    min-width: 0;
    padding: 0.6rem 0.75rem;
    text-align: left;
  }

  .origin-row :global(.plant-thumb) {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.45rem;
  }

  .origin-row :global(.plant-thumb svg) {
    width: 1.2rem;
    height: 1.2rem;
  }

  .origin-row-body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.12rem;
    min-width: 0;
  }

  /* The variety is often at the end of the name, and it's what people choose by, so it's never cut short. */
  .origin-row-body strong,
  .origin-row-sub {
    overflow-wrap: anywhere;
    white-space: normal;
  }

  @container page (max-width: 30rem) {
    .origin-row {
      flex-wrap: wrap;
      gap: 0.4rem 0.7rem;
    }

    .origin-row-body {
      flex-basis: 60%;
    }

    /* Beneath the name, in line with it when there's a picture. */
    .origin-row-meta {
      margin-left: auto;
    }
  }

  .origin-row-sub {
    color: var(--muted);
    font-size: 0.84rem;
    font-weight: 400;
  }

  .origin-row-meta {
    flex: none;
    padding: 0.16rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .origin-panel-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 0.25rem;
  }

  .origin-cuttings-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem 0.75rem;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--growing-border);
    border-radius: 0.65rem;
    background: var(--growing-surface);
    color: var(--text);
    font-size: 0.9rem;
  }

  .overdraw-callout {
    border: 1px dashed var(--warning);
    background: var(--callout-warm);
    display: grid;
    gap: 0.55rem;
    padding: 0.7rem 0.85rem;
  }

  .overdraw-check {
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.9rem;
  }

  .place-choice-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
    gap: 0.55rem;
  }

  .place-choice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    width: 100%;
    min-height: 3.1rem;
    padding: 0.65rem 0.9rem;
    text-align: left;
  }

  .place-choice-label {
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: anywhere;
    white-space: normal;
  }

  .place-choice :global(svg) {
    flex: none;
  }

  .place-choice.selected {
    border-color: var(--primary);
  }
</style>
