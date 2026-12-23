<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Crosshair from "@lucide/svelte/icons/crosshair";
  import FlaskConical from "@lucide/svelte/icons/flask-conical";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Plus from "@lucide/svelte/icons/plus";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import Wifi from "@lucide/svelte/icons/wifi";
  import X from "@lucide/svelte/icons/x";
  import { isOn } from "../../lib/features.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import {
    describeStock,
    forgetLabelStocks,
    forgetPrinters,
    maxVerticalOffsetMm,
    mediaTypeLabels,
    printableKinds,
    printMethodLabels,
    printProblems,
    type LabelKind,
    type LabelStockDetails,
    type PrinterDetails,
    type PrinterMediaType,
    type PrinterPrintMethod,
  } from "../../lib/printing";
  import { attempt } from "../../lib/types";
  import LabelStockPanel from "./LabelStockPanel.svelte";
  import PrinterTestPanel from "./PrinterTestPanel.svelte";
  import PrinterWizard from "./PrinterWizard.svelte";

  let { onBack, onLabels }: { onBack: () => void; onLabels: () => void } =
    $props();

  let list = $state<PrinterDetails[]>([]);
  let stocks = $state<LabelStockDetails[]>([]);
  let wizardOpen = $state(false);
  let wizardAnchor = $state<HTMLDivElement | null>(null);
  let testBenchAnchor = $state<HTMLDivElement | null>(null);
  let testingId = $state<string | null>(null);
  let editingPrinter = $state<PrinterDetails | null>(null);
  let tuningId = $state<string | null>(null);
  let tuning = $state<{
    printMethod: PrinterPrintMethod | "";
    mediaType: PrinterMediaType | "";
    gapMm: number | null;
    darkness: number | null;
    speedIps: number | null;
    offsetXMm: number;
    offsetYMm: number;
    rotation: number;
    maxWidthMm: number;
  } | null>(null);

  let problem = $state("");
  let saved = $state("");
  let busyId = $state<string | null>(null);
  let results = $state<Record<string, { ok: boolean; message: string }>>({});
  let dragKind = $state<LabelKind | null>(null);
  let dragStockId = $state<string | null>(null);
  let dropTarget = $state<string | null>(null);

  const setProblem = (message: string) => (problem = message);

  const visibleKinds = $derived(
    printableKinds.filter(
      (item) =>
        (item.kind !== "PlantPassport" && item.kind !== "PackagePassport") ||
        isOn("Passports"),
    ),
  );

  async function loadAll() {
    const [printersResp, stocksResp] = await Promise.all([
      api.GET("/api/printers"),
      api.GET("/api/label-stocks"),
    ]);
    list = printersResp.data ?? [];
    stocks = stocksResp.data ?? [];
    forgetPrinters();
    forgetLabelStocks();
  }

  onMount(() => void attempt(loadAll, setProblem));

  const testingPrinter = $derived(
    testingId ? (list.find((item) => item.id === testingId) ?? null) : null,
  );

  function openTestBench(printer: PrinterDetails) {
    testingId = testingId === printer.id ? null : printer.id;
    if (testingId) {
      wizardOpen = false;
      editingPrinter = null;
      void tick().then(() =>
        testBenchAnchor?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  function openAddWizard() {
    editingPrinter = null;
    testingId = null;
    wizardOpen = true;
    saved = "";
    problem = "";
    void tick().then(() =>
      wizardAnchor?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  function openEditWizard(printer: PrinterDetails) {
    editingPrinter = printer;
    testingId = null;
    wizardOpen = true;
    tuningId = null;
    saved = "";
    problem = "";
    void tick().then(() =>
      wizardAnchor?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  async function handleWizardSaved(message: string) {
    wizardOpen = false;
    editingPrinter = null;
    saved = message;
    problem = "";
    await loadAll();
  }

  async function handleStocksChanged(message: string) {
    saved = message;
    problem = "";
    await loadAll();
  }

  function openTuning(printer: PrinterDetails) {
    if (tuningId === printer.id) {
      tuningId = null;
      tuning = null;
      return;
    }

    tuningId = printer.id;
    tuning = {
      printMethod: printer.printMethod ?? "",
      mediaType: printer.mediaType ?? "",
      gapMm:
        printer.gapMm === null || printer.gapMm === undefined
          ? null
          : Number(printer.gapMm),
      darkness:
        printer.darkness === null || printer.darkness === undefined
          ? null
          : Number(printer.darkness),
      speedIps:
        printer.speedIps === null || printer.speedIps === undefined
          ? null
          : Number(printer.speedIps),
      offsetXMm: Number(printer.offsetXMm ?? 0),
      offsetYMm: Number(printer.offsetYMm ?? 0),
      rotation: Number(printer.rotation ?? 0),
      maxWidthMm: Number(printer.maxWidthMm ?? 104),
    };
  }

  async function saveTuning(printer: PrinterDetails, event: SubmitEvent) {
    event.preventDefault();
    if (!tuning) {
      return;
    }

    busyId = printer.id;
    problem = "";
    const maxY = maxVerticalOffsetMm(printer.language, printer.dotsPerInch);
    const maxDarkness = printer.language === "Tspl" ? 15 : 30;
    await attempt(async () => {
      const { response } = await api.PUT("/api/printers/{id}", {
        params: { path: { id: printer.id } },
        body: {
          name: printer.name,
          address: printer.address,
          port: printer.port,
          language: printer.language,
          dotsPerInch: printer.dotsPerInch,
          labels: [...printer.labels],
          loadedStockId: printer.loadedStockId ?? null,
          printMethod: tuning!.printMethod || null,
          mediaType: tuning!.mediaType || null,
          gapMm:
            tuning!.gapMm === null ||
            tuning!.gapMm === undefined ||
            String(tuning!.gapMm) === ""
              ? null
              : Number(tuning!.gapMm),
          darkness:
            tuning!.darkness === null ||
            tuning!.darkness === undefined ||
            String(tuning!.darkness) === ""
              ? null
              : Number(tuning!.darkness),
          speedIps:
            tuning!.speedIps === null ||
            tuning!.speedIps === undefined ||
            String(tuning!.speedIps) === ""
              ? null
              : Number(tuning!.speedIps),
          offsetXMm: Number(tuning!.offsetXMm),
          offsetYMm: Number(tuning!.offsetYMm),
          rotation: Number(tuning!.rotation),
          maxWidthMm: Number(tuning!.maxWidthMm),
        },
      });
      if (response.ok) {
        results[printer.id] = {
          ok: true,
          message:
            "Calibration and hardware tuning saved. Print an alignment ruler to verify.",
        };
        tuningId = null;
        tuning = null;
        await loadAll();
      } else {
        results[printer.id] = {
          ok: false,
          message: `Check those tuning numbers (X offset -25 to +25 mm, Y offset -${maxY} to +${maxY} mm, darkness 0 to ${maxDarkness}, speed 1 to 12).`,
        };
      }
    }, setProblem);
    busyId = null;
  }

  async function loadStockIntoPrinter(printerId: string, stockId: string) {
    busyId = printerId;
    problem = "";
    await attempt(async () => {
      const { response } = await api.PATCH("/api/printers/{id}/loaded-stock", {
        params: { path: { id: printerId } },
        body: { stockId: stockId || null, applyStockSettings: true },
      });
      if (response.ok) {
        const chosen = stocks.find((s) => s.id === stockId);
        results[printerId] = {
          ok: true,
          message: chosen
            ? `Loaded ${chosen.name} and updated sensor, darkness and speed. Press Calibrate sensors after fitting the roll.`
            : "Cleared the tracked roll for this printer.",
        };
        await loadAll();
      } else {
        problem = "Could not update the loaded roll.";
      }
    }, setProblem);
    busyId = null;
  }

  async function setPrinterLabels(
    printer: PrinterDetails,
    labels: LabelKind[],
  ) {
    busyId = printer.id;
    problem = "";
    await attempt(async () => {
      const { response } = await api.PATCH("/api/printers/{id}/labels", {
        params: { path: { id: printer.id } },
        body: { labels },
      });
      if (response.ok) {
        await loadAll();
      } else {
        problem = "Could not update label routing.";
      }
    }, setProblem);
    busyId = null;
  }

  async function assignKindToPrinter(printer: PrinterDetails, kind: LabelKind) {
    if (printer.labels.includes(kind)) {
      return;
    }
    await setPrinterLabels(printer, [...printer.labels, kind]);
    saved = `${kindLabel(kind)} now prints on ${printer.name}.`;
  }

  async function unassignKindFromPrinter(
    printer: PrinterDetails,
    kind: LabelKind,
  ) {
    if (!printer.labels.includes(kind)) {
      return;
    }
    await setPrinterLabels(
      printer,
      printer.labels.filter((item) => item !== kind),
    );
    saved = `${kindLabel(kind)} removed from ${printer.name}.`;
  }

  async function unassignKindEverywhere(kind: LabelKind) {
    const owners = list.filter((printer) => printer.labels.includes(kind));
    for (const printer of owners) {
      await setPrinterLabels(
        printer,
        printer.labels.filter((item) => item !== kind),
      );
    }
    if (owners.length > 0) {
      saved = `${kindLabel(kind)} will open as a PDF until assigned to a printer.`;
    }
  }

  function handleDropOnPrinter(printer: PrinterDetails, event: DragEvent) {
    event.preventDefault();
    dropTarget = null;
    const stockId =
      event.dataTransfer?.getData("application/x-horti-stock") || dragStockId;
    const labelKind =
      (event.dataTransfer?.getData("application/x-horti-label") as LabelKind) ||
      dragKind;

    dragStockId = null;
    dragKind = null;

    if (stockId) {
      void loadStockIntoPrinter(printer.id, stockId);
    } else if (labelKind) {
      void assignKindToPrinter(printer, labelKind);
    }
  }

  function handleDropOnPdf(event: DragEvent) {
    event.preventDefault();
    dropTarget = null;
    const labelKind =
      (event.dataTransfer?.getData("application/x-horti-label") as LabelKind) ||
      dragKind;
    dragKind = null;
    dragStockId = null;

    if (labelKind) {
      void unassignKindEverywhere(labelKind);
    }
  }

  const pingPrinter = (printer: PrinterDetails) =>
    attempt(async () => {
      busyId = printer.id;
      try {
        const { data, response, error } = await api.POST(
          "/api/printers/{id}/ping",
          {
            params: { path: { id: printer.id } },
          },
        );
        results[printer.id] =
          response.ok && data
            ? {
                ok: true,
                message: `Online (${data.resolvedAddress || printer.address}, ${data.latencyMs} ms). No label was used.`,
              }
            : {
                ok: false,
                message:
                  printProblems[
                    (error as { problem?: string } | undefined)?.problem ?? ""
                  ] ?? "That printer did not answer.",
              };
      } finally {
        busyId = null;
      }
    }, setProblem);

  const calibratePrinter = (printer: PrinterDetails) =>
    attempt(async () => {
      busyId = printer.id;
      try {
        const { response, error } = await api.POST(
          "/api/printers/{id}/calibrate",
          {
            params: { path: { id: printer.id } },
          },
        );
        results[printer.id] = response.ok
          ? {
              ok: true,
              message:
                "Calibration command sent. The printer will feed a few labels to measure the gap and ribbon sensors.",
            }
          : {
              ok: false,
              message:
                printProblems[
                  (error as { problem?: string } | undefined)?.problem ?? ""
                ] ?? "Could not send calibration command.",
            };
      } finally {
        busyId = null;
      }
    }, setProblem);

  const testPrint = (printer: PrinterDetails, alignmentGrid = false) =>
    attempt(async () => {
      busyId = printer.id;
      try {
        const { response, error } = await api.POST("/api/printers/{id}/test", {
          params: { path: { id: printer.id } },
          body: { alignmentGrid, useLoadedStock: false },
        });
        results[printer.id] = response.ok
          ? {
              ok: true,
              message: alignmentGrid
                ? "Alignment ruler sent. Check the border, centre crosshair and soil-tip box, then nudge X/Y offsets under Tune if needed."
                : "Test label sent. If it prints off centre or across two labels, run Calibrate sensors or nudge X/Y offsets under Tune.",
            }
          : {
              ok: false,
              message:
                printProblems[
                  (error as { problem?: string } | undefined)?.problem ?? ""
                ] ?? "That didn't print.",
            };
      } finally {
        busyId = null;
      }
    }, setProblem);

  const remove = (printer: PrinterDetails) => {
    if (
      !confirm(
        `Remove ${printer.name}? Its labels will print as PDFs until another printer takes them.`,
      )
    ) {
      return;
    }

    return attempt(async () => {
      await api.DELETE("/api/printers/{id}", {
        params: { path: { id: printer.id } },
      });
      if (editingPrinter?.id === printer.id) {
        wizardOpen = false;
        editingPrinter = null;
      }
      await loadAll();
    }, setProblem);
  };

  const kindLabel = (kind: LabelKind) =>
    printableKinds.find((item) => item.kind === kind)?.label ?? kind;

  const unassignedKinds = $derived(
    visibleKinds.filter(
      (item) => !list.some((printer) => printer.labels.includes(item.kind)),
    ),
  );
</script>

<main class="stack">
  <div class="page-head">
    <div>
      <h1>Printers</h1>
      <p class="muted">
        Set up network thermal printers, keep track of which stock roll is
        loaded, and assign labels to each printer. Every label can still be
        printed as a PDF at any time.
      </p>
    </div>
    <div class="row">
      <button type="button" onclick={openAddWizard}>
        <Plus size={16} aria-hidden="true" /> Set up a printer
      </button>
      <button type="button" class="secondary" onclick={onLabels}>
        <ArrowRight size={16} aria-hidden="true" /> Label layouts
      </button>
    </div>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if saved}<p class="card done" role="status">{saved}</p>{/if}

  {#if wizardOpen}
    <div bind:this={wizardAnchor}>
      <PrinterWizard
        {stocks}
        editing={editingPrinter}
        onSaved={handleWizardSaved}
        onCancel={() => {
          wizardOpen = false;
          editingPrinter = null;
        }}
      />
    </div>
  {/if}

  {#if testingPrinter}
    <div bind:this={testBenchAnchor}>
      <PrinterTestPanel
        printer={testingPrinter}
        {stocks}
        onClose={() => (testingId = null)}
        onPrinterUpdated={loadAll}
        onLoadStock={loadStockIntoPrinter}
      />
    </div>
  {/if}

  <section class="card stack tight routing-tray" aria-label="Label routing">
    <div class="routing-head">
      <strong>Assign labels to a printer</strong>
      <span class="muted">
        On a computer, drag any label pill onto a printer card below or onto
        Print as PDF. On a phone or keyboard, use the assign menu on each
        printer card.
      </span>
    </div>
    <ul class="chip-row chip-list">
      {#each visibleKinds as item (item.kind)}
        <li
          class="label-chip"
          draggable="true"
          ondragstart={(event) => {
            event.dataTransfer?.setData("application/x-horti-label", item.kind);
            event.dataTransfer?.setData("text/plain", `label:${item.kind}`);
            dragKind = item.kind;
          }}
          ondragend={() => {
            dragKind = null;
            dropTarget = null;
          }}
        >
          <GripVertical size={14} aria-hidden="true" />
          <span>{item.label}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="printer-grid" aria-label="Network printers">
    {#each list as printer (printer.id)}
      <article
        class="card stack printer-card"
        class:drop-active={dropTarget === printer.id}
        ondragover={(event) => {
          event.preventDefault();
          dropTarget = printer.id;
        }}
        ondragleave={() => {
          if (dropTarget === printer.id) {
            dropTarget = null;
          }
        }}
        ondrop={(event) => handleDropOnPrinter(printer, event)}
      >
        <div class="printer-card-head">
          <div>
            <strong class="printer-name">
              <PrinterIcon size={18} aria-hidden="true" />
              {printer.name}
            </strong>
            <div class="muted printer-spec">
              {printer.address}:{printer.port} · {printer.language.toUpperCase()}
              · {printer.dotsPerInch} dpi ·
              {printer.printMethod
                ? printMethodLabels[printer.printMethod]
                : "Printer's own method"}
            </div>
          </div>
          <div class="row">
            <button
              type="button"
              class="secondary small-button"
              onclick={() => openTuning(printer)}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              {tuningId === printer.id ? "Hide tuning" : "Tune"}
            </button>
            <button
              type="button"
              class="secondary small-button"
              onclick={() => openEditWizard(printer)}
            >
              Edit
            </button>
            <button
              type="button"
              class="secondary small-button"
              onclick={() => remove(printer)}
            >
              Remove
            </button>
          </div>
        </div>

        <div class="loaded-roll-box">
          <label class="roll-picker">
            <span class="field-label">Loaded stock roll</span>
            <select
              value={printer.loadedStockId ?? ""}
              disabled={busyId === printer.id}
              onchange={(e) =>
                void loadStockIntoPrinter(printer.id, e.currentTarget.value)}
            >
              <option value="">Not tracked</option>
              {#each stocks as stock (stock.id)}
                <option value={stock.id}>
                  {stock.name} ({stock.widthMm} × {stock.heightMm} mm)
                </option>
              {/each}
            </select>
          </label>
          {#if printer.loadedStock}
            <p class="muted roll-summary">
              {describeStock(printer.loadedStock)}
              {#if printer.loadedStock.ribbonNote}
                · {printer.loadedStock.ribbonNote}
              {/if}
            </p>
          {/if}
        </div>

        <div class="stack tight">
          <span class="field-label">Prints here</span>
          <div class="chip-row">
            {#each printer.labels as kind (kind)}
              <span class="assigned-chip">
                {kindLabel(kind)}
                <button
                  type="button"
                  class="chip-remove"
                  aria-label="Remove {kindLabel(kind)} from {printer.name}"
                  onclick={() => void unassignKindFromPrinter(printer, kind)}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </span>
            {:else}
              <span class="muted">
                Drop a label pill here or choose one below.
              </span>
            {/each}
          </div>
          {#if visibleKinds.some((item) => !printer.labels.includes(item.kind))}
            <label class="add-label-inline">
              <span class="visually-hidden">
                Assign another label kind to {printer.name}
              </span>
              <select
                value=""
                onchange={(e) => {
                  const chosen = e.currentTarget.value as LabelKind;
                  if (chosen) {
                    void assignKindToPrinter(printer, chosen);
                    e.currentTarget.value = "";
                  }
                }}
              >
                <option value="">+ Assign label kind…</option>
                {#each visibleKinds.filter((item) => !printer.labels.includes(item.kind)) as item (item.kind)}
                  <option value={item.kind}>{item.label}</option>
                {/each}
              </select>
            </label>
          {/if}
        </div>

        <div class="muted tuning-summary">
          Sensor: {printer.mediaType
            ? mediaTypeLabels[printer.mediaType]
            : "printer default"}{printer.gapMm !== null &&
          printer.gapMm !== undefined
            ? ` (${printer.gapMm} mm)`
            : ""} · Darkness:
          {printer.darkness ?? "printer default"} · Speed:
          {printer.speedIps ? `${printer.speedIps} ips` : "printer default"} · Offset:
          {printer.offsetXMm ?? 0} / {printer.offsetYMm ?? 0} mm
          {#if printer.rotation}· Rotated {printer.rotation}°{/if}
        </div>

        <div class="row printer-actions">
          <button
            type="button"
            class="small-button"
            disabled={busyId === printer.id}
            onclick={() => openTestBench(printer)}
          >
            <FlaskConical size={14} aria-hidden="true" />
            {testingId === printer.id ? "Hide test bench" : "Test bench"}
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={busyId === printer.id}
            onclick={() => pingPrinter(printer)}
          >
            <Wifi size={14} aria-hidden="true" /> Check connection
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={busyId === printer.id}
            onclick={() => calibratePrinter(printer)}
          >
            Calibrate sensors
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={busyId === printer.id}
            onclick={() => testPrint(printer, true)}
          >
            <Crosshair size={14} aria-hidden="true" /> Alignment ruler
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={busyId === printer.id}
            onclick={() => testPrint(printer, false)}
          >
            Test label
          </button>
        </div>

        {#if results[printer.id]}
          <p class={results[printer.id].ok ? "muted" : "problem"} role="status">
            {results[printer.id].message}
          </p>
        {/if}

        {#if tuningId === printer.id && tuning}
          {@const maxY = maxVerticalOffsetMm(
            printer.language,
            printer.dotsPerInch,
          )}
          <form
            class="tuning-panel stack tight"
            onsubmit={(event) => saveTuning(printer, event)}
          >
            <strong>Hardware calibration and alignment</strong>
            <div class="field-grid">
              <label>
                Print method
                <select bind:value={tuning.printMethod}>
                  <option value="">Leave printer's own setting</option>
                  {#each Object.entries(printMethodLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
              <label>
                Media sensor
                <select bind:value={tuning.mediaType}>
                  <option value="">Leave printer's own setting</option>
                  {#each Object.entries(mediaTypeLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
            </div>
            <div class="tune-grid">
              <label>
                Darkness ({printer.language === "Tspl" ? "0-15" : "0-30"})
                <input
                  type="number"
                  min="0"
                  max={printer.language === "Tspl" ? 15 : 30}
                  bind:value={tuning.darkness}
                  placeholder="Default"
                />
              </label>
              <label>
                Speed (ips)
                <input
                  type="number"
                  min="1"
                  max="12"
                  bind:value={tuning.speedIps}
                  placeholder="Default"
                />
              </label>
              <label>
                Gap (mm)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="25"
                  bind:value={tuning.gapMm}
                  placeholder="Default"
                />
              </label>
              <label>
                X offset (mm, + moves right)
                <input
                  type="number"
                  step="0.5"
                  min="-25"
                  max="25"
                  bind:value={tuning.offsetXMm}
                />
              </label>
              <label>
                Y offset (mm, + moves down, ±{maxY})
                <input
                  type="number"
                  step="0.5"
                  min={-maxY}
                  max={maxY}
                  bind:value={tuning.offsetYMm}
                />
              </label>
              <label>
                Rotation
                <select bind:value={tuning.rotation}>
                  <option value={0}>0° (normal)</option>
                  <option value={90}>90° clockwise</option>
                  <option value={180}>180° (upside down)</option>
                  <option value={270}>270° clockwise</option>
                </select>
              </label>
            </div>
            <div class="row">
              <button type="submit" disabled={busyId === printer.id}>
                Save tuning
              </button>
              <button
                type="button"
                class="secondary"
                onclick={() => {
                  tuningId = null;
                  tuning = null;
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        {/if}
      </article>
    {:else}
      <div class="card stack">
        <strong>No network printers added yet</strong>
        <p class="muted">
          Choose <strong>Set up a printer</strong> at the top of this page to run
          the 3-step setup wizard (with presets for Zebra ZT230, Zebra desktop, TSC,
          Citizen and Raspberry Pi bridges). Until a printer is added, every label
          opens as a PDF.
        </p>
      </div>
    {/each}

    <aside
      class="card stack tight pdf-dropzone"
      class:drop-active={dropTarget === "pdf"}
      ondragover={(event) => {
        event.preventDefault();
        dropTarget = "pdf";
      }}
      ondragleave={() => {
        if (dropTarget === "pdf") {
          dropTarget = null;
        }
      }}
      ondrop={handleDropOnPdf}
    >
      <strong>Print as PDF (print window)</strong>
      <p class="muted">
        Drop a label pill here to unassign it from direct thermal printers so it
        opens as a PDF instead.
      </p>
      <div class="chip-row">
        {#each unassignedKinds as item (item.kind)}
          <span class="assigned-chip muted-chip">{item.label}</span>
        {:else}
          <span class="muted">Every label kind has a network printer.</span>
        {/each}
      </div>
    </aside>
  </section>

  <LabelStockPanel
    {stocks}
    printers={list}
    onChanged={handleStocksChanged}
    onLoadIntoPrinter={loadStockIntoPrinter}
    onDragStockStart={(id) => (dragStockId = id)}
    onDragEnd={() => {
      dragStockId = null;
      dropTarget = null;
    }}
  />

  <details class="form-card printing-tips">
    <summary>First-day checklist for a new thermal transfer printer</summary>
    <ol>
      <li>
        <strong>Reserve a fixed IP address</strong> on your router so the
        printer's address never changes, then run
        <strong>Check connection</strong> in the wizard.
      </li>
      <li>
        <strong>Add your stock rolls above</strong> (for example Bluepoint 98 × 25
        mm stick-in tags with a 25 mm soil-tip safe zone, and 51 × 34 mm pot stickers)
        and load the fitted roll onto the printer.
      </li>
      <li>
        <strong>Load a full resin ribbon (ink side out)</strong> for outdoor
        waterproof stock, press <strong>Calibrate sensors</strong>, then print
        an <strong>Alignment ruler</strong>.
      </li>
      <li>
        <strong>Check the alignment ruler:</strong> make sure all four border
        lines appear cleanly and any soil-tip box sits over the pointed end. Use
        <strong>Tune</strong> to nudge X/Y offsets or darkness (around 18 to 22 for
        resin on a Zebra ZT230) and speed (3 to 4 ips).
      </li>
    </ol>
  </details>

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  .page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .page-head h1 {
    margin-bottom: 0.25rem;
  }

  .routing-head {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .chip-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .label-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.4rem 0.7rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    font-size: 0.9rem;
    font-weight: 500;
    cursor: grab;
    user-select: none;
  }

  .label-chip:active {
    cursor: grabbing;
  }

  .assigned-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.28rem 0.6rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 12%, var(--surface));
    border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--border));
    font-size: 0.88rem;
  }

  .muted-chip {
    background: var(--surface);
    border-color: var(--border);
    color: var(--muted);
  }

  .chip-remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.15rem;
    min-height: 2rem;
    min-width: 2rem;
    border-radius: 999px;
    background: transparent;
    color: var(--text);
    border: none;
  }

  .printer-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
    gap: 1rem;
    align-items: start;
  }

  .printer-card,
  .pdf-dropzone {
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .drop-active {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent);
  }

  .printer-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .printer-name {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 1.05rem;
  }

  .printer-spec {
    font-size: 0.88rem;
  }

  .loaded-roll-box {
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius);
    background: color-mix(in srgb, var(--surface) 60%, var(--background));
    border: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .roll-picker {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .roll-summary {
    margin: 0;
    font-size: 0.85rem;
  }

  .add-label-inline {
    max-width: 15rem;
  }

  .tuning-summary {
    font-size: 0.84rem;
    line-height: 1.4;
  }

  .printer-actions {
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .tuning-panel {
    padding-top: 0.75rem;
    border-top: 1px solid var(--border);
  }

  .tune-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    gap: 0.55rem;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>
