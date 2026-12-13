<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Link2 from "@lucide/svelte/icons/link-2";
  import BatchWhere from "./BatchWhere.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { originCountries } from "../../lib/countries";
  import { isoDay, momentOn } from "../../lib/days";
  import { batchChanges, type BatchForm } from "../../lib/batchEdit";
  import { batchPurposeOptions } from "../../lib/batchPurpose";
  import {
    formatSeedAmount,
    formatSeedRemaining,
    seedUnitLabel,
    sowingUsedAmount,
  } from "../../lib/seedStock";
  import { packetShares, sowingChoices } from "../../lib/sowing";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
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
    embedded = false,
    canLinkPurchase = false,
    initialStep = 1,
    onSaved,
    onCancel,
  }: {
    batchId: string;
    embedded?: boolean;
    canLinkPurchase?: boolean;
    initialStep?: EditStep;
    onSaved: (message: string) => void;
    onCancel: () => void;
  } = $props();

  const sources: { source: Schemas["BatchSource"]; label: string }[] = [
    { source: "SeedLot", label: "Seed" },
    { source: "BoughtIn", label: "Bought in" },
    { source: "Cuttings", label: "Cuttings" },
  ];
  const whenAsked: Record<Schemas["BatchSource"], string> = {
    SeedLot: "When were they sown?",
    BoughtIn: "When did they arrive?",
    Cuttings: "When were the cuttings taken?",
  };

  type EditStep = 1 | 2 | 3;
  const editSteps: readonly string[] = [
    "Core batch details",
    "Starting date and count",
    "Supplier, lot and origin",
    "Check changes",
  ];
  let linkingSource = $state(false);
  let linkNotice = $state("");

  let details = $state<Schemas["BatchDetails"] | null>(null);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let form = $state<BatchForm | null>(null);
  let before = $state<BatchForm | null>(null);
  let userEditedSeedUsed = $state(false);
  let trackedQuantity = $state<number | null>(null);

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
    return chosen ? plantName(chosen.commonName, chosen.variety) : "this batch";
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
    if (!sowingValid) {
      if (form.sownAs === "About") {
        return "Please enter a whole number of seeds between 1 and 1,000,000 before continuing.";
      }
      if (form.sownAs === "Grams") {
        return "Please enter the weight of seed in grams, greater than 0 and up to 10,000.";
      }
      return "Keep what the packet says to 200 characters or fewer.";
    }
    if (
      form.source === "SeedLot" &&
      form.sownAs === "Packet" &&
      form.packetShare === "Whole" &&
      form.sownAmount.trim() !== ""
    ) {
      const count = Number(form.sownAmount);
      if (!Number.isInteger(count) || count < 1 || count > 1_000_000) {
        return "Please enter a whole number of packets between 1 and 1,000,000 before continuing.";
      }
    }
    if (details?.seedStockId && (form.seedStockUsed ?? "").trim() !== "") {
      const used = Number(form.seedStockUsed);
      const rounded = Math.round(used * 1000) / 1000;
      if (!Number.isFinite(used) || rounded <= 0 || rounded > 1_000_000) {
        return "Enter a positive seed amount used (at least 0.001), or choose Not sure.";
      }
    }
    if (
      form.source === "SeedLot" &&
      form.sownAs === "Counted" &&
      uncounted &&
      form.quantity <= 0
    ) {
      return "Please say how many seeds went in before continuing.";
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
      void focusStepHeading();
    }
  }

  function prevEditStep() {
    problem = "";
    if (editStep > 1) {
      editStep = (editStep - 1) as EditStep;
      void focusStepHeading();
    }
  }

  function step3Problem(): string {
    if (!form) return "";
    if (form.source === "BoughtIn" && !form.supplierId) {
      return "Bought-in plants need their supplier, for the passport record.";
    }
    if (!/^[A-Za-z]{2}$/.test(form.originCountry.trim())) {
      return "Please enter a two-letter country code, as on the passport.";
    }
    if (form.source === "Cuttings" && form.motherPlant.trim().length > 200) {
      return "Keep the mother plant name to 200 characters or fewer.";
    }
    if (
      form.source !== "Cuttings" &&
      form.sourceReference.trim().length > 200
    ) {
      return "Keep the lot or reference to 200 characters or fewer.";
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
  }

  function returnFromCheck() {
    checking = false;
    void focusStepHeading();
  }

  async function refreshStartRestrictions() {
    if (!form || !before || !details) return;
    try {
      const { data } = await api.GET("/api/batches/{id}", {
        params: { path: { id: batchId } },
      });
      if (data) {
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
      }
    } catch {
      // Fall back to locking the start fields from the initial snapshot.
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

  onMount(() => {
    editStep = initialStep;
    return attempt(async () => {
      const [loaded, plantList, supplierList] = await Promise.all([
        api.GET("/api/batches/{id}", { params: { path: { id: batchId } } }),
        api.GET("/api/plants"),
        api.GET("/api/suppliers"),
      ]);

      // Plants no longer used stay out of the list, unless this batch is one of them.
      plants = (plantList.data ?? []).filter(
        (plant) => !plant.archived || plant.id === loaded.data?.plantId,
      );
      suppliers = supplierList.data ?? [];
      details = loaded.data ?? null;

      if (!details) {
        problem = "That batch couldn't be found.";
        return;
      }

      before = {
        plantId: details.plantId,
        source: details.source,
        sourceReference: details.sourceReference ?? "",
        supplierId: details.supplierId ?? "",
        motherPlant: details.motherPlant ?? "",
        originCountry: details.originCountry,
        startedOn: details.startedAt ? isoDay(new Date(details.startedAt)) : "",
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
    }, setProblem);
  });

  const chosenSupplier = $derived(
    suppliers.find((item) => item.id === form?.supplierId),
  );

  async function reloadSuppliers() {
    suppliers = (await api.GET("/api/suppliers")).data ?? [];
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
    if (!details) {
      return "";
    }

    const shared = ["Plant", "Source", "Supplier", "Country of origin"];

    if (!changes.some((change) => shared.includes(change.name))) {
      return "";
    }

    const passports = Number(details.receivedPassports);
    const splits = Number(details.splitInto);

    return [
      passports > 0
        ? `${passports === 1 ? "Its received passport keeps" : `Its ${passports} received passports keep`} what was printed on ${passports === 1 ? "it" : "them"}; add a new one if the plants came with another.`
        : "",
      splits > 0
        ? `${splits === 1 ? "The batch split from it keeps" : `The ${splits} batches split from it keep`} their own details.`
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
          problem = "Say how many seeds went in.";
          return;
        }

        const startChanged =
          !!details.startedAt &&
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

        if (response.ok) {
          onSaved(`Batch ${details.traceabilityCode} corrected`);
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "CountInstead"
        ) {
          const isSeed = form.source === "SeedLot";
          checking = false;
          editStep = 2;
          await refreshStartRestrictions();
          problem = isSeed
            ? "Other work has been recorded on this tray since it was sown, so it can't change between counted and not. Use Count on the tray to give it a number."
            : "Say how many it started with.";
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
            "LinkedSource" ||
          (error as { problem?: string } | undefined)?.problem ===
            "LinkedSeedStock"
        ) {
          checking = false;
          editStep = 1;
          problem =
            "This batch is linked to seed stock or a supplier invoice, so its plant and source type must stay compatible with that link.";
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "SeedOnly"
        ) {
          checking = false;
          editStep = 1;
          problem =
            "That would leave a tray in a seed store or box. Move it to a greenhouse, bench or bed first.";
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "OnSite"
        ) {
          checking = false;
          editStep = 1;
          problem =
            "That would leave the tray on a site, and trays can't stand on a site. Move it to a greenhouse, bench or bed first.";
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "ExceedsRemainingSeed"
        ) {
          checking = false;
          editStep = 2;
          problem =
            "That amount is more than the seed left in Seed store. Check the packet balance or enter a smaller amount.";
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem ===
          "SeedStockClosed"
        ) {
          checking = false;
          editStep = 2;
          problem =
            "This seed lot has been marked finished or discarded, so its seed usage cannot be changed.";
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
              ? "This batch already has recorded sales, so it must stay marked for sale."
              : refused.problem === "BatchHasIssuedPassports"
                ? "Customer plant passports have already been issued for this batch, so it must stay marked for sale."
                : "This batch is currently marked ready for sale. Undo the ready step on the tray before changing its purpose.");
          void focusStepHeading();
        } else if (
          (error as { problem?: string } | undefined)?.problem === "StartLocked"
        ) {
          // Work was recorded meanwhile: refresh the locked start fields while keeping unrelated edits.
          checking = false;
          editStep = 2;
          await refreshStartRestrictions();
          problem =
            "Other work has been recorded on these plants since, so how they started, the day and the number can't be changed. Use Count to correct the number.";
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
              ? "That couldn't be saved. Please check the sowing amount, supplier and two-letter country code."
              : response.status === 404
                ? "That batch no longer exists."
                : "That couldn't be saved. Please try again.";
          void focusStepHeading();
        }
      } finally {
        busy = false;
      }
    }, setProblem);
</script>

<ActionFrame
  title={checking
    ? "Check the changes"
    : `Edit batch ${details?.traceabilityCode ?? ""}`}
  {problem}
  {embedded}
  onCancel={checking ? returnFromCheck : onCancel}
>
  {#if !form || !details}
    <p class="muted">Loading…</p>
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
      label="Edit batch steps"
      {busy}
      canVisit={(target) => target < 4}
      onSelect={(target) => {
        checking = false;
        editStep = target as 1 | 2 | 3;
        void focusStepHeading();
      }}
    />
    <div class="stack wizard-step">
      {#if changes.length === 0}
        <p class="muted">
          {photosAdded > 0
            ? `The ${photosAdded === 1 ? "photo is" : "photos are"} saved. Nothing else has changed.`
            : "Nothing has changed."}
        </p>
        <button type="button" class="secondary" onclick={returnFromCheck}>
          Back to the batch
        </button>
      {:else}
        <p class="muted">
          These corrections are kept with your name, and show on the batch's
          trace report.
        </p>
        <dl class="facts card batch-check">
          {#each changes as change (change.name)}
            <dt>{change.name}</dt>
            <dd>
              <span>
                <s>{change.before || "Not set"}</s> → {change.after ||
                  "Not set"}
              </span>
            </dd>
          {/each}
        </dl>
        {#if keptElsewhere}<p class="caution">{keptElsewhere}</p>{/if}
        <button type="button" disabled={busy} onclick={save}>
          Save changes
        </button>
        <button type="button" class="secondary" onclick={returnFromCheck}>
          Change something else
        </button>
      {/if}
    </div>
  {:else}
    {#if linkNotice}<p class="card done" role="status">{linkNotice}</p>{/if}
    <WizardSteps
      steps={editSteps}
      current={editStep}
      label="Edit batch steps"
      {busy}
      canVisit={(target) => target < editStep}
      onSelect={(target) => {
        problem = "";
        editStep = target as 1 | 2 | 3;
        void focusStepHeading();
      }}
    />

    {#key editStep}
      <div class="stack wizard-step">
        <h2 class="wizard-step-title" tabindex="-1" bind:this={stepHeading}>
          {editSteps[editStep - 1]}
        </h2>
        {#if editStep === 1}
          <p class="muted">
            Change the plant or how this batch started, move its trays, or add
            packet and label photos. Photos and tray moves are saved straight
            away.
          </p>

          {#if isOn("BatchPhotos")}
            <BatchPhotos
              {batchId}
              kinds={["Packet", "Label", "Packaging"]}
              onAdded={(id) => (addedPhotos = [...addedPhotos, id])}
              onRemoved={(id) =>
                (addedPhotos = addedPhotos.filter((added) => added !== id))}
            />
            <p class="muted">Photos are saved as soon as they're taken.</p>
          {/if}

          <BatchWhere {batchId} />

          <label>
            Plant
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
          {#if details.startCanChange && form.startedOn}
            <p class="muted">
              Correct when this batch started and how many seeds or plants went
              in.
            </p>
          {/if}

          {#if sowingCanChange}
            <fieldset class="day-picker">
              <legend class="field-label">How much seed went in?</legend>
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
                  ? "About how many seeds"
                  : "Grams of seed"}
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
                  How many whole packets? (optional)
                  <input
                    bind:value={form.sownAmount}
                    oninput={syncDerivedSeedUsed}
                    inputmode="numeric"
                    placeholder="1"
                  />
                </label>
              {/if}
              <label>
                What does the packet say? (optional) <input
                  bind:value={form.packetSays}
                  maxlength="200"
                />
              </label>
            {/if}
            {#if measuredOtherwise}
              <p class="muted">
                They were sown without counting, so the number will come from
                counting them when they germinate or are pricked out.
              </p>
              {#if !uncounted}
                <p class="caution">
                  The tray's {before?.quantity} will go, and it shows as not counted
                  until someone counts it.
                </p>
              {/if}
            {/if}
          {/if}

          {#if details.startCanChange && form.startedOn}
            <DayPicker
              bind:value={form.startedOn}
              label={whenAsked[form.source]}
            />
            {#if !measuredOtherwise}
              <p class="field-label">
                {form.source === "SeedLot"
                  ? "How many seeds went in"
                  : "How many to start with"}
              </p>
              <Stepper bind:value={form.quantity} />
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
                Other work has been recorded on these plants since sowing, so
                the sowing day can only move earlier. You can still adjust how
                much seed went in and how much was used from Seed store.
              </p>
            {:else}
              <p class="muted">
                This batch started with {details.quantity}. Other work has been
                recorded on these plants since, so the day can only move
                earlier, and how they started and the number stay as they are.
                Use Count to correct the number.
              </p>
            {/if}
          {:else}
            <p class="muted">
              This batch didn't start with a sowing, an arrival or cuttings, so
              how it started, the day and the number can't be changed here.
            </p>
          {/if}

          {#if details.seedStockId && details.seedStockUnit}
            <div class="card stack tight">
              <label>
                Used from Seed store ({seedUnitLabel(details.seedStockUnit, 2)})
                <input
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  bind:value={form.seedStockUsed}
                  oninput={() => (userEditedSeedUsed = true)}
                  placeholder="Leave blank if not sure"
                />
              </label>
              <p class="muted" style="margin: 0">
                Current balance in Seed store: {formatSeedRemaining(
                  details.seedStockRemainingAmount ?? 0,
                  details.seedStockUnit,
                  details.seedStockRemainingUncertain,
                )}.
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
                    Whole packet (1 {formatSeedAmount(1, "Packets").split(
                      " ",
                    )[1]})
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      form!.seedStockUsed = "0.5";
                      userEditedSeedUsed = true;
                    }}
                  >
                    Half packet (0.5)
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
                  Not sure
                </button>
              </div>
            </div>
          {/if}
        {:else}
          <p class="muted">
            {form.source === "Cuttings"
              ? "Record the mother plant and country of origin for this batch's trace record."
              : "Record the supplier, lot reference, sow-by date and country of origin for the passport and trace record."}
          </p>

          {#if form.source === "Cuttings"}
            {#if details.motherPlantId}
              <p class="muted">
                These cuttings came from {form.motherPlant}, and they stay with
                that mother plant.
              </p>
            {:else}
              <label>
                Mother plant <input bind:value={form.motherPlant} />
              </label>
            {/if}
          {:else}
            <label>
              Supplier
              <select bind:value={form.supplierId}>
                <option value="">Not listed</option>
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
              Lot or reference <input bind:value={form.sourceReference} />
            </label>
            {#if form.source === "SeedLot"}
              <SowByPicker bind:value={form.sowBy} />
            {/if}
          {/if}

          <label>
            Country of origin
            <select
              value={otherCountry ? "other" : form.originCountry}
              onchange={(event) => {
                const chosen = event.currentTarget.value;
                form!.originCountry = chosen === "other" ? "" : chosen;
              }}
            >
              {#each originCountries as item (item.code)}
                <option value={item.code}>{item.name}</option>
              {/each}
              <option value="other">Somewhere else…</option>
            </select>
          </label>
          {#if otherCountry}
            <label>
              Two-letter country code, as on the passport <input
                bind:value={form.originCountry}
                maxlength="2"
                autocapitalize="characters"
              />
            </label>
          {/if}
          {#if form.source === "BoughtIn" && !form.supplierId}
            <p class="muted">
              Bought-in plants need their supplier, for the passport record.
            </p>
          {/if}
          {#if canLinkSource}
            <div class="card stack tight">
              <strong>Not linked to seed stock or an invoice yet</strong>
              <p class="muted">
                Connect this batch to its seed stock or supplier invoice to pull
                in its cost and passport details automatically.
              </p>
              <div>
                <button
                  type="button"
                  class="secondary"
                  disabled={busy}
                  onclick={() => (linkingSource = true)}
                >
                  <Link2 size={16} aria-hidden="true" />
                  Link to seed stock or invoice
                </button>
              </div>
            </div>
          {/if}
        {/if}
      </div>
    {/key}

    <div class="row wizard-actions">
      {#if editStep > 1}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={prevEditStep}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
      {/if}
      {#if editStep < 3}
        <button type="button" disabled={busy} onclick={nextEditStep}>
          Next
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="secondary"
          disabled={busy || !ready}
          onclick={openCheck}
        >
          Skip optional details
        </button>
      {:else}
        <button type="button" disabled={busy || !ready} onclick={openCheck}>
          Check the changes
        </button>
      {/if}
    </div>
  {/if}
</ActionFrame>
