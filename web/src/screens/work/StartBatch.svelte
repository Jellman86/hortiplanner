<script lang="ts">
  import { seedThumb } from "../../lib/seedDisplay";
  import { isOn } from "../../lib/features.svelte";
  import Camera from "@lucide/svelte/icons/camera";
  import FileText from "@lucide/svelte/icons/file-text";
  import FileUp from "@lucide/svelte/icons/file-up";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Scissors from "@lucide/svelte/icons/scissors";
  import {
    batchPurposeLabel,
    batchPurposeOptions,
  } from "../../lib/batchPurpose";
  import { onDestroy, onMount, tick } from "svelte";
  import { dayLabel } from "../../lib/dates";
  import { helpCopy } from "../../lib/helpCopy";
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
  import {
    focusHeading,
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { api } from "../../api/client";
  import { shrinkPhoto } from "../../lib/photo";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import {
    formatSpeciesBotanical,
    money,
    outcomeProblem,
    plantName,
    submit,
    retainIdentity,
    work,
    workPlaces,
    type BatchPrefill,
    type PickedPlant,
  } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import PlantSearch from "./PlantSearch.svelte";
  import PlantThumb from "./PlantThumb.svelte";
  import ReadLabel from "./ReadLabel.svelte";
  import Stepper from "./Stepper.svelte";
  import TrayLayoutPicker from "./TrayLayoutPicker.svelte";
  import { layoutForRequest, trayLayoutText } from "../../lib/trayLayout";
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
  import { isoDay, momentOn, onDay } from "../../lib/days";
  import { originCountries } from "../../lib/countries";

  type PhotoKind = Schemas["BatchPhotoKind"] | "Plant";

  let {
    prefill,
    embedded = false,
    isOwner = false,
    initialOrigin = null,
    onLogInvoice,
    onDone,
    onCancel,
  }: {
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
    onCancel: () => void;
  } = $props();

  const stages = [
    "Find the plant",
    "How many?",
    "Where from?",
    "Photos",
    "Where is it going?",
    "Check and start",
  ];

  const containerKinds: Record<Schemas["ContainerKind"], string> = {
    Tray: "Tray",
    PotGroup: "Group of pots",
    BenchLot: "Bench lot",
    GardenBed: "Garden bed",
  };

  const photoChoices: { kind: PhotoKind; label: string }[] = [
    { kind: "Packet", label: "Seed packet" },
    { kind: "Label", label: "Label" },
    { kind: "Packaging", label: "Packaging" },
    { kind: "Plant", label: "The plant itself" },
  ];

  const sources: { source: Schemas["BatchSource"]; label: string }[] = [
    { source: "SeedLot", label: "Seed" },
    { source: "BoughtIn", label: "Bought in" },
    { source: "Cuttings", label: "Cuttings" },
  ];

  type OriginTab = "seed-stock" | "invoice" | null;

  const canUsePurchases = $derived(isOwner && isOn("Purchases"));

  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let activeSeedStock = $state<SeedStockItem[]>([]);
  let purchases = $state<Schemas["PurchaseResponse"][]>([]);
  let originsLoaded = $state(false);
  let purchasesLoaded = $state(false);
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

  let stage = $state(1);
  let picked = $state<PickedPlant | null>(null);
  let details = $state<Schemas["SpeciesDetailsResponse"] | null>(null);
  let variety = $state("");
  let plantId = $state("");
  // The species pick and variety a plant was made for, so a changed variety makes a new plant.
  let plantMadeFor = "";
  // Accurate stack of stages pushed in this wizard, so Back and Change never overshoot wizard entry.
  let stepStack: number[] = [1];
  let stepDepth = 0;

  const lastLocationKey = "hortiplanner.startBatch.locationId";
  const lastPotSizeKey = "hortiplanner.startBatch.potSizeId";

  function readRemembered(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function rememberStartDefaults(place: string, potSize: string) {
    try {
      if (place) localStorage.setItem(lastLocationKey, place);
      if (potSize) localStorage.setItem(lastPotSizeKey, potSize);
    } catch {
      // Private browsing or full storage should never stop a batch being started.
    }
  }
  let quantity = $state(1);
  // svelte-ignore state_referenced_locally
  let source = $state<Schemas["BatchSource"]>(
    !prefill && initialOrigin === "cuttings" ? "Cuttings" : "SeedLot",
  );
  let purpose = $state<Schemas["BatchPurpose"]>("ForSale");
  let sourceReference = $state("");
  let supplierId = $state("");
  let newSupplier = $state("");
  let newPassport = $state("");
  // Sown, arrived or taken today unless someone says otherwise: work is often written up later.
  let startedOn = $state(isoDay(new Date()));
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
        seedPassport.receivedOn > startedOn),
  );
  let newOther = $state("");
  $effect(() => {
    // Changing the plant or supplier invalidates the passport entered for the original lot.
    void picked;
    void supplierId;
    void source;
    seedPassport = null;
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

  $effect(() => {
    const id = plantId;
    motherId = "";
    mothers = [];

    if (id && isOn("MotherPlants")) {
      void api
        .GET("/api/mother-plants", { params: { query: { plantId: id } } })
        .then(({ data }) => (mothers = data ?? []))
        .catch(() => (mothers = []));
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
        mothers =
          (
            await api.GET("/api/mother-plants", {
              params: { query: { plantId } },
            })
          ).data ?? mothers;
        motherId = data.id;
        newMother = "";
      } else {
        problem =
          response.status === 409
            ? "That plant already has a mother with that name."
            : "Please give the mother plant a name.";
      }
    }, setProblem);
  // How the seed was measured; only "I counted them" starts the tray with a number.
  let sownAs = $state<SownMeasure>("Counted");
  let aboutSeeds = $state(200);
  let grams = $state("");
  let packetShare = $state<PacketShare>("Whole");
  let packetSays = $state("");
  let leaveOverdrawUnmeasured = $state(false);

  const seed = $derived(source === "SeedLot");
  const counting = $derived(!seed || startsCounted(sownAs));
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
  let containerKind = $state<Schemas["ContainerKind"]>("Tray");
  let trays = $state(1);
  let traysChosen = $state(false);
  let moduleTrays = $state(false);
  let customCellSize = $state<string | null>(null);
  let cellsPerTray = $state<number | null>(null);
  let layoutComplete = $state(true);
  // Grown here starts as Great Britain; bought-in plants must have their origin chosen.
  let originCountry = $state("GB");
  let otherCountry = $state(false);

  const whenAsked: Record<Schemas["BatchSource"], string> = {
    SeedLot: "When were they sown?",
    BoughtIn: "When did they arrive?",
    Cuttings: "When were the cuttings taken?",
  };
  const started: Record<Schemas["BatchSource"], string> = {
    SeedLot: "Sown",
    BoughtIn: "Arrived",
    Cuttings: "Cuttings taken",
  };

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
      originCountry = "GB";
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

    switch (usedOfPacket) {
      case "Whole":
        return `The packet says ${price}.`;
      case "Half":
        return `The packet says ${price} and half of it went in, so ${money(halfOf(packetPrice))} has been put in. Change it if that isn't right.`;
      case "Part":
        return `The packet says ${price} and part of it went in, so put in roughly what that part cost.`;
      default:
        return `The packet says ${price}, so that has been put in. Change it if only some of the packet went in.`;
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
      ? quantity >= 1
      : sownAs === "Grams"
        ? Number(grams) > 0
        : sownAs === "About"
          ? aboutSeeds >= 1
          : true) &&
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
    if (usedExceedsRemaining) {
      return `Only ${formatSeedAmount(Number(chosenStock.remainingAmount), chosenStock.unit)} left in Seed store, which is less than this sowing (${formatSeedAmount(usedFromStock ?? 0, chosenStock.unit)}). Update the packet count in Seed store first, or tick below to leave this sowing unmeasured.`;
    }
    if (usedFromStock === null) {
      return "We won't know how much is left in the packet. Confirm what is left in Seed store once you finish sowing.";
    }
    if (chosenStock.remainingUncertain) {
      return `Uses ${formatSeedAmount(usedFromStock, chosenStock.unit)}. Check the packet afterwards to confirm what is left.`;
    }
    const left = Math.max(
      0,
      Math.round((chosenStock.remainingAmount - usedFromStock) * 1000) / 1000,
    );
    return `Uses ${formatSeedAmount(usedFromStock, chosenStock.unit)}, leaving ${formatSeedAmount(left, chosenStock.unit)} in Seed store.`;
  });

  const plantPhotoById = $derived(
    new Map(
      plants.map((plant) => [
        plant.id,
        plant.hasPhoto ? `/api/plants/${plant.id}/photo` : null,
      ]),
    ),
  );
  const filteredSeedStock = $derived(
    filterActiveSeedStock(activeSeedStock, seedStockQuery),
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
    originCountry = stock.originCountry || "GB";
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
          photoUrl: match.hasPhoto ? `/api/plants/${match.id}/photo` : null,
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

  function selectSeedStockItem(item: SeedStockItem) {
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
    supplierId = "";
    sourceReference = "";
    sowBy = "";
    packetSays = "";
    originCountry = "GB";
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
        selectSeedStockItem(matched);
        return;
      }
      const { data } = await api
        .GET("/api/seed-stock/{id}", {
          params: { path: { id: line.seedStockId } },
        })
        .catch(() => ({ data: undefined }));
      if (data?.item && isActiveSeedStock(data.item)) {
        selectSeedStockItem(data.item);
        return;
      }
      problem =
        "That seed packet is no longer active in Seed store. Choose another line or check Seed store.";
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
    originCountry = "GB";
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

  function toggleOriginTab(tab: Exclude<OriginTab, null>) {
    cuttingsMode = false;
    if (originTab === tab) {
      originTab = null;
      return;
    }
    originTab = tab;
    if (tab === "invoice" && !purchasesLoaded && canUsePurchases) {
      void api
        .GET("/api/purchases")
        .then(({ data }) => {
          purchases = Array.isArray(data) ? data : [];
          purchasesLoaded = true;
        })
        .catch(() => {
          purchases = [];
        });
    }
  }

  function toggleCuttingsOrigin() {
    originTab = null;
    if (cuttingsMode) {
      cuttingsMode = false;
      chooseSource("SeedLot");
    } else {
      cuttingsMode = true;
      chooseSource("Cuttings");
    }
  }

  onMount(() =>
    attempt(async () => {
      const fetchPurchases = isOwner && isOn("Purchases");
      const [
        plantsRes,
        suppliersRes,
        locationsRes,
        potRes,
        stockRes,
        purchasesRes,
      ] = await Promise.all([
        api.GET("/api/plants"),
        api.GET("/api/suppliers"),
        api.GET("/api/locations"),
        api.GET("/api/pot-sizes"),
        api.GET("/api/seed-stock"),
        fetchPurchases
          ? api.GET("/api/purchases").catch(() => ({
              data: [] as Schemas["PurchaseResponse"][],
            }))
          : Promise.resolve({
              data: [] as Schemas["PurchaseResponse"][],
            }),
      ]);
      plants = plantsRes.data ?? [];
      suppliers = suppliersRes.data ?? [];
      places = workPlaces(locationsRes.data ?? []);
      potSizes = potRes.data ?? [];
      activeSeedStock = Array.isArray(stockRes.data)
        ? stockRes.data.filter(isActiveSeedStock)
        : [];
      purchases = Array.isArray(purchasesRes.data) ? purchasesRes.data : [];
      purchasesLoaded = fetchPurchases;
      originsLoaded = true;
      const savedLocationId = readRemembered(lastLocationKey);
      const savedPotSizeId = readRemembered(lastPotSizeKey);
      locationId =
        savedLocationId && places.some((place) => place.id === savedLocationId)
          ? savedLocationId
          : (places[0]?.id ?? "");
      potSizeId =
        savedPotSizeId && potSizes.some((size) => size.id === savedPotSizeId)
          ? savedPotSizeId
          : (potSizes[0]?.id ?? "");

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
          originCountry: live?.originCountry ?? prefill.originCountry ?? "GB",
          hasValidPassport:
            live?.hasValidPassport ?? prefill.hasValidPassport ?? false,
          ownSavedSeed: live?.ownSavedSeed ?? prefill.ownSavedSeed ?? false,
        });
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

  onDestroy(() => {
    for (const photo of Object.values(photos)) {
      URL.revokeObjectURL(photo.url);
    }
  });

  function pick(choice: PickedPlant) {
    problem = "";
    picked = choice;
    details = null;
    plantId = choice.kind === "plant" ? choice.id : "";

    if (choice.kind === "species" && packet?.variety && !variety.trim()) {
      variety = packet.variety;
      fromPhoto.variety = true;
    }

    if (choice.kind === "species") {
      void attempt(async () => {
        const { data } = await api.GET("/api/species/{id}/details", {
          params: { path: { id: choice.id } },
        });

        details = data ?? null;
      }, setProblem);
    }

    if (choice.kind !== "species") {
      goTo(2);
    }
  }

  // Each step is a step in the browser's history, so the phone's Back button goes back a step,
  // keeping what was entered, rather than leaving New batch.
  function goTo(next: number) {
    const nextDepth = stepDepth + 1;
    stepStack = [...stepStack.slice(0, nextDepth), next];
    stepDepth = nextDepth;
    stage = next;
    pushSteps({ batchStage: next, batchDepth: nextDepth });
    void focusHeading();
  }

  function jumpBackTo(target: number) {
    if (target < 1 || target >= stage) return;
    problem = "";
    stage = target;
    if (target === 1 && picked?.kind !== "species") {
      picked = null;
    }
    stepStack[stepDepth] = target;
    replaceSteps({ batchStage: target, batchDepth: stepDepth });
    void focusHeading();
  }

  function stepped() {
    const kept = stepOf<number>("batchStage") ?? 1;
    const depth = stepOf<number>("batchDepth") ?? 0;
    stepDepth = Math.max(0, depth);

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
      const prev = stepDepth > 0 ? stepStack[stepDepth - 1] : null;
      if (prev != null && prev < stage) {
        history.back();
      } else {
        jumpBackTo(stage === 4 && chosenStock && whereFromDone ? 2 : stage - 1);
      }
    } else if (picked) {
      picked = null;
    } else {
      onCancel();
    }
  }

  const chosenSupplier = $derived(
    suppliers.find((item) => item.id === supplierId),
  );

  async function reloadSuppliers() {
    suppliers = (await api.GET("/api/suppliers")).data ?? [];
  }

  async function next() {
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
        return;
      }
    }

    // A supplier typed in but not added would be lost: say so rather than carry on without them.
    if (
      stage === 3 &&
      source !== "Cuttings" &&
      !supplierId &&
      newSupplier.trim()
    ) {
      problem = `Press Add supplier to add ${newSupplier.trim()} to your suppliers, or clear the name to carry on without one.`;
      return;
    }

    if (stage === 3 && costProblem) {
      costChecked = true;
      costBox?.focus();
      return;
    }

    if (stage === 2 && chosenStock && whereFromDone) {
      // Where from? is already known from seed stock; still editable via Change on the check step.
      goTo(4);
      return;
    }

    goTo(stage + 1);
  }

  // Jump directly to the chosen step inside New batch without ever overshooting browser history.
  function change(target: number) {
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

  // The answers on "Where from?" must be complete, even if the browser's Forward skipped past it.
  const whereFromDone = $derived(
    originCountry.trim().length === 2 &&
      (source !== "BoughtIn" || !!supplierId),
  );

  /** Everything about to be recorded, each with the step that changes it. */
  const summary = $derived.by(() => {
    const supplier =
      suppliers.find((item) => item.id === supplierId)?.name ??
      (chosenInvoiceLine?.supplierId === supplierId
        ? chosenInvoiceLine.supplierName
        : undefined);
    const country =
      originCountries.find((item) => item.code === originCountry)?.name ??
      originCountry;
    const potSize = potSizes.find((item) => item.id === potSizeId)?.name;
    const photoCount = Object.keys(photos).length;
    const rows: {
      name: string;
      value: string;
      stage: number;
      field?: string;
    }[] = [
      { name: "Plant", value: chosenName, stage: 1 },
      {
        name: counting ? "How many" : "Seed sown",
        // Module trays with a count lead with the cells used, as the tray's page will: "210 cells used in 2½ module
        // trays of 104".
        value:
          containerKind === "Tray" &&
          counting &&
          cellsPerTray != null &&
          quantity <= Math.floor(trays * cellsPerTray)
            ? `${trayLayoutText(trays, cellsPerTray, quantity)}${potSize ? `, ${potSize}` : ""}`
            : `${counting ? quantity : sowing}, ${
                (containerKind === "Tray"
                  ? trayLayoutText(trays, cellsPerTray)?.replace(/^In /, "in ")
                  : null) ??
                `in a ${containerKinds[containerKind].toLowerCase()}`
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
        name: started[source],
        value: onDay(startedOn).replace(/^on /, ""),
        stage: 3,
      },
      ...(purpose !== "ForSale"
        ? [
            {
              name: "Purpose",
              value: batchPurposeLabel(purpose),
              stage: 2,
            },
          ]
        : []),
    ];

    if (source !== "Cuttings") {
      rows.push({
        name: "Supplier",
        value: supplier ?? "Not listed",
        stage: 3,
        field: "supplier",
      });
      if (chosenInvoiceLine) {
        rows.push({
          name: "Invoice",
          value: chosenInvoiceLine.reference
            ? `${chosenInvoiceLine.reference} · ${chosenInvoiceLine.description}`
            : chosenInvoiceLine.description,
          stage: 1,
        });
      }
      if (sourceReference.trim()) {
        rows.push({
          name: "Lot or reference",
          value: sourceReference.trim(),
          stage: 3,
          field: "sourceReference",
        });
      }

      if (source === "SeedLot" && sowBy) {
        rows.push({
          name: "Sow by",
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
              name: "Taken from",
              value:
                mothers.find((item) => item.id === motherId)?.name ??
                "A mother plant",
              stage: 3,
            },
          ]
        : []),
      ...(asksCost
        ? [
            {
              name: seed
                ? "Seed cost"
                : onePlant
                  ? "Cost of the plant"
                  : "Cost of the plants",
              value:
                paid === 0
                  ? "Nothing"
                  : costProblem
                    ? `"${cost.trim()}", which isn't an amount`
                    : paid === null
                      ? "Not added yet"
                      : money(paid),
              stage: 3,
              field: costFromPhoto && !costProblem ? "cost" : undefined,
            },
          ]
        : []),
      { name: "Country of origin", value: country, stage: 3 },
      {
        name: "Photos",
        value: photoCount === 0 ? "None" : String(photoCount),
        stage: 4,
      },
      {
        name: "Place",
        value:
          places.find((item) => item.id === locationId)?.label ?? "Not set",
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
        suppliers = (await api.GET("/api/suppliers")).data ?? [];
        supplierId = data.id;
        newSupplier = "";
        newPassport = "";
        newOther = "";
        problem = "";
      } else {
        problem =
          response.status === 409
            ? "That supplier is already on the list."
            : "Please enter a name.";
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
            ? "That plant was taken off the list. Ask the owner to restore it."
            : "That plant couldn't be added. Please try again.";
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
          ? "That plant is already on the list. Go back and search for it."
          : "Please check the name.";
    }

    return data?.id ?? null;
  }

  async function sendPhotos(batchId: string, savedPlantId: string) {
    let failed = 0;

    for (const [kind, photo] of Object.entries(photos)) {
      // With batch photos turned off only the plant's own picture is kept.
      if (kind !== "Plant" && !isOn("BatchPhotos")) {
        continue;
      }

      const address =
        kind === "Plant"
          ? `/api/plants/${savedPlantId}/photo`
          : `/api/batches/${batchId}/photos?kind=${kind}`;

      try {
        const response = await fetch(address, {
          method: kind === "Plant" ? "PUT" : "POST",
          body: photo.blob,
        });
        failed += response.ok ? 0 : 1;
      } catch {
        failed += 1;
      }
    }

    return failed;
  }

  let pending: ReturnType<typeof work.startBatch> | null = null;
  const start = () =>
    attempt(async () => {
      busy = true;

      try {
        const savedPlantId = await resolvePlant();

        if (!savedPlantId) {
          return;
        }

        plantId = savedPlantId;
        plantMadeFor =
          picked?.kind === "species" ? `${picked.id}|${variety.trim()}` : "";
        pending = retainIdentity(
          work.startBatch(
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
              motherPlantId:
                source === "Cuttings" && motherId ? motherId : null,
              originCountry,
              containerKind,
              ...layoutForRequest(containerKind, trays, cellsPerTray),
              locationId: locationId || null,
              potSizeId: potSizeId || null,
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
            },
            momentOn(startedOn),
          ),
          pending,
        );
        const outcome = await submit(pending);

        if (outcome.kind !== "stored") {
          problem = outcomeProblem(outcome);
          return;
        }

        rememberStartDefaults(locationId, potSizeId);

        const failed = outcome.batchId
          ? await sendPhotos(outcome.batchId, savedPlantId)
          : Object.keys(photos).length;

        onDone(
          `Started ${counting ? `${quantity} ${chosenName}` : `${chosenName} from ${sownAs !== "Unknown" && sowing ? sowing : "seed"}`}. Label: ${outcome.labelCode}${failed > 0 ? `. ${failed} photo${failed === 1 ? "" : "s"} didn't save.` : ""}`,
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
      Read from the photo
    </span>{/if}
{/snippet}

<ActionFrame title={stages[stage - 1]} {problem} onCancel={back} {embedded}>
  <WizardSteps
    steps={stages}
    current={stage}
    label="New batch steps"
    {busy}
    canVisit={(target) => target < stage}
    onSelect={jumpBackTo}
  />
  {#if chosenStock}
    <div class="card origin-banner">
      <span>
        From Seed store: <strong>{chosenStock.description}</strong> · {formatSeedRemaining(
          chosenStock.remainingAmount,
          chosenStock.unit,
          chosenStock.remainingUncertain,
        )}
      </span>
      {#if !prefill}
        <button type="button" class="link-button" onclick={clearChosenStock}>
          Change
        </button>
      {/if}
    </div>
  {:else if chosenInvoiceLine}
    <div class="card origin-banner">
      <span>
        From invoice: <strong>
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
        Change
      </button>
    </div>
  {:else if prefill}
    <div class="card origin-banner">
      <span>From purchase: <strong>{prefill.description}</strong></span>
    </div>
  {/if}

  {#key `${stage}:${confirming ? 1 : 0}`}
    <div class="stack wizard-step">
      {#if stage === 1 && !confirming}
        {#if !prefill && !chosenStock && !chosenInvoiceLine}
          <div class="card stack tight origin-card">
            <h2 class="origin-heading">Where is this batch from?</h2>
            <div class="origin-buttons">
              {#if activeSeedStock.length > 0 || originTab === "seed-stock"}
                <button
                  type="button"
                  class="secondary"
                  aria-pressed={originTab === "seed-stock"}
                  use:tooltip={helpCopy.startBatch.fromSeedStore}
                  onclick={() => toggleOriginTab("seed-stock")}
                >
                  <PackageOpen size={17} aria-hidden="true" />
                  Sow from Seed store ({activeSeedStock.length})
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
                  From a supplier invoice ({invoiceStartableCount})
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
                Take cuttings
              </button>
            </div>

            {#if originTab === "seed-stock"}
              <div class="stack tight origin-panel">
                <label>
                  <span class="visually-hidden">Search seed packets</span>
                  <input
                    type="search"
                    bind:value={seedStockQuery}
                    autocomplete="off"
                    placeholder="Search seed packets by plant, supplier or lot..."
                  />
                </label>
                {#if !originsLoaded}
                  <p class="muted">Loading seed store...</p>
                {:else if activeSeedStock.length === 0}
                  <p class="muted">
                    There are no active seed packets in Seed store yet.
                  </p>
                {:else if filteredSeedStock.length === 0}
                  <p class="muted">No active seed packets match that search.</p>
                {:else}
                  <div class="origin-list" aria-label="Seed store packets">
                    {#each filteredSeedStock as item (item.id)}
                      <button
                        type="button"
                        class="secondary origin-row"
                        onclick={() => selectSeedStockItem(item)}
                      >
                        <PlantThumb
                          url={seedThumb(
                            item,
                            !!plantPhotoById.get(item.plantId ?? ""),
                          )}
                        />
                        <span class="origin-row-body">
                          <strong>{item.plantName ?? item.description}</strong>
                          <span class="origin-row-sub">
                            {[
                              item.locationPath ?? item.locationName,
                              item.supplierName,
                              item.sourceReference
                                ? `Lot ${item.sourceReference}`
                                : null,
                              item.sowBy
                                ? `Sow by ${sowByWords(item.sowBy)}`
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
              </div>
            {:else if originTab === "invoice" && canUsePurchases}
              <div class="stack tight origin-panel">
                <label>
                  <span class="visually-hidden">
                    Search supplier invoice items
                  </span>
                  <input
                    type="search"
                    bind:value={invoiceQuery}
                    autocomplete="off"
                    placeholder="Search by supplier, invoice reference, plant or date..."
                  />
                </label>
                {#if extractedInvoiceLines.startedPlantLines.length > 0}
                  <label class="tick">
                    <input
                      type="checkbox"
                      bind:checked={showStartedInvoiceLines}
                    />
                    Show plant lines that already have a batch ({extractedInvoiceLines
                      .startedPlantLines.length})
                  </label>
                {/if}
                {#if !originsLoaded || !purchasesLoaded}
                  <p class="muted">Loading supplier invoices...</p>
                {:else if visiblePlantLines.length === 0 && visibleSeedLines.length === 0}
                  <p class="muted">
                    {invoiceQuery.trim()
                      ? "No invoice items match that search."
                      : "There are no unstarted plant or seed lines on logged invoices yet."}
                  </p>
                {:else}
                  <div class="origin-list" aria-label="Supplier invoice items">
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
                          {line.quantity}
                          {line.quantity === 1
                            ? "plant"
                            : "plants"}{line.batchCount > 0 ? " · started" : ""}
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
                        <span class="origin-row-meta">Seed store</span>
                      </button>
                    {/each}
                  </div>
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
                      Log a new invoice PDF
                    </button>
                  </div>
                {/if}
              </div>
            {:else if cuttingsMode}
              <div class="origin-cuttings-banner">
                <span>
                  Taking cuttings. Choose the plant below to pick its mother
                  plant.
                </span>
                <button
                  type="button"
                  class="link-button"
                  onclick={toggleCuttingsOrigin}
                >
                  Change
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
            The packet says this is {packetName}. Choose the matching plant
            below.
          </p>
        {/if}
        {#key searchSeed}
          <PlantSearch
            recent={recentPlants}
            onPick={pick}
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
            These came from Wikipedia and are saved with the plant:
            {[
              details.suggestedPosition,
              details.suggestedWatering,
              details.suggestedHardiness,
            ]
              .filter(Boolean)
              .join(". ")}. You can change these under Plants.
          </p>
        {/if}
        <label>
          Variety (if there is one) {@render tag("variety")}
          <input bind:value={variety} oninput={() => forget("variety")} />
        </label>
        <button onclick={next}>Next</button>
        <button class="secondary" onclick={() => (picked = null)}>
          Choose a different plant
        </button>
      {:else if stage === 2}
        <p class="muted">{chosenName}</p>
        {#if packet?.contentsAsPrinted}
          <p class="muted">
            The packet says it holds {packet.contentsAsPrinted.replace(
              /\.$/,
              "",
            )}.
          </p>
        {/if}
        {#if seed}
          <fieldset class="day-picker">
            <legend class="field-label">How much seed went in?</legend>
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
          <Stepper bind:value={quantity} presets={[10, 24, 40, 42, 84]} />
        {:else if sownAs === "About"}
          <p class="muted">
            About how many seeds? Give a guess, or what the packet says.
          </p>
          {@render tag("aboutSeeds")}
          <Stepper bind:value={aboutSeeds} presets={[50, 100, 250, 500]} />
        {:else if sownAs === "Grams"}
          <label>
            Grams of seed <input
              bind:value={grams}
              inputmode="decimal"
              placeholder="0.5"
            />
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
            <p class="muted">How many whole packets?</p>
            <Stepper
              bind:value={packetCount}
              presets={[1, 2, 3, 5].filter(
                (n) => n <= chosenStock!.remainingAmount,
              )}
            />
          {/if}
          <label>
            What does the packet say? (optional) {@render tag("packetSays")}
            <input
              oninput={() => forget("packetSays")}
              bind:value={packetSays}
              maxlength="200"
              placeholder="approx. 250 seeds, or 1 g"
            />
          </label>
        {/if}
        {#if usedExceedsRemaining}
          <div class="card overdraw-callout">
            <p style="margin: 0">
              <strong>Recorded stock is short:</strong>
              {stockRemainderPreview}
            </p>
            <label class="row overdraw-check">
              <input type="checkbox" bind:checked={leaveOverdrawUnmeasured} />
              <span>
                Leave seed used unmeasured for now (I will confirm or adjust the
                packet count afterwards)
              </span>
            </label>
          </div>
        {:else if stockRemainderPreview}
          <p class="muted">{stockRemainderPreview}</p>
        {/if}
        {#if !counting}
          <p class="muted">
            The tray shows how much seed went in until someone counts what's
            come up, either when it germinates or when it's pricked out.
          </p>
        {/if}
        <fieldset class="day-picker">
          <legend class="field-label">What are these plants for?</legend>
          <div
            class="segmented"
            role="group"
            aria-label="What are these plants for?"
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
          Going into
          <select bind:value={containerKind}>
            <option value="Tray">Tray</option>
            <option value="PotGroup">Group of pots</option>
            <option value="BenchLot">Bench lot</option>
            <option value="GardenBed">Garden bed</option>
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
        {/if}
        <label>
          Pot size
          <select bind:value={potSizeId}>
            <option value="">Not set</option>
            {#each potSizes as size (size.id)}
              <option value={size.id}>{size.name}</option>
            {/each}
          </select>
        </label>
        <button onclick={next} disabled={!sowingReady}>Next</button>
      {:else if stage === 3}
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
        {#if chosenInvoiceLine}
          <p class="muted">
            The supplier, arrival date and cost come from the selected invoice
            line. Choose the country of origin below.
          </p>
        {/if}
        {#if madeSeed && source === "SeedLot"}
          <p class="muted">
            This is now set to Seed, because you read a seed packet.
          </p>
        {/if}
        <DayPicker
          bind:value={startedOn}
          label={whenAsked[source]}
          disabled={!!chosenInvoiceLine}
          min={linkedReceivedOn && source === "SeedLot"
            ? linkedReceivedOn
            : null}
        />
        {#if source === "Cuttings" && plantId && isOn("MotherPlants")}
          <label>
            Taken from <select bind:value={motherId}>
              <option value="">No mother plant recorded</option>
              {#each mothers as mother (mother.id)}
                <option value={mother.id}>
                  {mother.name}{mother.locationName
                    ? ` · ${mother.locationName}`
                    : ""}
                </option>
              {/each}
            </select>
          </label>
          {#if !motherId}
            <div class="row">
              <label class="grow">
                Or a new mother plant <input
                  bind:value={newMother}
                  maxlength="100"
                  placeholder="By the door"
                />
              </label>
              {#if newMother.trim()}
                <button type="button" class="secondary" onclick={addMother}>
                  Add this mother plant
                </button>
              {/if}
            </div>
          {/if}
        {/if}
        {#if source !== "Cuttings"}
          <label>
            Supplier {@render tag("supplier")}
            <select
              bind:value={supplierId}
              disabled={!!chosenInvoiceLine}
              onchange={() => forget("supplier")}
            >
              <option value="">Not listed</option>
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
          {#if !supplierId}
            <label>
              New supplier {@render tag("supplier")}
              <input
                bind:value={newSupplier}
                oninput={() => forget("supplier")}
              />
            </label>
            {#if fromPhoto.supplier && newSupplier.trim()}
              <p class="muted">
                {newSupplier.trim()} isn't on your supplier list yet. Press Add supplier
                to add them.
              </p>
            {/if}
            {#if newSupplier.trim()}
              <label>
                Their plant passport number (if known) <input
                  bind:value={newPassport}
                  autocapitalize="characters"
                  placeholder="GB 123456"
                />
              </label>
              <label>
                Other registration numbers <textarea
                  bind:value={newOther}
                  rows="2"
                  placeholder="Seed standards: 12345"
                  aria-describedby="start-batch-other-reg-note"></textarea>
              </label>
              <p class="muted" id="start-batch-other-reg-note">
                {helpCopy.terms.otherRegistrations}
              </p>
              <button class="secondary" onclick={addSupplier}>
                Add supplier
              </button>
            {/if}
          {:else if chosenSupplier}
            <SupplierRegistrations
              supplier={chosenSupplier}
              onSaved={reloadSuppliers}
            />
          {/if}
          <label>
            Lot or reference {@render tag("sourceReference")}
            <input
              bind:value={sourceReference}
              oninput={() => forget("sourceReference")}
            />
          </label>
          {#if source === "SeedLot"}
            <SowByPicker bind:value={sowBy}>{@render tag("sowBy")}</SowByPicker>
          {/if}
        {/if}
        {#if asksCost}
          <label>
            {seed
              ? "What did this seed cost? (£, optional)"
              : onePlant
                ? "What did this plant cost? (£, optional)"
                : "What did these plants cost altogether? (£, optional)"}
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
              {moneyProblem}
            </p>{/if}
          {#if packetPriceWords}<p id="new-cost-packet">
              {packetPriceWords}
            </p>{/if}
          <p class="muted" id="new-cost-help">
            {seed
              ? "Put in what was paid for the seed this batch is sown from, with any VAT included, as it's printed on the packet or the receipt. If only part of a packet is sown, put in roughly that part of its price. You can leave this empty and add it later."
              : onePlant
                ? "Put in what was paid for it, with any VAT included. You can leave this empty and add it later."
                : `Put in what was paid for all ${quantity} of them, with any VAT included, and not the price of one. You can leave this empty and add it later.`}
          </p>
          <label class="tick">
            <input type="checkbox" bind:checked={costNothing} />
            {seed
              ? "It cost nothing, because it was our own seed or a gift."
              : onePlant
                ? "It cost nothing, because it was a gift."
                : "They cost nothing, because they were a gift."}
          </label>
        {:else if isOn("Costs") && linkedPurchaseLineId}
          <p class="muted">
            The cost comes from the purchase, so there's nothing to add here.
          </p>
        {/if}
        <label>
          Country of origin
          <select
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
            <option value="">Choose…</option>
            {#each originCountries as item (item.code)}
              <option value={item.code}>{item.name}</option>
            {/each}
            <option value="other">Somewhere else…</option>
          </select>
        </label>
        {#if otherCountry}
          <label>
            Two-letter country code, as on the passport <input
              bind:value={originCountry}
              maxlength="2"
              autocapitalize="characters"
            />
          </label>
        {/if}
        {#if source === "BoughtIn" && !supplierId}
          <p class="muted">
            Bought-in plants need their supplier, for the passport record.
          </p>
        {/if}
        <button onclick={next} disabled={!whereFromDone}>Next</button>
      {:else if stage === 4}
        <p class="muted">
          Take a photo of anything worth keeping. They're all optional.
        </p>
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
        <button onclick={next}>
          {Object.keys(photos).length > 0 ? "Next" : "Skip photos"}
        </button>
      {:else if stage === 5}
        <label>
          Place
          <select bind:value={locationId}>
            <option value="">Not set</option>
            {#each places as place (place.id)}
              <option value={place.id}>{place.label}</option>
            {/each}
          </select>
        </label>
        <button onclick={next}>Next</button>
      {:else}
        <p class="muted">
          Check these before starting: the label prints with them, and the
          passport record relies on them.
        </p>
        <dl class="facts card batch-check">
          {#each summary as row (row.name)}
            <dt>{row.name}</dt>
            <dd>
              <span>
                {row.value}
                {#if row.field}{@render tag(row.field)}{/if}
              </span>
              <button class="link-button" onclick={() => change(row.stage)}>
                Change<span class="visually-hidden">
                  {row.name.toLowerCase()}
                </span>
              </button>
            </dd>
          {/each}
        </dl>
        {#if !whereFromDone}
          <p class="problem" role="alert">
            "Where from?" isn't finished: bought-in plants need their supplier,
            and every batch its country of origin.
          </p>
        {/if}
        {#if costProblem}
          <p class="problem" role="alert">
            The cost on "Where from?" isn't an amount in pounds and pence.
            Please change it to one, such as 2.99, or leave it empty.
          </p>
        {/if}
        {#if showSeedPassport}
          <SeedPassportFields
            bind:passport={seedPassport}
            botanicalName={seedBotanical ?? ""}
            registration={suppliers.find(
              (supplier) => supplier.id === supplierId,
            )?.passportRegistrationNumber ?? ""}
            receivedOn={linkedReceivedOn ?? startedOn}
            sownOn={startedOn}
            hasSupplier={!!supplierId}
            disabled={busy}
            kind={source === "BoughtIn" ? "BoughtIn" : "SeedLot"}
            {originCountry}
          />
        {/if}
        <button
          disabled={busy ||
            passportIncomplete ||
            !whereFromDone ||
            costProblem ||
            !picked ||
            !sowingReady}
          onclick={start}
        >
          Start batch
        </button>
      {/if}
    </div>
  {/key}
</ActionFrame>

<style>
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

  .origin-row-body strong,
  .origin-row-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
</style>
