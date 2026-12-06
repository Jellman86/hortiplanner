<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import FileUp from "@lucide/svelte/icons/file-up";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import Plus from "@lucide/svelte/icons/plus";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onDestroy, onMount } from "svelte";
  import { api } from "../../api/client";
  import { assistant } from "../../lib/assistant.svelte";
  import { originCountries } from "../../lib/countries";
  import { dayLabel } from "../../lib/dates";
  import { isoDay } from "../../lib/days";
  import { draftFormLines } from "../../lib/invoiceDraft";
  import type { LifecycleRef } from "../../lib/lifecycles";
  import { purchaseLineKinds } from "../../lib/purchaseLines";
  import { lineVat, purchaseTotals } from "../../lib/purchaseVat";
  import type { ReadingState } from "../../lib/readingProgress";
  import { formatSeedAmount, seedStockPrefill } from "../../lib/seedStock";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import {
    prepareReceiptFile,
    readInvoice as sendInvoice,
    type ReadEngine,
  } from "../../lib/upload";
  import { money, plantName, type BatchPrefill } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import ReadingProgress from "../ReadingProgress.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import StartBatch from "../work/StartBatch.svelte";

  type OriginMode = "upload" | "existing" | "no-invoice";

  interface DraftLine {
    key: string;
    description: string;
    quantity: string;
    net: string;
    vatRate: number;
    vat: string;
    vatTyped: boolean;
    kind: Schemas["PurchaseLineKind"];
    unsureReason: string | null;
  }

  interface StockMatchDraft {
    stock: Schemas["SeedStockResponse"];
    plantId: string;
    locationId: string;
    lot: string;
    seedsPerPacket: string;
    sowBy: string;
    originCountry: string;
    addingPlant: boolean;
    newCommonName: string;
    newVariety: string;
    newBotanical: string;
  }

  let {
    isOwner = false,
    onCancel,
    onComplete,
  }: {
    isOwner?: boolean;
    onCancel: () => void;
    onComplete: (ref: LifecycleRef | null, notice: string) => Promise<void>;
  } = $props();

  const steps = [
    "Origin & invoice",
    "Match & store",
    "Sow or store",
    "Live timeline",
  ];

  let step = $state<1 | 2 | 3>(1);
  // svelte-ignore state_referenced_locally
  let originMode = $state<OriginMode>(isOwner ? "upload" : "no-invoice");
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);

  // Reference lists
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let locations = $state<Schemas["LocationResponse"][]>([]);
  let existingPurchases = $state<Schemas["PurchaseResponse"][]>([]);
  let existingQuery = $state("");

  // Step 1: Upload / manual invoice state
  const today = () => isoDay(new Date());
  let pendingFile = $state<File | null>(null);
  let reading = $state(false);
  let readingState = $state<ReadingState | null>(null);
  let readAbort: AbortController | null = null;
  let showInvoiceForm = $state(false);

  let supplierId = $state("");
  let newSupplierName = $state("");
  let purchasedOn = $state(today());
  let reference = $state("");
  let draftLines = $state<DraftLine[]>([makeEmptyLine("Seed")]);
  let savedPurchaseId = $state<string | null>(null);
  let savedPlantPrefills = $state<BatchPrefill[]>([]);

  // Step 1: No-invoice seed stock quick form
  let noInvoiceKind = $state<"seed" | "batch">("seed");
  let quickDesc = $state("");
  let quickUnit = $state<Schemas["SeedStockUnit"]>("Packets");
  let quickAmount = $state("1");
  let quickPlantId = $state("");
  let quickLot = $state("");
  let quickOrigin = $state("GB");

  // Step 2: Match plants & seed store state
  let stockDrafts = $state<StockMatchDraft[]>([]);

  // Step 3: Sow now state
  let sowingTarget = $state<BatchPrefill | null>(null);
  let sowingLifecycleRef = $state<LifecycleRef | null>(null);
  let selectedStockIndex = $state(0);

  const canReadWithAi = $derived(assistant.canAsk);
  const filteredExisting = $derived.by(() => {
    const q = existingQuery.trim().toLowerCase();
    const active = existingPurchases.filter((p) => !p.voided);
    if (!q) return active.slice(0, 12);
    return active
      .filter((p) =>
        [
          p.supplierName,
          p.reference,
          p.purchasedOn,
          ...p.lines.map((l) => l.description),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 12);
  });

  const vatPreview = $derived(
    purchaseTotals(
      draftLines.map((l) => ({
        net: l.net,
        vatRate: l.vatRate,
        vat: l.vat,
        vatTyped: l.vatTyped,
      })),
    ),
  );

  function makeEmptyLine(
    kind: Schemas["PurchaseLineKind"] = "Seed",
  ): DraftLine {
    return {
      key: crypto.randomUUID(),
      description: "",
      quantity: "1",
      net: "",
      vatRate: 0,
      vat: "",
      vatTyped: false,
      kind,
      unsureReason: null,
    };
  }

  onMount(async () => {
    const [supRes, plantRes, locRes, purRes] = await Promise.all([
      api.GET("/api/suppliers"),
      api.GET("/api/plants"),
      api.GET("/api/locations"),
      isOwner ? api.GET("/api/purchases") : Promise.resolve({ data: [] }),
    ]);
    suppliers = (supRes.data ?? []).filter((s) => !s.archived);
    plants = (plantRes.data ?? []).filter((p) => !p.archived);
    locations = (locRes.data ?? []).filter((l) => !l.archived);
    existingPurchases = purRes.data ?? [];
  });

  onDestroy(() => {
    readAbort?.abort();
  });

  async function handleFileChosen(event: Event, engine: ReadEngine) {
    const input = event.currentTarget as HTMLInputElement;
    const raw = input.files?.[0];
    input.value = "";
    if (!raw) return;

    problem = "";
    notice = "";
    reading = true;
    readAbort?.abort();
    readAbort = new AbortController();
    readingState = { stage: "Sending", percent: null };

    try {
      const prepared = await prepareReceiptFile(raw);
      pendingFile = prepared;
      const result = await sendInvoice(
        prepared,
        (state) => (readingState = state),
        readAbort.signal,
        engine,
      );
      if (result.kind === "cancelled") return;
      if (result.kind === "failed") {
        problem =
          result.reason ||
          "Could not read that invoice. You can still enter the details below.";
        showInvoiceForm = true;
        return;
      }

      const draft = result.draft;
      if (draft.date) purchasedOn = draft.date;
      if (draft.reference) reference = draft.reference;
      if (draft.supplierId) {
        supplierId = draft.supplierId;
        newSupplierName = "";
      } else if (draft.supplierName) {
        supplierId = "";
        newSupplierName = draft.supplierName;
      }

      const mapped = draftFormLines(draft, {
        standard: 20,
        reduced: 5,
        known: true,
      });
      if (mapped.length > 0) {
        draftLines = mapped.map((line) => ({
          key: crypto.randomUUID(),
          description: line.description,
          quantity: line.quantity,
          net: line.net,
          vatRate: line.vatRate,
          vat: line.vat,
          vatTyped: line.vatTyped,
          kind: line.kind,
          unsureReason: line.unsureReason,
        }));
      }
      showInvoiceForm = true;
      notice = `Read ${draftLines.length} ${draftLines.length === 1 ? "line" : "lines"} from the invoice. Check the details below and continue.`;
    } catch {
      problem =
        "Could not read that invoice file. You can still enter the invoice details below.";
      showInvoiceForm = true;
    } finally {
      reading = false;
    }
  }

  function addDraftLine() {
    draftLines = [...draftLines, makeEmptyLine("Seed")];
  }

  function removeDraftLine(key: string) {
    if (draftLines.length <= 1) return;
    draftLines = draftLines.filter((l) => l.key !== key);
  }

  function buildStockDrafts(
    stocks: Schemas["SeedStockResponse"][],
  ): StockMatchDraft[] {
    return stocks.map((stock) => ({
      stock,
      plantId:
        stock.plantId && plants.some((p) => p.id === stock.plantId)
          ? stock.plantId
          : "",
      locationId: stock.locationId ?? "",
      lot: stock.sourceReference ?? "",
      seedsPerPacket:
        stock.seedsPerPacket != null ? String(stock.seedsPerPacket) : "",
      sowBy: stock.sowBy ?? "",
      originCountry: stock.originCountry || "GB",
      addingPlant: false,
      newCommonName: "",
      newVariety: "",
      newBotanical: "",
    }));
  }

  async function saveInvoiceAndAdvance(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    notice = "";

    const validLines = draftLines.filter((l) => l.description.trim() !== "");
    if (validLines.length === 0) {
      problem = "Add at least one invoice line with a description.";
      return;
    }

    busy = true;
    try {
      await attempt(
        async () => {
          let resolvedSupplierId = supplierId;
          if (!resolvedSupplierId) {
            const name = newSupplierName.trim();
            if (!name) {
              problem = "Choose a supplier or enter a new supplier name.";
              return;
            }
            const createdSup = await api.POST("/api/suppliers", {
              body: {
                name,
                contactName: null,
                phone: null,
                email: null,
                address: null,
                accountReference: null,
                supplies: validLines.some((l) => l.kind === "Seed")
                  ? "Seeds"
                  : "Plants",
                typicalLeadTimeDays: null,
                passportRegistrationNumber: null,
                notes: null,
              },
            });
            if (!createdSup.response.ok || !createdSup.data?.id) {
              problem = "Could not create that supplier. Check the name.";
              return;
            }
            resolvedSupplierId = createdSup.data.id;
            supplierId = resolvedSupplierId;
            const supRefresh = await api.GET("/api/suppliers");
            suppliers = (supRefresh.data ?? []).filter((s) => !s.archived);
          }

          const vats = lineVat(validLines);
          const payloadLines = validLines.map((line, index) => {
            const net = Number.parseFloat(line.net.trim() || "0");
            const computedVat = Number.parseFloat(vats[index] || "0");
            const qty = line.quantity.trim()
              ? Number.parseFloat(line.quantity.trim())
              : null;
            return {
              description: line.description.trim(),
              quantity: qty !== null && Number.isFinite(qty) ? qty : null,
              netCost: Number.isFinite(net) ? Number(net.toFixed(2)) : 0,
              vat: Number.isFinite(computedVat)
                ? Number(computedVat.toFixed(2))
                : 0,
              kind: line.kind,
            };
          });

          const created = await api.POST("/api/purchases", {
            body: {
              id: crypto.randomUUID(),
              supplierId: resolvedSupplierId,
              purchasedOn,
              reference: optional(reference),
              notes: null,
              lines: payloadLines,
            },
          });
          if (!created.response.ok || !created.data?.id) {
            problem =
              "Could not save that supplier invoice. Check the date, amounts, and lines.";
            return;
          }

          const purchaseId = created.data.id;
          savedPurchaseId = purchaseId;

          if (pendingFile) {
            try {
              await fetch(`/api/purchases/${purchaseId}/receipts`, {
                method: "POST",
                body: pendingFile,
              });
            } catch {
              // Receipt upload is best-effort once the purchase is saved.
            }
          }

          await loadPurchaseIntoStep2(purchaseId, resolvedSupplierId);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function pickExistingPurchase(purchase: Schemas["PurchaseResponse"]) {
    busy = true;
    problem = "";
    notice = "";
    try {
      await attempt(
        async () => {
          savedPurchaseId = purchase.id;
          await loadPurchaseIntoStep2(purchase.id, purchase.supplierId);
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function loadPurchaseIntoStep2(purchaseId: string, supId: string) {
    const [stocksRes, purchaseRes] = await Promise.all([
      api.GET("/api/seed-stock", { params: { query: { purchaseId } } }),
      api.GET("/api/purchases/{id}", { params: { path: { id: purchaseId } } }),
    ]);
    const stocks = stocksRes.data ?? [];
    const purchase = purchaseRes.data;
    const plantLines = (purchase?.lines ?? []).filter(
      (l) => l.kind === "Plants",
    );
    savedPlantPrefills = plantLines.map((line) => ({
      supplierId: supId,
      purchaseLineId: line.id,
      quantity: Math.max(0, Math.round(Number(line.quantity ?? 0))),
      description: line.description,
      source: "BoughtIn",
      sourceReference: purchase?.reference ?? undefined,
    }));

    if (stocks.length > 0) {
      stockDrafts = buildStockDrafts(stocks);
      selectedStockIndex = 0;
      step = 2;
      return;
    }

    if (savedPlantPrefills.length > 0) {
      sowingTarget = savedPlantPrefills[0];
      sowingLifecycleRef = null;
      step = 3;
      return;
    }

    await onComplete(
      null,
      "Invoice saved. Add a Seed or Plants line to track it in Production.",
    );
  }

  async function createNoInvoiceSeedStock(event: SubmitEvent) {
    event.preventDefault();
    problem = "";
    const amount = Number.parseFloat(quickAmount.trim());
    if (!quickDesc.trim()) {
      problem = "Describe the seed packet or variety.";
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      problem = "Enter an initial amount greater than zero.";
      return;
    }

    busy = true;
    try {
      await attempt(
        async () => {
          const created = await api.POST("/api/seed-stock", {
            body: {
              id: crypto.randomUUID(),
              description: quickDesc.trim(),
              unit: quickUnit,
              initialAmount: amount,
              plantId: optional(quickPlantId),
              supplierId: null,
              locationId: null,
              seedsPerPacket: null,
              packetSays: null,
              sourceReference: optional(quickLot),
              sowBy: null,
              originCountry: quickOrigin || "GB",
              supplierDocumentRef: null,
              notes: null,
            },
          });
          if (!created.response.ok || !created.data?.id) {
            problem = "Could not save that seed stock item.";
            return;
          }
          const detailRes = await api.GET("/api/seed-stock/{id}", {
            params: { path: { id: created.data.id } },
          });
          if (detailRes.data?.item) {
            stockDrafts = buildStockDrafts([detailRes.data.item]);
            selectedStockIndex = 0;
            step = 2;
          } else {
            await onComplete(
              { kind: "seed-stock", id: created.data.id },
              "Seed stock added to Production.",
            );
          }
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function startNoInvoiceBatch(source: Schemas["BatchSource"]) {
    problem = "";
    sowingTarget = {
      supplierId: "",
      quantity: 0,
      description: "",
      source,
    };
    sowingLifecycleRef = null;
    step = 3;
  }

  async function createInlinePlant(index: number) {
    const draft = stockDrafts[index];
    if (!draft.newCommonName.trim()) {
      problem = "Enter a common name for the new plant.";
      return;
    }
    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const res = await api.POST("/api/plants", {
            body: {
              commonName: draft.newCommonName.trim(),
              variety: optional(draft.newVariety),
              botanicalName: optional(draft.newBotanical),
              category: null,
              position: null,
              watering: null,
              hardiness: null,
              xylellaHost: null,
              protectedVariety: false,
              prices: null,
            },
          });
          if (!res.response.ok || !res.data?.id) {
            problem = "Could not add that plant (it may already exist).";
            return;
          }
          const refreshed = await api.GET("/api/plants");
          plants = (refreshed.data ?? []).filter((p) => !p.archived);
          draft.plantId = res.data.id;
          draft.addingPlant = false;
          draft.newCommonName = "";
          draft.newVariety = "";
          draft.newBotanical = "";
          notice = "Added the new plant and matched it to this seed stock.";
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  async function saveMatchesAndAdvance(event: SubmitEvent) {
    event.preventDefault();
    busy = true;
    problem = "";
    try {
      await attempt(
        async () => {
          for (const draft of stockDrafts) {
            const s = draft.stock;
            const parsedPerPkt = draft.seedsPerPacket.trim()
              ? Number.parseInt(draft.seedsPerPacket.trim(), 10)
              : null;
            const res = await api.PUT("/api/seed-stock/{id}", {
              params: { path: { id: s.id } },
              body: {
                description: s.description,
                unit: s.unit,
                initialAmount: s.initialAmount,
                plantId: optional(draft.plantId),
                supplierId: s.supplierId ?? null,
                locationId: optional(draft.locationId),
                seedsPerPacket:
                  parsedPerPkt !== null &&
                  Number.isFinite(parsedPerPkt) &&
                  parsedPerPkt > 0
                    ? parsedPerPkt
                    : null,
                packetSays: s.packetSays ?? null,
                sourceReference: optional(draft.lot),
                sowBy: optional(draft.sowBy),
                originCountry: draft.originCountry || "GB",
                supplierDocumentRef: s.supplierDocumentRef ?? null,
                notes: s.notes ?? null,
              },
            });
            if (!res.response.ok) {
              problem = `Could not save ${s.description}. Check the fields and try again.`;
              return;
            }
            const updated = await api.GET("/api/seed-stock/{id}", {
              params: { path: { id: s.id } },
            });
            if (updated.data?.item) {
              draft.stock = updated.data.item;
            }
          }
          sowingTarget = null;
          step = 3;
        },
        (msg) => (problem = msg),
      );
    } finally {
      busy = false;
    }
  }

  function startSowingSelectedStock() {
    const draft = stockDrafts[selectedStockIndex] ?? stockDrafts[0];
    if (!draft) return;
    sowingLifecycleRef = { kind: "seed-stock", id: draft.stock.id };
    sowingTarget = seedStockPrefill(draft.stock);
  }

  async function finishInSeedStore() {
    const target = stockDrafts[selectedStockIndex] ?? stockDrafts[0];
    const ref: LifecycleRef | null = target
      ? { kind: "seed-stock", id: target.stock.id }
      : null;
    await onComplete(
      ref,
      stockDrafts.length > 1
        ? `Saved ${stockDrafts.length} seed stock lifecycles in the seed store.`
        : "Lifecycle saved in the seed store.",
    );
  }

  async function handleStartBatchDone(message: string) {
    await onComplete(sowingLifecycleRef, message);
  }
</script>

<section
  class="card stack new-lifecycle-wizard"
  aria-label="New plant lifecycle"
>
  <div class="row wizard-top">
    <div>
      <h2>New plant lifecycle</h2>
      <p class="muted">
        Start from a supplier invoice for unbroken UK Plant Passport provenance,
        or record cuttings and existing seed seamlessly.
      </p>
    </div>
    <button type="button" class="secondary compact-btn" onclick={onCancel}>
      Cancel
    </button>
  </div>

  <WizardSteps
    {steps}
    current={step}
    label="New plant lifecycle steps"
    {busy}
    canVisit={(n) => n < step && !sowingTarget}
    onSelect={(n) => {
      if (n === 1 || n === 2) step = n;
    }}
  />

  {#if notice}
    <p class="status-banner" role="status">
      <Check size={16} aria-hidden="true" />
      <span>{notice}</span>
    </p>
  {/if}
  {#if problem}
    <p class="error-banner" role="alert">{problem}</p>
  {/if}

  {#if step === 1}
    <div
      class="origin-options"
      role="group"
      aria-label="Choose how to start this lifecycle"
    >
      {#if isOwner}
        <button
          type="button"
          class="secondary origin-option"
          aria-pressed={originMode === "upload"}
          onclick={() => (originMode = "upload")}
        >
          <FileUp size={18} aria-hidden="true" />
          <strong>1. Upload supplier invoice</strong>
          <span class="muted">
            Upload a PDF or photo to read with AI or OCR, or type the invoice in
            manually.
          </span>
        </button>
        <button
          type="button"
          class="secondary origin-option"
          aria-pressed={originMode === "existing"}
          onclick={() => (originMode = "existing")}
        >
          <PackageOpen size={18} aria-hidden="true" />
          <strong>2. Pick an existing invoice</strong>
          <span class="muted">
            Select a supplier invoice already saved under Buying and continue
            its lifecycle.
          </span>
        </button>
      {/if}
      <button
        type="button"
        class="secondary origin-option"
        aria-pressed={originMode === "no-invoice"}
        onclick={() => (originMode = "no-invoice")}
      >
        <Sprout size={18} aria-hidden="true" />
        <strong>
          {isOwner ? "3. Start without an invoice" : "Start a crop or seed lot"}
        </strong>
        <span class="muted">
          Own cuttings, saved seed, or an older packet. You can link an invoice
          later.
        </span>
      </button>
    </div>

    {#if originMode === "upload" && isOwner}
      <div class="upload-dropzone stack">
        <div>
          <strong>Upload a supplier invoice PDF or photo</strong>
          <p class="muted">
            Extracts the supplier, invoice reference, date, net and VAT, packet
            counts, and lot details.
          </p>
        </div>
        <div class="row upload-actions">
          {#if canReadWithAi}
            <label class="button-like primary-like">
              <Sparkles size={16} aria-hidden="true" />
              <span>Upload &amp; read with AI</span>
              <input
                type="file"
                accept="application/pdf,image/*"
                class="visually-hidden"
                disabled={reading || busy}
                onchange={(e) => void handleFileChosen(e, "ai")}
              />
            </label>
          {/if}
          <label class="button-like">
            <ScanText size={16} aria-hidden="true" />
            <span
              >{canReadWithAi ? "Read with OCR" : "Upload & read invoice"}</span
            >
            <input
              type="file"
              accept="application/pdf,image/*"
              class="visually-hidden"
              disabled={reading || busy}
              onchange={(e) => void handleFileChosen(e, "local")}
            />
          </label>
          <button
            type="button"
            class="secondary compact-btn"
            onclick={() => (showInvoiceForm = true)}
          >
            Enter invoice manually
          </button>
        </div>

        {#if reading && readingState}
          <ReadingProgress
            stage={readingState.stage}
            percent={readingState.percent}
            page={readingState.page}
            pages={readingState.pages}
            onCancel={() => {
              readAbort?.abort();
              reading = false;
            }}
          />
        {/if}
      </div>

      {#if showInvoiceForm}
        <form class="stack wizard-form" onsubmit={saveInvoiceAndAdvance}>
          <div class="wizard-field-grid">
            <label>
              Supplier
              <select bind:value={supplierId}>
                <option value="">New supplier…</option>
                {#each suppliers as sup (sup.id)}
                  <option value={sup.id}>{sup.name}</option>
                {/each}
              </select>
            </label>
            {#if !supplierId}
              <label>
                New supplier name
                <input
                  type="text"
                  bind:value={newSupplierName}
                  placeholder="e.g. Simply Seed"
                  required
                />
              </label>
            {/if}
            <div>
              <DayPicker bind:value={purchasedOn} label="Invoice date" />
            </div>
            <label>
              Invoice reference
              <input
                type="text"
                bind:value={reference}
                placeholder="e.g. SS299422"
              />
            </label>
          </div>

          <div class="stack">
            <div class="row wizard-top">
              <strong>Invoice lines</strong>
              <button
                type="button"
                class="secondary compact-btn"
                onclick={addDraftLine}
              >
                <Plus size={14} aria-hidden="true" />
                Add line
              </button>
            </div>
            {#each draftLines as line (line.key)}
              <div class="card wizard-line-card">
                <div class="wizard-line-grid">
                  <label class="span-wide">
                    Description
                    <input
                      type="text"
                      bind:value={line.description}
                      placeholder="e.g. Salvia Piccolo 100 seeds"
                      required
                    />
                  </label>
                  <label>
                    Kind
                    <select bind:value={line.kind}>
                      {#each purchaseLineKinds as kind (kind)}
                        <option value={kind}>{kind}</option>
                      {/each}
                    </select>
                  </label>
                  <label>
                    Qty
                    <input
                      type="text"
                      inputmode="decimal"
                      bind:value={line.quantity}
                    />
                  </label>
                  <label>
                    Net (£)
                    <input
                      type="text"
                      inputmode="decimal"
                      bind:value={line.net}
                      placeholder="0.00"
                    />
                  </label>
                  <label>
                    VAT %
                    <select
                      bind:value={line.vatRate}
                      onchange={() => (line.vatTyped = false)}
                    >
                      <option value={0}>0%</option>
                      <option value={5}>5%</option>
                      <option value={20}>20%</option>
                    </select>
                  </label>
                </div>
                {#if line.unsureReason}
                  <p class="muted">{line.unsureReason}</p>
                {/if}
                {#if draftLines.length > 1}
                  <div class="row">
                    <button
                      type="button"
                      class="secondary compact-btn"
                      onclick={() => removeDraftLine(line.key)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Remove line
                    </button>
                  </div>
                {/if}
              </div>
            {/each}
          </div>

          <div class="row wizard-footer">
            <span class="muted">
              Total: {money(vatPreview.total)} (Net {money(vatPreview.net)} + VAT
              {money(vatPreview.vat.reduce((sum, item) => sum + item.vat, 0))})
            </span>
            <button type="submit" disabled={busy}>
              Save invoice &amp; continue to Step 2
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      {/if}
    {:else if originMode === "existing" && isOwner}
      <div class="stack">
        <label>
          Find an existing supplier invoice
          <input
            type="search"
            bind:value={existingQuery}
            placeholder="Search supplier, invoice ref, or item…"
          />
        </label>
        {#if filteredExisting.length === 0}
          <p class="muted">No matching supplier invoices found.</p>
        {:else}
          <div class="stack existing-list">
            {#each filteredExisting as purchase (purchase.id)}
              <button
                type="button"
                class="secondary existing-row"
                disabled={busy}
                onclick={() => void pickExistingPurchase(purchase)}
              >
                <div>
                  <strong>{purchase.supplierName}</strong>
                  <span class="muted">
                    {dayLabel(purchase.purchasedOn)}
                    {#if purchase.reference}
                      · {purchase.reference}{/if}
                    · {purchase.lines.length}
                    {purchase.lines.length === 1 ? "line" : "lines"}
                  </span>
                </div>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            {/each}
          </div>
        {/if}
      </div>
    {:else}
      <div class="stack">
        <div class="row">
          <button
            type="button"
            class="secondary compact-btn"
            aria-pressed={noInvoiceKind === "seed"}
            onclick={() => (noInvoiceKind = "seed")}
          >
            Add seed to seed store
          </button>
          <button
            type="button"
            class="secondary compact-btn"
            aria-pressed={noInvoiceKind === "batch"}
            onclick={() => (noInvoiceKind = "batch")}
          >
            Start cuttings or a batch directly
          </button>
        </div>

        {#if noInvoiceKind === "seed"}
          <form class="stack wizard-form" onsubmit={createNoInvoiceSeedStock}>
            <div class="wizard-field-grid">
              <label>
                Seed description
                <input
                  type="text"
                  bind:value={quickDesc}
                  placeholder="e.g. Sweet Pea 'Matucana' saved seed"
                  required
                />
              </label>
              <label>
                Plant (optional)
                <select bind:value={quickPlantId}>
                  <option value="">Match in Step 2</option>
                  {#each plants as plant (plant.id)}
                    <option value={plant.id}
                      >{plantName(plant.commonName, plant.variety)}</option
                    >
                  {/each}
                </select>
              </label>
              <label>
                Unit
                <select bind:value={quickUnit}>
                  <option value="Packets">Packets</option>
                  <option value="Grams">Grams</option>
                  <option value="Seeds">Seeds</option>
                </select>
              </label>
              <label>
                Amount
                <input
                  type="text"
                  inputmode="decimal"
                  bind:value={quickAmount}
                  required
                />
              </label>
              <label>
                Lot reference
                <input type="text" bind:value={quickLot} />
              </label>
              <label>
                Origin country
                <select bind:value={quickOrigin}>
                  {#each originCountries as country (country.code)}
                    <option value={country.code}
                      >{country.code} · {country.name}</option
                    >
                  {/each}
                </select>
              </label>
            </div>
            <div class="row wizard-footer">
              <span class="muted">
                You can link a supplier invoice to this seed lot later at any
                time.
              </span>
              <button type="submit" disabled={busy}>
                Continue to Step 2
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        {:else}
          <div class="origin-options">
            <button
              type="button"
              class="secondary origin-option"
              onclick={() => startNoInvoiceBatch("Cuttings")}
            >
              <strong>Own cuttings from a mother plant</strong>
              <span class="muted">
                Propagated on site. No purchase invoice required.
              </span>
            </button>
            <button
              type="button"
              class="secondary origin-option"
              onclick={() => startNoInvoiceBatch("SeedLot")}
            >
              <strong>Sow from seed straight away</strong>
              <span class="muted">
                Create a batch directly (you can link an invoice later).
              </span>
            </button>
            <button
              type="button"
              class="secondary origin-option"
              onclick={() => startNoInvoiceBatch("BoughtIn")}
            >
              <strong>Bought-in plugs or plants</strong>
              <span class="muted">
                Log bought-in plants now and link the invoice later.
              </span>
            </button>
          </div>
        {/if}
      </div>
    {/if}
  {:else if step === 2}
    <form class="stack" onsubmit={saveMatchesAndAdvance}>
      <p class="muted">
        Match each seed lot to a plant in your catalogue and confirm its storage
        place, lot code, and origin country for UK Plant Passports.
      </p>

      {#each stockDrafts as draft, i (draft.stock.id)}
        <div class="card stack match-card">
          <div class="row wizard-top">
            <div>
              <strong>{draft.stock.description}</strong>
              <p class="muted">
                {formatSeedAmount(draft.stock.initialAmount, draft.stock.unit)}
                {#if draft.stock.supplierName}
                  · {draft.stock.supplierName}{/if}
                {#if isOwner && draft.stock.netCost != null}
                  · {money(Number(draft.stock.netCost))}{/if}
              </p>
            </div>
            <span class="match-pill" class:matched={!!draft.plantId}>
              {draft.plantId ? "Matched" : "Unmatched"}
            </span>
          </div>

          <div class="wizard-field-grid">
            <label>
              Catalogue plant
              <select bind:value={draft.plantId}>
                <option value="">Not matched yet</option>
                {#each plants as plant (plant.id)}
                  <option value={plant.id}
                    >{plantName(plant.commonName, plant.variety)}</option
                  >
                {/each}
              </select>
            </label>
            <label>
              Storage place
              <select bind:value={draft.locationId}>
                <option value="">Not set</option>
                {#each locations as loc (loc.id)}
                  <option value={loc.id}>{loc.name}</option>
                {/each}
              </select>
            </label>
            <label>
              Lot reference
              <input type="text" bind:value={draft.lot} />
            </label>
            <label>
              Seeds per packet
              <input
                type="text"
                inputmode="numeric"
                bind:value={draft.seedsPerPacket}
              />
            </label>
            <label>
              Sow by
              <input type="date" bind:value={draft.sowBy} />
            </label>
            <label>
              Origin country
              <select bind:value={draft.originCountry}>
                {#each originCountries as country (country.code)}
                  <option value={country.code}
                    >{country.code} · {country.name}</option
                  >
                {/each}
              </select>
            </label>
          </div>

          {#if !draft.addingPlant}
            <div class="row">
              <button
                type="button"
                class="secondary compact-btn"
                onclick={() => {
                  draft.addingPlant = true;
                  draft.newCommonName = draft.stock.description;
                }}
              >
                <Plus size={14} aria-hidden="true" />
                Plant not listed? Add new plant
              </button>
            </div>
          {:else}
            <div class="card stack inline-plant-box">
              <strong>Add new plant to catalogue</strong>
              <div class="wizard-field-grid">
                <label>
                  Common name
                  <input type="text" bind:value={draft.newCommonName} />
                </label>
                <label>
                  Variety (optional)
                  <input type="text" bind:value={draft.newVariety} />
                </label>
                <label>
                  Botanical name (for passports)
                  <input
                    type="text"
                    bind:value={draft.newBotanical}
                    placeholder="e.g. Salvia splendens"
                  />
                </label>
              </div>
              <div class="row">
                <button
                  type="button"
                  class="compact-btn"
                  disabled={busy}
                  onclick={() => void createInlinePlant(i)}
                >
                  Save &amp; match plant
                </button>
                <button
                  type="button"
                  class="secondary compact-btn"
                  onclick={() => (draft.addingPlant = false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          {/if}
        </div>
      {/each}

      <div class="row wizard-footer">
        <button
          type="button"
          class="secondary"
          onclick={() => (step = 1)}
          disabled={busy}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Step 1
        </button>
        <button type="submit" disabled={busy}>
          Save &amp; continue to Step 3
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  {:else if step === 3}
    {#if sowingTarget}
      <div class="stack">
        <div class="row wizard-top">
          <p class="muted">
            Start growing straight away. Saving drops you directly onto the live
            lifecycle timeline.
          </p>
          {#if stockDrafts.length > 0}
            <button
              type="button"
              class="secondary compact-btn"
              onclick={() => (sowingTarget = null)}
            >
              Choose store instead
            </button>
          {/if}
        </div>
        <StartBatch
          prefill={sowingTarget}
          onDone={(msg) => void handleStartBatchDone(msg)}
          onCancel={() => {
            if (stockDrafts.length > 0) {
              sowingTarget = null;
            } else {
              step = 1;
            }
          }}
        />
      </div>
    {:else}
      <div class="card stack growing-choice-card">
        <div>
          <h3>Store or start growing now?</h3>
          <p class="muted">
            Keep these packets safely in the seed store to sow later, or sow
            your first tray right now inside this wizard.
          </p>
        </div>

        {#if stockDrafts.length > 1}
          <label>
            Seed lot to sow or open
            <select bind:value={selectedStockIndex}>
              {#each stockDrafts as draft, i (draft.stock.id)}
                <option value={i}>
                  {draft.stock.plantName ?? draft.stock.description} ({formatSeedAmount(
                    draft.stock.remainingAmount,
                    draft.stock.unit,
                  )} left)
                </option>
              {/each}
            </select>
          </label>
        {/if}

        <div class="origin-options">
          <button
            type="button"
            class="secondary origin-option"
            onclick={() => void finishInSeedStore()}
          >
            <PackageOpen size={18} aria-hidden="true" />
            <strong>Keep in seed store</strong>
            <span class="muted">
              Finish here and open the lifecycle timeline at the Seed store
              stage, ready to sow later.
            </span>
          </button>
          <button
            type="button"
            class="origin-option primary-option"
            onclick={startSowingSelectedStock}
          >
            <Sprout size={18} aria-hidden="true" />
            <strong>Sow a tray now</strong>
            <span class="muted">
              Pick packets used, tray, location and count, then open the live
              growing timeline.
            </span>
          </button>
        </div>

        {#if savedPurchaseId}
          <p class="muted">
            Linked automatically to your saved supplier invoice for UK Plant
            Passport provenance.
          </p>
        {/if}
      </div>
    {/if}
  {/if}
</section>

<style>
  .new-lifecycle-wizard {
    gap: 1rem;
  }

  .wizard-top {
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .wizard-top h2,
  .growing-choice-card h3 {
    margin: 0;
  }

  .wizard-top p,
  .growing-choice-card p {
    margin: 0.2rem 0 0;
  }

  .origin-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.7rem;
  }

  .origin-option {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.35rem;
    padding: 0.9rem 1rem;
    min-height: 0;
    height: 100%;
  }

  .origin-option[aria-pressed="true"] {
    border-color: var(--primary);
    box-shadow: 0 0 0 1px var(--primary);
    background: var(--surface);
  }

  .origin-option.primary-option {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .origin-option.primary-option .muted {
    color: var(--on-primary);
    opacity: 0.9;
  }

  .upload-dropzone {
    padding: 1rem;
    border-radius: var(--radius);
    border: 1px dashed var(--border);
    background: var(--surface-subtle);
    gap: 0.75rem;
  }

  .upload-actions {
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .button-like {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.9rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    width: auto;
  }

  .button-like.primary-like {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .wizard-form {
    gap: 0.9rem;
  }

  .wizard-field-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11.5rem, 1fr));
    gap: 0.65rem;
  }

  .wizard-line-card {
    padding: 0.8rem;
    gap: 0.55rem;
    background: var(--surface-subtle);
  }

  .wizard-line-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 0.55rem;
  }

  .wizard-line-grid .span-wide {
    grid-column: 1 / -1;
  }

  .wizard-footer {
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.65rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }

  .wizard-footer button {
    width: auto;
  }

  .existing-list {
    gap: 0.45rem;
  }

  .existing-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    gap: 0.75rem;
    padding: 0.75rem 0.9rem;
  }

  .existing-row strong {
    display: block;
  }

  .match-card {
    padding: 0.9rem;
    gap: 0.75rem;
  }

  .match-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.6rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    border: 1px solid var(--warning);
    background: var(--callout-warm);
    color: var(--text);
  }

  .match-pill.matched {
    border-color: var(--growing-border);
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .inline-plant-box {
    background: var(--surface-subtle);
    padding: 0.8rem;
    gap: 0.6rem;
  }

  .growing-choice-card {
    background: var(--growing-surface);
    border-color: var(--growing-border);
    gap: 0.85rem;
  }

  .compact-btn {
    width: auto;
    min-height: 2rem;
    padding: 0.28rem 0.7rem;
    font-size: 0.85rem;
  }

  .status-banner,
  .error-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius);
    font-size: 0.9rem;
  }

  .status-banner {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .error-banner {
    border: 1px solid var(--problem);
    color: var(--problem);
    background: var(--surface);
  }
</style>
