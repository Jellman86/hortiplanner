<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Crosshair from "@lucide/svelte/icons/crosshair";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import Wifi from "@lucide/svelte/icons/wifi";
  import { api } from "../../api/client";
  import { isOn } from "../../lib/features.svelte";
  import {
    describeStock,
    maxVerticalOffsetMm,
    mediaTypeLabels,
    printProblems,
    type LabelKind,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";

  let {
    printer,
    stocks,
    onClose,
    onPrinterUpdated,
    onLoadStock,
  }: {
    printer: PrinterDetails;
    stocks: LabelStockDetails[];
    onClose: () => void;
    onPrinterUpdated: () => Promise<void>;
    onLoadStock: (printerId: string, stockId: string) => Promise<void>;
  } = $props();

  let busy = $state("");
  let log = $state<
    Array<{ id: number; ok: boolean; step: string; message: string }>
  >([]);
  let seq = 0;

  const maxY = $derived(
    maxVerticalOffsetMm(printer.language, printer.dotsPerInch),
  );
  const maxDarkness = $derived(printer.language === "Tspl" ? 15 : 30);

  const sampleButtons = $derived<
    Array<{ kind: LabelKind; label: string; hint: string }>
  >([
    {
      kind: "PlantLabel",
      label: "Sample plant label",
      hint: "Name, Latin name, care and price",
    },
    {
      kind: "ContainerLabel",
      label: "Sample tray label (QR)",
      hint: "Test scanning the QR with your phone or USB scanner",
    },
    ...(isOn("Passports")
      ? [
          {
            kind: "PlantPassport" as LabelKind,
            label: "Sample plant passport",
            hint: "APHA bordered Parts A to D",
          },
        ]
      : []),
    {
      kind: "BenchCard",
      label: "Sample bench card",
      hint: "Larger sales bench layout",
    },
  ]);

  function addLog(step: string, ok: boolean, message: string) {
    seq += 1;
    log = [{ id: seq, ok, step, message }, ...log].slice(0, 6);
  }

  async function runPing() {
    busy = "ping";
    try {
      const { data, response, error } = await api.POST(
        "/api/printers/{id}/ping",
        { params: { path: { id: printer.id } } },
      );
      if (response.ok && data) {
        addLog(
          "Connection check",
          true,
          `Online at ${data.resolvedAddress || printer.address}:${printer.port} (${data.latencyMs} ms). No label used.`,
        );
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          "Connection check",
          false,
          printProblems[code] ?? "That printer did not answer.",
        );
      }
    } catch {
      addLog("Connection check", false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }

  async function runCalibrate() {
    busy = "calibrate";
    try {
      const { response, error } = await api.POST(
        "/api/printers/{id}/calibrate",
        { params: { path: { id: printer.id } } },
      );
      if (response.ok) {
        addLog(
          "Calibrate sensors",
          true,
          printer.loadedStock
            ? `Calibration sent for ${printer.loadedStock.name}. Wait for the printer to stop feeding, then print an Alignment ruler.`
            : "Calibration sent. Wait for the printer to finish measuring the roll, then print an Alignment ruler.",
        );
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          "Calibrate sensors",
          false,
          printProblems[code] ?? "Could not send calibration command.",
        );
      }
    } catch {
      addLog("Calibrate sensors", false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }

  async function printAlignmentRuler() {
    busy = "ruler";
    try {
      const { response, error } = await api.POST("/api/printers/{id}/test", {
        params: { path: { id: printer.id } },
        body: { alignmentGrid: true, useLoadedStock: true },
      });
      if (response.ok) {
        addLog(
          "Alignment ruler",
          true,
          printer.loadedStock
            ? `Alignment ruler sent sized to ${printer.loadedStock.name} (${printer.loadedStock.widthMm} × ${printer.loadedStock.heightMm} mm). Check the perimeter lines and soil-tip box, then nudge below if needed.`
            : "Alignment ruler sent. Check all four border lines and crosshair, then nudge below if needed.",
        );
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          "Alignment ruler",
          false,
          printProblems[code] ?? "Could not send alignment ruler.",
        );
      }
    } catch {
      addLog("Alignment ruler", false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }

  async function printSample(kind: LabelKind, label: string) {
    busy = `sample-${kind}`;
    try {
      const { response, error } = await api.POST("/api/printers/{id}/test", {
        params: { path: { id: printer.id } },
        body: {
          kind,
          alignmentGrid: false,
          useLoadedStock: Boolean(printer.loadedStock),
        },
      });
      if (response.ok) {
        addLog(
          label,
          true,
          printer.loadedStock
            ? `${label} sent fitted to ${printer.loadedStock.name} (${printer.loadedStock.widthMm} × ${printer.loadedStock.heightMm} mm). Check readability and rub-test the ink.`
            : `${label} sent to ${printer.name}.`,
        );
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          label,
          false,
          printProblems[code] ?? `Could not print ${label.toLowerCase()}.`,
        );
      }
    } catch {
      addLog(label, false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }

  async function nudge(
    patch: Partial<{
      offsetXMm: number;
      offsetYMm: number;
      darkness: number | null;
    }>,
    note: string,
  ) {
    busy = "nudge";
    const nextX = Math.max(
      -25,
      Math.min(25, patch.offsetXMm ?? Number(printer.offsetXMm ?? 0)),
    );
    const nextY = Math.max(
      -maxY,
      Math.min(maxY, patch.offsetYMm ?? Number(printer.offsetYMm ?? 0)),
    );
    const nextDarkness =
      patch.darkness !== undefined
        ? patch.darkness === null
          ? null
          : Math.max(0, Math.min(maxDarkness, patch.darkness))
        : printer.darkness === null || printer.darkness === undefined
          ? null
          : Number(printer.darkness);

    try {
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
          printMethod: printer.printMethod ?? null,
          mediaType: printer.mediaType ?? null,
          gapMm:
            printer.gapMm === null || printer.gapMm === undefined
              ? null
              : Number(printer.gapMm),
          darkness: nextDarkness,
          speedIps:
            printer.speedIps === null || printer.speedIps === undefined
              ? null
              : Number(printer.speedIps),
          offsetXMm: nextX,
          offsetYMm: nextY,
          rotation: Number(printer.rotation ?? 0),
          maxWidthMm: Number(printer.maxWidthMm ?? 104),
        },
      });
      if (response.ok) {
        await onPrinterUpdated();
        addLog("Quick adjustment", true, note);
      } else {
        addLog("Quick adjustment", false, "Could not save that adjustment.");
      }
    } catch {
      addLog("Quick adjustment", false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }
</script>

<section
  class="form-card stack test-bench"
  aria-label="Test bench for {printer.name}"
>
  <div class="bench-head">
    <div>
      <h2 class="form-heading">Test bench: {printer.name}</h2>
      <p class="muted bench-sub">
        Run through these four checks when setting up the printer or switching
        rolls. Every test label automatically uses the loaded roll's size and
        soil-tip safe zone.
      </p>
    </div>
    <button type="button" class="secondary small-button" onclick={onClose}>
      Close test bench
    </button>
  </div>

  <div class="loaded-banner">
    <label class="roll-switch">
      <span class="field-label">Testing with loaded stock roll</span>
      <select
        value={printer.loadedStockId ?? ""}
        disabled={!!busy}
        onchange={(e) => void onLoadStock(printer.id, e.currentTarget.value)}
      >
        <option value="">No stock roll tracked (uses saved label size)</option>
        {#each stocks as stock (stock.id)}
          <option value={stock.id}>
            {stock.name} ({stock.widthMm} × {stock.heightMm} mm)
          </option>
        {/each}
      </select>
    </label>
    {#if printer.loadedStock}
      <p class="muted banner-meta">
        <strong>{describeStock(printer.loadedStock)}</strong>
        · Sensor: {mediaTypeLabels[printer.loadedStock.mediaType]}
        ({printer.loadedStock.gapMm} mm) · Darkness:
        {printer.darkness ?? "default"} · Speed:
        {printer.speedIps ? `${printer.speedIps} ips` : "default"} · Offset: X
        {printer.offsetXMm ?? 0} mm / Y {printer.offsetYMm ?? 0} mm
        {#if printer.loadedStock.ribbonNote}
          · Ribbon: {printer.loadedStock.ribbonNote}
        {/if}
      </p>
    {:else}
      <p class="muted banner-meta">
        Pick your loaded Bluepoint roll above so the alignment ruler and sample
        prints match its exact dimensions and safe margins.
      </p>
    {/if}
  </div>

  <div class="bench-steps">
    <div class="step-card">
      <div class="step-title">
        <span class="step-num">1</span>
        <strong>Check connection</strong>
      </div>
      <p class="muted">
        Verifies TCP port {printer.port} at {printer.address} without feeding a label.
      </p>
      <button
        type="button"
        class="secondary"
        disabled={!!busy}
        onclick={runPing}
      >
        <Wifi size={15} aria-hidden="true" />
        {busy === "ping" ? "Checking…" : "Check connection (0 labels)"}
      </button>
    </div>

    <div class="step-card">
      <div class="step-title">
        <span class="step-num">2</span>
        <strong>Calibrate sensors</strong>
      </div>
      <p class="muted">
        Feeds 2 to 4 labels so the printer measures the gap/notch and ribbon for
        the loaded roll.
      </p>
      <button
        type="button"
        class="secondary"
        disabled={!!busy}
        onclick={runCalibrate}
      >
        <SlidersHorizontal size={15} aria-hidden="true" />
        {busy === "calibrate" ? "Sending…" : "Calibrate sensors"}
      </button>
    </div>

    <div class="step-card step-wide">
      <div class="step-title">
        <span class="step-num">3</span>
        <strong>Alignment ruler and live micro-nudge</strong>
      </div>
      <p class="muted">
        Prints a full border, 5 mm/10 mm ticks, centre crosshair and any
        soil-tip safe zone at {printer.dotsPerInch} dpi. Use the nudge buttons to
        centre the border, then reprint.
      </p>
      <div class="nudge-bar">
        <button type="button" disabled={!!busy} onclick={printAlignmentRuler}>
          <Crosshair size={15} aria-hidden="true" />
          {busy === "ruler" ? "Sending…" : "Print alignment ruler"}
        </button>

        <div class="nudge-group" role="group" aria-label="Nudge alignment">
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void nudge(
                { offsetXMm: Number(printer.offsetXMm ?? 0) - 0.5 },
                `Moved X offset left to ${(Number(printer.offsetXMm ?? 0) - 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Left 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void nudge(
                { offsetXMm: Number(printer.offsetXMm ?? 0) + 0.5 },
                `Moved X offset right to ${(Number(printer.offsetXMm ?? 0) + 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowRight size={14} aria-hidden="true" /> Right 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void nudge(
                { offsetYMm: Number(printer.offsetYMm ?? 0) - 0.5 },
                `Moved Y offset up to ${(Number(printer.offsetYMm ?? 0) - 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowUp size={14} aria-hidden="true" /> Up 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void nudge(
                { offsetYMm: Number(printer.offsetYMm ?? 0) + 0.5 },
                `Moved Y offset down to ${(Number(printer.offsetYMm ?? 0) + 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowDown size={14} aria-hidden="true" /> Down 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void nudge(
                { offsetXMm: 0, offsetYMm: 0 },
                "Reset X and Y alignment offsets to 0 mm.",
              )}
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset 0/0
          </button>
        </div>

        <div class="nudge-group" role="group" aria-label="Adjust darkness">
          <span class="muted darkness-readout">
            Darkness: <strong>
              {printer.darkness ?? "default"}
            </strong>/{maxDarkness}
          </span>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() => {
              const base = Number(
                printer.darkness ?? (printer.language === "Tspl" ? 10 : 18),
              );
              const next = Math.max(0, base - 2);
              void nudge({ darkness: next }, `Set darkness to ${next}.`);
            }}
          >
            Lighter (-2)
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() => {
              const base = Number(
                printer.darkness ?? (printer.language === "Tspl" ? 10 : 18),
              );
              const next = Math.min(maxDarkness, base + 2);
              void nudge({ darkness: next }, `Set darkness to ${next}.`);
            }}
          >
            Darker (+2)
          </button>
        </div>
      </div>
    </div>

    <div class="step-card step-wide">
      <div class="step-title">
        <span class="step-num">4</span>
        <strong>Print real test labels on this roll</strong>
      </div>
      <p class="muted">
        Check crispness, rub-test the resin ink with a wet thumb, and scan the
        sample tray QR code with your phone or USB barcode scanner.
      </p>
      <div class="sample-grid">
        {#each sampleButtons as item (item.kind)}
          <button
            type="button"
            class="secondary sample-btn"
            disabled={!!busy}
            onclick={() => void printSample(item.kind, item.label)}
          >
            <span class="sample-btn-head">
              <PrinterIcon size={15} aria-hidden="true" />
              {busy === `sample-${item.kind}` ? "Sending…" : item.label}
            </span>
            <span class="muted sample-btn-hint">{item.hint}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>

  {#if log.length > 0}
    <div class="test-log stack tight" role="status" aria-live="polite">
      <strong class="field-label">Recent test results</strong>
      {#each log as entry (entry.id)}
        <p class={entry.ok ? "log-ok" : "problem"}>
          {#if entry.ok}<CheckCircle2 size={15} aria-hidden="true" />{/if}
          <span><strong>{entry.step}:</strong> {entry.message}</span>
        </p>
      {/each}
    </div>
  {/if}
</section>

<style>
  .bench-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .bench-sub {
    margin: 0.2rem 0 0;
  }

  .loaded-banner {
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius);
    background: var(--surface-subtle);
    border: 1px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .roll-switch {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0;
  }

  .banner-meta {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.4;
  }

  .bench-steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .step-card {
    padding: 0.85rem;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .step-card p {
    margin: 0;
    font-size: 0.88rem;
  }

  .step-wide {
    grid-column: 1 / -1;
  }

  .step-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .step-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.55rem;
    height: 1.55rem;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-size: 0.82rem;
    font-weight: 700;
    flex: none;
  }

  .nudge-bar {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    align-items: flex-start;
  }

  .nudge-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .darkness-readout {
    font-size: 0.86rem;
    margin-right: 0.2rem;
  }

  .sample-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
    gap: 0.55rem;
  }

  .sample-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.2rem;
    padding: 0.6rem 0.75rem;
    min-height: auto;
  }

  .sample-btn-head {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-weight: 600;
  }

  .sample-btn-hint {
    font-size: 0.8rem;
    font-weight: 400;
    line-height: 1.3;
  }

  .test-log p {
    margin: 0;
    display: flex;
    align-items: flex-start;
    gap: 0.4rem;
    font-size: 0.88rem;
  }

  .log-ok {
    color: var(--success);
  }
</style>
