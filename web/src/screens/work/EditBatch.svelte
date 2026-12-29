<script lang="ts">
  import Link2 from "@lucide/svelte/icons/link-2";
  import BatchWhere from "./BatchWhere.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { originCountries } from "../../lib/countries";
  import { isoDay, momentOn } from "../../lib/days";
  import { batchChanges, type BatchForm } from "../../lib/batchEdit";
  import { batchPurposeOptions } from "../../lib/batchPurpose";
  import { formatNumber, i18n } from "../../lib/i18n";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
    sowingUsedAmount,
  } from "../../lib/seedStock";
  import { packetShares, sowingChoices } from "../../lib/sowing";
  import { onStepChange } from "../../lib/steps";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import { plantName } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import FormFooter from "../FormFooter.svelte";
  import LoadError from "../LoadError.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import ActionFrame from "./ActionFrame.svelte";
  import BatchPhotos from "./BatchPhotos.svelte";
  import LinkBatchWizard from "./LinkBatchWizard.svelte";
  import SowByPicker from "./SowByPicker.svelte";
  import Stepper from "./Stepper.svelte";
  import SupplierRegistrations from "./SupplierRegistrations.svelte";

  // Correcting a batch after it started. Every correction is kept, with who made it.
  let {
    batchId,
    containerId = null,
    trayLabel = null,
    embedded = false,
    canLinkPurchase = false,
    initialStep = 1,
    onSaved,
    onCancel,
  }: {
    batchId: string;
    containerId?: string | null;
    trayLabel?: string | null;
    embedded?: boolean;
    canLinkPurchase?: boolean;
    initialStep?: EditStep;
    onSaved: (message: string) => void;
    onCancel: () => void;
  } = $props();

  const sources = $derived<{ source: Schemas["BatchSource"]; label: string }[]>(
    [
      { source: "SeedLot", label: i18n.m.work.editBatch.sources.SeedLot },
      { source: "BoughtIn", label: i18n.m.work.editBatch.sources.BoughtIn },
      { source: "Cuttings", label: i18n.m.work.editBatch.sources.Cuttings },
    ],
  );
  const whenAsked = $derived<Record<Schemas["BatchSource"], string>>({
    SeedLot: i18n.m.work.editBatch.whenAsked.SeedLot,
    BoughtIn: i18n.m.work.editBatch.whenAsked.BoughtIn,
    Cuttings: i18n.m.work.editBatch.whenAsked.Cuttings,
  });
  const whenAskedRoughly = $derived<Record<Schemas["BatchSource"], string>>({
    SeedLot: i18n.m.work.editBatch.whenAskedRoughly.SeedLot,
    BoughtIn: i18n.m.work.editBatch.whenAskedRoughly.BoughtIn,
    Cuttings: i18n.m.work.editBatch.whenAskedRoughly.Cuttings,
  });

  type EditStep = 1 | 2 | 3;
  const editSteps = $derived<readonly string[]>([
    i18n.m.work.editBatch.steps.step1,
    i18n.m.work.editBatch.steps.step2,
    i18n.m.work.editBatch.steps.step3,
    i18n.m.work.editBatch.steps.step4,
  ]);
  let linkingSource = $state(false);
  let linkNotice = $state("");

  let details = $state<Schemas["BatchDetails"] | null>(null);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let form = $state<BatchForm | null>(null);
  let before = $state<BatchForm | null>(null);
  let userEditedSeedUsed = $state(false);
  let trackedQuantity = $state<number | null>(null);
  let invalidQuantity = $state<string | null>(null);

  $effect(() => {
    if (!form) return;
    const qty = form.quantity;
    if (trackedQuantity === null) {
      trackedQuantity = qty;
      return;
    }
    if (qty !== trackedQuantity) {
      trackedQuantity = qty;
      syncDerivedSeedUsed();
    }
  });

  const currentPlantLabel = $derived.by(() => {
    const chosen = plants.find(
      (p) => p.id === (form?.plantId ?? details?.plantId),
    );
    return chosen
      ? plantName(chosen.commonName, chosen.variety)
      : i18n.m.work.editBatch.thisBatchFallback;
  });
  const canLinkSource = $derived(
    details !== null &&
      !details.seedStockId &&
      !details.purchaseLineId &&
      !details.hasPurchaseLink &&
      (details.source === "SeedLot" ||
        (details.source === "BoughtIn" &&
          canLinkPurchase &&
          isOn("Purchases"))),
  );
  // Photos save as soon as they're taken; counted so the check page can say so.
  // Only photos added on this visit that are still there.
  let addedPhotos = $state<string[]>([]);
  const photosAdded = $derived(addedPhotos.length);
  let editStep = $state<EditStep>(1);
  const editHistory = createWizardHistory<number>({
    stepKey: "editBatchStep",
    trailKey: "editBatchTrail",
    initialStep: 1,
  });
  let stepHeading = $state<HTMLHeadingElement>();
  let checking = $state(false);
  let problem = $state("");
  let busy = $state(false);

  const setProblem = (message: string) => (problem = message);

  async function focusStepHeading() {
    await tick();
    stepHeading?.focus({ preventScroll: true });
  }

  function step2Problem(): string {
    if (!form) return "";
    const err = i18n.m.work.editBatch.errors;
    if (!sowingValid) {
      if (form.sownAs === "About") {
        return err.aboutRange;
      }
      if (form.sownAs === "Grams") {
        return err.gramsRange;
      }
      return err.packetSaysMax;
    }
    if (
      form.source === "SeedLot" &&
      form.sownAs === "Packet" &&
      form.packetShare === "Whole" &&
      form.sownAmount.trim() !== ""
    ) {
      const count = Number(form.sownAmount);
      if (!Number.isInteger(count) || count < 1 || count > 1_000_000) {
        return err.wholePacketsRange;
      }
    }
    if (details?.seedStockId && (form.seedStockUsed ?? "").trim() !== "") {
      const used = Number(form.seedStockUsed);
      const rounded = Math.round(used * 1000) / 1000;
      if (!Number.isFinite(used) || rounded <= 0 || rounded > 1_000_000) {
        return err.seedUsedPositive;
      }
    }
    if (
      details?.startCanChange &&
      !measuredOtherwise &&
      invalidQuantity != null
    ) {
      return err.quantityRange;
    }
    if (
      form.source === "SeedLot" &&
      form.sownAs === "Counted" &&
      uncounted &&
      form.quantity <= 0
    ) {
      return err.sayHowManySeedsContinue;
    }
    return "";
  }

  function nextEditStep() {
    if (editStep === 2) {
      const issue = step2Problem();
      if (issue) {
        problem = issue;
        void focusStepHeading();
        return;
      }
    }

    problem = "";
    if (editStep < 3) {
      editStep = (editStep + 1) as EditStep;
      editHistory.push(editStep);
      void focusStepHeading();
    }
  }

  function prevEditStep() {
    problem = "";
    if (editStep > 1) {
      const target = (editStep - 1) as EditStep;
      const mode = editHistory.back(target);
      if (mode !== "history") {
        editStep = target;
      }
      void focusStepHeading();
    }
  }

  function step3Problem(): string {
    if (!form) return "";
    if (form.source === "BoughtIn" && !form.supplierId) {
      return i18n.m.work.editBatch.boughtInNeedsSupplier;
    }
    if (!/^[A-Za-z]{2}$/.test(form.originCountry.trim())) {
      return i18n.m.work.editBatch.errors.twoLetterCountry;
    }
    if (form.source === "Cuttings" && form.motherPlant.trim().length > 200) {
      return i18n.m.work.editBatch.errors.motherMax;
    }
    if (
      form.source !== "Cuttings" &&
      form.sourceReference.trim().length > 200
    ) {
      return i18n.m.work.editBatch.errors.referenceMax;
    }
    return "";
  }

  function openCheck() {
    const step2Issue = step2Problem();
    if (step2Issue) {
      editStep = 2;
      problem = step2Issue;
      void focusStepHeading();
      return;
    }
    const step3Issue = step3Problem();
    if (step3Issue) {
      editStep = 3;
      problem = step3Issue;
      void focusStepHeading();
      return;
    }
    problem = "";
    checking = true;
    editHistory.push(4);
  }

  function jumpEditStep(target: number) {
    problem = "";
    const current = checking ? 4 : editStep;
    const mode = editHistory.jumpTo(target, current);
    if (mode !== "history") {
      if (target === 4) {
        checking = true;
      } else {
        checking = false;
        editStep = target as EditStep;
      }
    }
    void focusStepHeading();
  }

  function returnFromCheck() {
    const mode = editHistory.back(editStep);
    if (mode !== "history") {
      checking = false;
    }
    void focusStepHeading();
  }

  async function refreshStartRestrictions() {
    if (!form || !before || !details) return;
    try {
      const { data, response } = await api.GET("/api/batches/{id}", {
        params: { path: { id: batchId } },
      });
      if (response.ok && data) {
        details = data;
        const freshSownAs =
          data.sownAs ?? (data.source === "SeedLot" ? "Counted" : null);
        const freshSownAmount =
          data.sownAmount == null ? "" : String(data.sownAmount);
        const freshStartedOn = data.startedAt
          ? isoDay(new Date(data.startedAt))
          : "";
        const freshQuantity = Number(data.quantity ?? 0);
        const freshPacketShare = data.packetShare ?? null;
        const freshPacketSays = data.packetSays ?? "";

        before = {
          ...before,
          source: data.source,
          startedOn: freshStartedOn,
          quantity: freshQuantity,
          sownAs: freshSownAs,
          sownAmount: freshSownAmount,
          packetShare: freshPacketShare,
          packetSays: freshPacketSays,
          seedStockUsed:
            data.seedStockUsed == null ? "" : String(data.seedStockUsed),
        };
        form = {
          ...form,
          source: data.source,
          startedOn: freshStartedOn,
          quantity: freshQuantity,
          sownAs: freshSownAs,
          sownAmount: freshSownAmount,
          packetShare: freshPacketShare,
          packetSays: freshPacketSays,
          seedStockUsed:
            data.seedStockUsed == null ? "" : String(data.seedStockUsed),
        };
        trackedQuantity = freshQuantity;
        return;
      } else {
        problem = i18n.m.work.editBatch.latestCheckFailed;
      }
    } catch {
      problem = i18n.m.work.editBatch.latestCheckFailed;
    }

    details = { ...details, startCanChange: false };
    form = {
      ...form,
      source: before.source,
      startedOn: before.startedOn,
      quantity: before.quantity,
      sownAs: before.sownAs,
      sownAmount: before.sownAmount,
      packetShare: before.packetShare,
      packetSays: before.packetSays,
    };
  }

  async function refreshAfterLink() {
    await refreshStartRestrictions();
    if (!details || !before || !form) return;
    const freshSupplier = details.supplierId ?? "";
    const freshRef = details.sourceReference ?? "";
    const freshSowBy = details.sowBy ?? "";
    const freshOrigin = details.originCountry;
    before = {
      ...before,
      supplierId: freshSupplier,
      sourceReference: freshRef,
      sowBy: freshSowBy,
      originCountry: freshOrigin,
    };
    form = {
      ...form,
      supplierId: freshSupplier,
      sourceReference: freshRef,
      sowBy: freshSowBy,
      originCountry: freshOrigin,
    };
  }

  let loadError = $state("");
  let loadRetryable = $state(false);
  let lookupFailed = $state<("plants" | "suppliers")[]>([]);

  const lookupFailedMessage = $derived(
    lookupFailed.includes("plants") && lookupFailed.includes("suppliers")
      ? i18n.m.work.editBatch.lookupFailedBoth
      : lookupFailed.includes("plants")
        ? i18n.m.work.editBatch.lookupFailedPlants
        : i18n.m.work.editBatch.lookupFailedSuppliers,
  );

  async function loadBatch() {
    loadError = "";
    loadRetryable = false;
    lookupFailed = [];
    await attempt(
      async () => {
        const [loaded, plantList, supplierList] = await Promise.all([
          api.GET("/api/batches/{id}", { params: { path: { id: batchId } } }),
          api.GET("/api/plants"),
          api.GET("/api/suppliers"),
        ]);

        if (!loaded.response.ok || !loaded.data) {
          details = null;
          form = null;
          if (loaded.response.status === 404) {
            loadError = i18n.m.work.editBatch.notFound;
            loadRetryable = false;
          } else {
            loadError = i18n.m.work.editBatch.loadFailed;
            loadRetryable = true;
          }
          return;
        }

        const missing: ("plants" | "suppliers")[] = [];
        if (plantList.response.ok && plantList.data) {
          // Plants no longer used stay out of the list, unless this batch is one of them.
          plants = plantList.data.filter(
            (plant) => !plant.archived || plant.id === loaded.data?.plantId,
          );
        } else {
          plants = [];
          missing.push("plants");
        }
        if (supplierList.response.ok && supplierList.data) {
          suppliers = supplierList.data;
        } else {
          suppliers = [];
          missing.push("suppliers");
        }
        lookupFailed = missing;
        details = loaded.data;

        before = {
          plantId: details.plantId,
          source: details.source,
          sourceReference: details.sourceReference ?? "",
          supplierId: details.supplierId ?? "",
          motherPlant: details.motherPlant ?? "",
          originCountry: details.originCountry,
          startedOn: details.startedAt
            ? isoDay(new Date(details.startedAt))
            : "",
          quantity: Number(details.quantity ?? 0),
          sowBy: details.sowBy ?? "",
          // Seed recorded before the ways of measuring it existed was counted.
          sownAs:
            details.sownAs ?? (details.source === "SeedLot" ? "Counted" : null),
          sownAmount:
            details.sownAmount == null ? "" : String(details.sownAmount),
          packetShare: details.packetShare ?? null,
          packetSays: details.packetSays ?? "",
          seedStockUsed:
            details.seedStockUsed == null ? "" : String(details.seedStockUsed),
          purpose: details.purpose ?? "ForSale",
        };
        form = { ...before };
        trackedQuantity = form.quantity;
        userEditedSeedUsed = false;
      },
      (message) => {
        loadError = message;
        loadRetryable = true;
      },
    );
  }

  onMount(() => {
    editStep = initialStep;
    editHistory.start(initialStep, false);
    const stop = onStepChange(() => {
      if (linkingSource) return;
      const kept = editHistory.readStep(initialStep);
      if (kept === 4) {
        checking = true;
      } else if (kept >= 1 && kept <= 3) {
        checking = false;
        editStep = kept as EditStep;
      }
      problem = "";
      void focusStepHeading();
    });
    void loadBatch();
    return stop;
  });

  const chosenSupplier = $derived(
    suppliers.find((item) => item.id === form?.supplierId),
  );

  async function reloadSuppliers() {
    try {
      const { data, response } = await api.GET("/api/suppliers");
      if (response.ok && data) {
        suppliers = data;
        lookupFailed = lookupFailed.filter((item) => item !== "suppliers");
      } else {
        problem = i18n.m.work.editBatch.suppliersRefreshFailed;
      }
    } catch {
      problem = i18n.m.work.editBatch.suppliersRefreshOffline;
    }
  }

  // Seed sown without a count stays that way: only a count gives it a number.
  const uncounted = $derived(
    !!details &&
      !!details.startedAt &&
      Number(details.quantity) === 0 &&
      !!details.sownAs &&
      details.sownAs !== "Counted",
  );

  // Measured another way than a count, so the tray has no number until it's counted.
  const measuredOtherwise = $derived(
    !!form &&
      form.source === "SeedLot" &&
      !!form.sownAs &&
      form.sownAs !== "Counted",
  );
  function syncDerivedSeedUsed() {
    if (
      !form ||
      !details?.seedStockId ||
      !details.seedStockUnit ||
      !sowingCanChange ||
      userEditedSeedUsed
    ) {
      return;
    }

    const sownAs = form.sownAs ?? "Counted";
    if (sownAs === "Counted" && form.quantity <= 0) {
      return;
    }
    const packetCount =
      sownAs === "Packet" &&
      form.packetShare === "Whole" &&
      Number(form.sownAmount || 1) > 1
        ? Number(form.sownAmount)
        : 1;
    const derived = sowingUsedAmount({
      unit: details.seedStockUnit,
      sownAs,
      packetShare: form.packetShare ?? "Part",
      packetCount,
      quantity: form.quantity,
      aboutSeeds: Number(form.sownAmount || 0),
      grams: form.sownAmount,
      seedsPerPacket:
        details.seedStockSeedsPerPacket != null
          ? Number(details.seedStockSeedsPerPacket)
          : null,
    });
    if (derived != null) {
      form.seedStockUsed = String(derived);
    } else if (!(before?.seedStockUsed ?? "").trim()) {
      form.seedStockUsed = "";
    }
  }

  // How the seed went in can move between counted and not while nothing has been recorded since.
  const sowingCanChange = $derived(
    !!details &&
      !!form &&
      form.source === "SeedLot" &&
      (uncounted || details.startCanChange),
  );

  const changes = $derived(
    form && before ? batchChanges(before, form, plants, suppliers) : [],
  );
  const otherCountry = $derived(
    !!form &&
      !originCountries.some((item) => item.code === form!.originCountry),
  );
  // Received passports and split batches keep their own details, so say so when the details they share change.
  const keptElsewhere = $derived.by(() => {
    if (!details || !before || !form) {
      return "";
    }

    const beforeSupplier =
      before.source === "Cuttings" ? "" : before.supplierId;
    const afterSupplier = form.source === "Cuttings" ? "" : form.supplierId;
    const sharedChanged =
      before.plantId !== form.plantId ||
      before.source !== form.source ||
      beforeSupplier !== afterSupplier ||
      before.originCountry.trim().toUpperCase() !==
        form.originCountry.trim().toUpperCase();

    if (!sharedChanged) {
      return "";
    }

    const passports = Number(details.receivedPassports);
    const splits = Number(details.splitInto);

    return [
      passports > 0
        ? i18n.plural(i18n.m.work.editBatch.keptReceivedPassports, passports)
        : "",
      splits > 0
        ? i18n.plural(i18n.m.work.editBatch.keptSplitBatches, splits)
        : "",
    ]
      .filter(Boolean)
      .join(" ");
  });

  // Like the server: about so many is a whole number up to 1,000,000, grams are positive up to 10,000.
  const sowingValid = $derived.by(() => {
    if (!form || !measuredOtherwise) {
      return true;
    }
    if (form.sownAs === "About") {
      const trimmed = form.sownAmount.trim();
      const value = Number(trimmed);
      return (
        trimmed !== "" &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 1_000_000
      );
    }
    if (form.sownAs === "Grams") {
      const trimmed = form.sownAmount.trim();
      const value = Number(trimmed);
      return (
        trimmed !== "" && Number.isFinite(value) && value > 0 && value <= 10_000
      );
    }
    if (form.sownAs === "Packet") {
      return form.packetSays.trim().length <= 200;
    }
    return true;
  });

  const ready = $derived(
    !!form &&
      /^[A-Za-z]{2}$/.test(form.originCountry.trim()) &&
      (form.source !== "BoughtIn" || !!form.supplierId) &&
      (form.source === "Cuttings"
        ? form.motherPlant.trim().length <= 200
        : form.sourceReference.trim().length <= 200) &&
      sowingValid,
  );

  /** The new start keeps its time of day, but never lands in the future. */
  function startedAt(day: string): string {
    const moment = momentOn(day, new Date(details!.startedAt!));
    return new Date(moment) > new Date() ? new Date().toISOString() : moment;
  }

  const save = () =>
    attempt(async () => {
      if (!form || !before || !details) {
        return;
      }

      busy = true;

      try {
        if (
          form.source === "SeedLot" &&
          form.sownAs === "Counted" &&
          uncounted &&
          form.quantity <= 0
        ) {
          problem = i18n.m.work.editBatch.errors.sayHowManySeedsSave;
          return;
        }

        const startChanged =
          (!!details.startedAt || details.startDateUnknown) &&
          (form.startedOn !== before.startedOn ||
            form.quantity !== before.quantity);
        const cuttings = form.source === "Cuttings";
        const seedUsedChanged =
          !!details.seedStockId &&
          (form.seedStockUsed ?? "").trim() !==
            (before.seedStockUsed ?? "").trim();
        const trimmedSeedUsed = (form.seedStockUsed ?? "").trim();
        const wholePacketCount =
          form.source === "SeedLot" &&
          form.sownAs === "Packet" &&
          form.packetShare === "Whole" &&
          Number(form.sownAmount || 1) > 1
            ? Number(form.sownAmount)
            : null;
        const { response, error } = await api.PUT("/api/batches/{id}", {
          params: { path: { id: batchId } },
          body: {
            plantId: form.plantId,
            source: form.source,
            sourceReference: cuttings ? null : optional(form.sourceReference),
            supplierId: cuttings ? null : form.supplierId || null,
            motherPlant: cuttings ? optional(form.motherPlant) : null,
            sowBy: form.source === "SeedLot" && form.sowBy ? form.sowBy : null,
            sownAs: form.source === "SeedLot" ? form.sownAs : null,
            sownAmount:
              form.source === "SeedLot" &&
              (form.sownAs === "About" || form.sownAs === "Grams")
                ? Number(form.sownAmount)
                : wholePacketCount,
            packetShare:
              form.source === "SeedLot" && form.sownAs === "Packet"
                ? (form.packetShare ?? "Part")
                : null,
            packetSays:
              form.source === "SeedLot" && form.sownAs === "Packet"
                ? form.packetSays.trim() || null
                : null,
            originCountry: form.originCountry.trim().toUpperCase(),
            startedAt:
              startChanged && form.startedOn !== before.startedOn
                ? startedAt(form.startedOn)
                : null,
            quantity:
              !measuredOtherwise &&
              startChanged &&
              form.quantity !== before.quantity
                ? form.quantity
                : null,
            seedStockUsed: seedUsedChanged
              ? trimmedSeedUsed
                ? Math.round(Number(trimmedSeedUsed) * 1000) / 1000
                : null
              : null,
            updateSeedStockUsed: seedUsedChanged,
            purpose: form.purpose ?? "ForSale",
          },
        });

        const err = i18n.m.work.editBatch.errors;
        if (response.ok) {
          onSaved(
            i18n.t(i18n.m.work.editBatch.savedDone, {
              code: details.traceabilityCode,
            }),
          );
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "CountInstead"
        ) {
          const isSeed = form.source === "SeedLot";
          checking = false;
          editStep = 2;
          await refreshStartRestrictions();
          problem = isSeed ? err.countInsteadSeed : err.countInsteadOther;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
            "LinkedSource" ||
          (error as { problem?: string } | undefined)?.problem ===
            "LinkedSeedStock"
        ) {
          checking = false;
          editStep = 1;
          problem = err.linkedSource;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "SeedOnly"
        ) {
          checking = false;
          editStep = 1;
          problem = err.seedOnly;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "OnSite"
        ) {
          checking = false;
          editStep = 1;
          problem = err.onSite;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "ExceedsRemainingSeed"
        ) {
          checking = false;
          editStep = 2;
          problem = err.exceedsRemainingSeed;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "SeedStockClosed"
        ) {
          checking = false;
          editStep = 2;
          problem = err.seedStockClosed;
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
            "BatchHasSales" ||
          (error as { problem?: string } | undefined)?.problem ===
            "BatchHasIssuedPassports" ||
          (error as { problem?: string } | undefined)?.problem ===
            "BatchIsReady"
        ) {
          const refused = error as { problem?: string; message?: string };
          checking = false;
          editStep = 1;
          problem =
            refused.message ??
            (refused.problem === "BatchHasSales"
              ? err.batchHasSales
              : refused.problem === "BatchHasIssuedPassports"
                ? err.batchHasIssuedPassports
                : err.batchIsReady);
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "StartLocked"
        ) {
          // Work was recorded meanwhile: refresh the locked start fields while keeping unrelated edits.
          checking = false;
          editStep = 2;
          await refreshStartRestrictions();
          problem = err.startLocked;
          void focusStepHeading();
        } else {
          checking = false;
          if (response.status === 400) {
            if (step2Problem()) {
              editStep = 2;
            } else if (step3Problem()) {
              editStep = 3;
            }
          }
          problem =
            response.status === 400
              ? err.badRequest
              : response.status === 404
                ? err.batchMissing
                : err.saveGeneric;
          void focusStepHeading();
        }
      } finally {
        busy = false;
      }
    }, setProblem);

  // While the form is up its finishing bar has the way out, and says what went wrong beside the button pressed.
  const formShown = $derived(
    !loadError &&
      !!form &&
      !!details &&
      lookupFailed.length === 0 &&
      !linkingSource,
  );
</script>

<ActionFrame
  title={checking
    ? i18n.m.work.editBatch.checkTitle
    : i18n.t(i18n.m.work.editBatch.title, {
        code: details?.traceabilityCode ?? "",
      })}
  problem={formShown && (!checking || changes.length > 0) ? "" : problem}
  {embedded}
  hideBack={formShown}
  onCancel={checking ? returnFromCheck : onCancel}
>
  {#if loadError}
    {#if loadRetryable}
      <LoadError message={loadError} onRetry={() => void loadBatch()} />
    {:else}
      <p class="problem" role="alert">{loadError}</p>
    {/if}
  {:else if !form || !details}
    <p class="muted">{i18n.m.common.loading}</p>
  {:else if lookupFailed.length > 0}
    <LoadError message={lookupFailedMessage} onRetry={() => void loadBatch()} />
  {:else if linkingSource && details}
    <LinkBatchWizard
      {batchId}
      traceabilityCode={details.traceabilityCode}
      plantId={details.plantId}
      plantLabel={currentPlantLabel}
      source={details.source}
      isOwner={canLinkPurchase}
      onLinked={async (message) => {
        linkingSource = false;
        linkNotice = message;
        await refreshAfterLink();
        void focusStepHeading();
      }}
      onCancel={() => (linkingSource = false)}
    />
  {:else if checking}
    <WizardSteps
      steps={editSteps}
      current={4}
      label={i18n.m.work.editBatch.stepsAria}
      {busy}
      canVisit={(target) => target < 4}
      onSelect={jumpEditStep}
    />
    <div class="stack wizard-step">
      {#if changes.length === 0}
        <p class="muted">
          {photosAdded > 0
            ? i18n.plural(i18n.m.work.editBatch.onlyPhotosChanged, photosAdded)
            : i18n.m.work.editBatch.nothingChanged}
        </p>
        <button type="button" class="secondary" onclick={returnFromCheck}>
          {i18n.m.work.editBatch.backToBatch}
        </button>
      {:else}
        <p class="muted">{i18n.m.work.editBatch.correctionsKeptNote}</p>
        <dl class="facts card batch-check">
          {#each changes as change (change.name)}
            <dt>{change.name}</dt>
            <dd>
              <span>
                <s>{change.before || i18n.m.work.editBatch.changes.notSet}</s> →
                {change.after || i18n.m.work.editBatch.changes.notSet}
              </span>
            </dd>
          {/each}
        </dl>
        {#if keptElsewhere}<p class="caution">{keptElsewhere}</p>{/if}
        <FormFooter
          primaryLabel={i18n.m.work.editBatch.saveChanges}
          saving={busy}
          onPrimary={save}
          secondaryLabel={i18n.m.work.editBatch.changeSomethingElse}
          onSecondary={returnFromCheck}
          cancelLabel={i18n.m.common.cancel}
          {onCancel}
          {problem}
        />
      {/if}
    </div>
  {:else}
    {#if linkNotice}<p class="card done" role="status">{linkNotice}</p>{/if}
    <WizardSteps
      steps={editSteps}
      current={editStep}
      label={i18n.m.work.editBatch.stepsAria}
      {busy}
      canVisit={(target) => target < editStep}
      onSelect={jumpEditStep}
    />

    {#key editStep}
      <div class="stack wizard-step">
        <h2 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
          {editSteps[editStep - 1]}
        </h2>
        {#if editStep === 1}
          <p class="muted">{i18n.m.work.editBatch.step1Intro}</p>

          {#if isOn("BatchPhotos")}
            <BatchPhotos
              {batchId}
              {containerId}
              kinds={["Packet", "Label", "Packaging"]}
              askWith={trayLabel ? { trayLabel } : {}}
              onAdded={(id) => (addedPhotos = [...addedPhotos, id])}
              onRemoved={(id) =>
                (addedPhotos = addedPhotos.filter((added) => added !== id))}
            />
            <p class="muted">{i18n.m.work.editBatch.photosSavedNote}</p>
          {/if}

          <BatchWhere {batchId} />

          <label>
            {i18n.m.work.editBatch.plantLabel}
            <select
              bind:value={form.plantId}
              disabled={!!details.motherPlantId}
            >
              {#each plants as plant (plant.id)}
                <option value={plant.id}>
                  {plant.commonName}{plant.variety ? ` '${plant.variety}'` : ""}
                </option>
              {/each}
            </select>
          </label>

          <div class="segmented">
            {#each sources as item (item.source)}
              <button
                type="button"
                aria-pressed={form.source === item.source}
                disabled={(uncounted ||
                  !details.startCanChange ||
                  !!details.motherPlantId) &&
                  form.source !== item.source}
                onclick={() => (form!.source = item.source)}
              >
                {item.label}
              </button>
            {/each}
          </div>
          {#if !details.startCanChange && !details.motherPlantId}
            <p class="muted">{i18n.m.work.editBatch.otherWorkRecordedSource}</p>
          {:else if details.motherPlantId}
            <p class="muted">{i18n.m.work.editBatch.motherPlantLockedSource}</p>
          {:else if uncounted}
            <p class="muted">{i18n.m.work.editBatch.uncountedLockedSource}</p>
          {/if}

          <fieldset class="day-picker">
            <legend class="field-label">
              {i18n.m.work.editBatch.purposeLegend}
            </legend>
            <div
              class="segmented"
              role="group"
              aria-label={i18n.m.work.editBatch.purposeLegend}
            >
              {#each batchPurposeOptions as option (option.value)}
                <button
                  type="button"
                  aria-pressed={(form.purpose ?? "ForSale") === option.value}
                  onclick={() => (form!.purpose = option.value)}
                >
                  {option.label}
                </button>
              {/each}
            </div>
            <p class="muted">
              {batchPurposeOptions.find(
                (item) => item.value === (form?.purpose ?? "ForSale"),
              )?.hint}
            </p>
          </fieldset>
        {:else if editStep === 2}
          {#if details.startCanChange && (form.startedOn || details.startDateUnknown)}
            <p class="muted">{i18n.m.work.editBatch.step2Intro}</p>
          {/if}

          {#if sowingCanChange}
            <fieldset class="day-picker">
              <legend class="field-label">
                {i18n.m.work.editBatch.howMuchSeedLegend}
              </legend>
              <div class="segmented two">
                {#each sowingChoices.filter((choice) => details!.startCanChange || choice.measure !== "Counted") as choice (choice.measure)}
                  <button
                    type="button"
                    aria-pressed={form.sownAs === choice.measure}
                    onclick={() => {
                      if (form!.sownAs !== choice.measure) {
                        form!.sownAs = choice.measure;
                        form!.sownAmount = "";
                        form!.packetShare =
                          choice.measure === "Packet"
                            ? (form!.packetShare ?? "Part")
                            : null;
                      }
                      syncDerivedSeedUsed();
                    }}
                  >
                    {choice.label}
                  </button>
                {/each}
              </div>
            </fieldset>
            {#if form.sownAs === "About" || form.sownAs === "Grams"}
              <label>
                {form.sownAs === "About"
                  ? i18n.m.work.editBatch.aboutHowManySeedsLabel
                  : i18n.m.work.editBatch.gramsOfSeedLabel}
                <input
                  bind:value={form.sownAmount}
                  oninput={syncDerivedSeedUsed}
                  inputmode="decimal"
                />
              </label>
            {:else if form.sownAs === "Packet"}
              <div class="segmented">
                {#each packetShares as item (item.share)}
                  <button
                    type="button"
                    aria-pressed={form.packetShare === item.share}
                    onclick={() => {
                      if (form!.packetShare !== item.share) {
                        form!.packetShare = item.share;
                        form!.sownAmount = "";
                      }
                      syncDerivedSeedUsed();
                    }}
                  >
                    {item.label}
                  </button>
                {/each}
              </div>
              {#if form.packetShare === "Whole"}
                <label>
                  {i18n.m.work.editBatch.wholePacketsLabel}
                  <input
                    bind:value={form.sownAmount}
                    oninput={syncDerivedSeedUsed}
                    inputmode="numeric"
                    placeholder="1"
                  />
                </label>
              {/if}
              <label>
                {i18n.m.work.editBatch.packetSaysLabel}
                <input bind:value={form.packetSays} maxlength="200" />
              </label>
            {/if}
            {#if measuredOtherwise}
              <p class="muted">
                {i18n.m.work.editBatch.sownWithoutCountingNote}
              </p>
              {#if !uncounted}
                <p class="caution">
                  {i18n.t(i18n.m.work.editBatch.quantityWillClearWarning, {
                    quantity: formatNumber(
                      Number(before?.quantity ?? 0),
                      i18n.locale,
                    ),
                  })}
                </p>
              {/if}
            {/if}
          {/if}

          {#if details.startDateUnknown}
            <!-- Put in as plants already growing by someone who didn't know when they started. -->
            <DayPicker
              bind:value={form.startedOn}
              label={whenAskedRoughly[form.source]}
              quickChoices="none"
              unknown={!form.startedOn}
              unknownLabel={i18n.m.work.editBatch.iDontKnow}
            />
          {/if}
          {#if details.startCanChange && (form.startedOn || details.startDateUnknown)}
            {#if !details.startDateUnknown}
              <DayPicker
                bind:value={form.startedOn}
                label={whenAsked[form.source]}
              />
            {/if}
            {#if !measuredOtherwise}
              <p class="field-label">
                {form.source === "SeedLot"
                  ? i18n.m.work.editBatch.howManySeedsWentIn
                  : i18n.m.work.editBatch.howManyToStartWith}
              </p>
              <Stepper
                bind:value={form.quantity}
                bind:invalidEntry={invalidQuantity}
              />
            {/if}
          {:else if details.startedAt && form.startedOn}
            <!-- Work recorded since stays after the start, so it can only move earlier. -->
            <DayPicker
              bind:value={form.startedOn}
              label={whenAsked[form.source]}
              max={before?.startedOn}
            />
            {#if uncounted}
              <p class="muted">
                {i18n.m.work.editBatch.otherWorkUncountedHint}
              </p>
            {:else}
              <p class="muted">
                {i18n.t(i18n.m.work.editBatch.otherWorkStartedWithHint, {
                  quantity: formatNumber(Number(details.quantity), i18n.locale),
                })}
              </p>
            {/if}
          {:else if details.startDateUnknown}
            <p class="muted">
              {i18n.t(i18n.m.work.editBatch.otherWorkUnknownDateHint, {
                quantity: formatNumber(Number(details.quantity), i18n.locale),
              })}
            </p>
          {:else}
            <p class="muted">{i18n.m.work.editBatch.noStartEventHint}</p>
          {/if}

          {#if details.seedStockId && details.seedStockUnit}
            <div class="card stack tight">
              <label>
                {i18n.t(i18n.m.work.editBatch.usedFromSeedStoreLabel, {
                  unit: seedUnitLabel(details.seedStockUnit, 2),
                })}
                <input
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  bind:value={form.seedStockUsed}
                  oninput={() => (userEditedSeedUsed = true)}
                  placeholder={i18n.m.work.editBatch.leaveBlankIfNotSure}
                />
              </label>
              <p class="muted" style="margin: 0">
                {i18n.t(i18n.m.work.editBatch.currentSeedBalance, {
                  balance: formatSeedRemaining(
                    details.seedStockRemainingAmount ?? 0,
                    details.seedStockUnit,
                    details.seedStockRemainingUncertain,
                  ),
                })}
              </p>
              <div class="row">
                {#if details.seedStockUnit === "Packets"}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      form!.seedStockUsed = "1";
                      userEditedSeedUsed = true;
                    }}
                  >
                    {i18n.t(i18n.m.work.editBatch.wholePacketPreset, {
                      amount: formatSeedAmount(1, "Packets"),
                    })}
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      form!.seedStockUsed = "0.5";
                      userEditedSeedUsed = true;
                    }}
                  >
                    {i18n.m.work.editBatch.halfPacketPreset}
                  </button>
                {/if}
                <button
                  type="button"
                  class="secondary"
                  aria-pressed={(form.seedStockUsed ?? "").trim() === ""}
                  onclick={() => {
                    form!.seedStockUsed = "";
                    userEditedSeedUsed = true;
                  }}
                >
                  {i18n.m.work.editBatch.notSure}
                </button>
              </div>
            </div>
          {/if}
        {:else}
          <p class="muted">
            {form.source === "Cuttings"
              ? i18n.m.work.editBatch.step3CuttingsIntro
              : i18n.m.work.editBatch.step3OtherIntro}
          </p>

          {#if form.source === "Cuttings"}
            {#if details.motherPlantId}
              <p class="muted">
                {i18n.t(i18n.m.work.editBatch.motherPlantLockedNote, {
                  mother: form.motherPlant,
                })}
              </p>
            {:else}
              <label>
                {i18n.m.work.editBatch.motherPlantLabel}
                <input bind:value={form.motherPlant} />
              </label>
            {/if}
          {:else}
            <label>
              {i18n.m.work.editBatch.supplierLabel}
              <select bind:value={form.supplierId}>
                <option value="">{i18n.m.work.editBatch.notListed}</option>
                {#each suppliers as supplier (supplier.id)}
                  <option value={supplier.id}>{supplier.name}</option>
                {/each}
              </select>
            </label>
            {#if chosenSupplier}
              <SupplierRegistrations
                supplier={chosenSupplier}
                onSaved={reloadSuppliers}
              />
            {/if}
            <label>
              {i18n.m.work.editBatch.lotOrReferenceLabel}
              <input
                bind:value={form.sourceReference}
                aria-describedby="edit-batch-lot-note"
              />
            </label>
            <p class="muted" id="edit-batch-lot-note">
              {i18n.m.work.editBatch.lotOrReferenceHint}
            </p>
            {#if form.source === "SeedLot"}
              <SowByPicker bind:value={form.sowBy} />
            {/if}
          {/if}

          <label>
            {i18n.m.work.editBatch.originCountryLabel}
            <select
              aria-describedby="edit-batch-origin-note"
              value={otherCountry ? "other" : form.originCountry}
              onchange={(event) => {
                const chosen = event.currentTarget.value;
                form!.originCountry = chosen === "other" ? "" : chosen;
              }}
            >
              {#each originCountries as item (item.code)}
                <option value={item.code}>{item.name}</option>
              {/each}
              <option value="other">
                {i18n.m.work.editBatch.somewhereElse}
              </option>
            </select>
          </label>
          <p class="muted" id="edit-batch-origin-note">
            {i18n.m.work.editBatch.originCountryHint}
          </p>
          {#if otherCountry}
            <label>
              {i18n.m.work.editBatch.twoLetterCodeLabel}
              <input
                bind:value={form.originCountry}
                maxlength="2"
                autocapitalize="characters"
              />
            </label>
          {/if}
          {#if form.source === "BoughtIn" && !form.supplierId}
            <p class="muted">{i18n.m.work.editBatch.boughtInNeedsSupplier}</p>
          {/if}
          {#if canLinkSource}
            <div class="card stack tight">
              <strong>{i18n.m.work.editBatch.notLinkedHeading}</strong>
              <p class="muted">{i18n.m.work.editBatch.notLinkedBody}</p>
              <div>
                <button
                  type="button"
                  class="secondary"
                  disabled={busy}
                  onclick={() => (linkingSource = true)}
                >
                  <Link2 size={16} aria-hidden="true" />
                  {i18n.m.work.editBatch.sayWhereItCameFrom}
                </button>
              </div>
            </div>
          {/if}
        {/if}
      </div>
    {/key}

    <FormFooter
      {problem}
      primaryLabel={editStep < 3
        ? i18n.m.common.next
        : i18n.m.work.editBatch.checkTheChanges}
      primaryDisabled={busy || (editStep === 3 && !ready)}
      onPrimary={editStep < 3 ? nextEditStep : openCheck}
      secondaryLabel={editStep < 3
        ? i18n.m.work.editBatch.skipOptionalDetails
        : ""}
      secondaryDisabled={busy || !ready}
      onSecondary={openCheck}
      backLabel={editStep > 1 ? i18n.m.common.back : ""}
      backDisabled={busy}
      onBack={prevEditStep}
      cancelLabel={i18n.m.common.cancel}
      {onCancel}
    />
  {/if}
</ActionFrame>
