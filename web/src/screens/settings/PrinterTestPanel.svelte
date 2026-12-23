<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import CheckCircle2 from "@lucide/svelte/icons/check-circle-2";
  import Crosshair from "@lucide/svelte/icons/crosshair";
  import FileText from "@lucide/svelte/icons/file-text";
  import Flame from "@lucide/svelte/icons/flame";
  import HardDrive from "@lucide/svelte/icons/hard-drive";
  import Play from "@lucide/svelte/icons/play";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Wifi from "@lucide/svelte/icons/wifi";
  import { api } from "../../api/client";
  import { isOn } from "../../lib/features.svelte";
  import {
    describeLiveStatus,
    describeStock,
    maxVerticalOffsetMm,
    mediaTypeLabels,
    printProblems,
    sampleFitForStock,
    type LabelKind,
    type LabelStockDetails,
    type PrinterAction,
    type PrinterDetails,
    type PrinterStatusResponse,
    type SampleFitTier,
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
  let liveStatus = $state<PrinterStatusResponse | null>(null);
  let sweepLevels = $state<number[]>([]);
  let log = $state<
    Array<{ id: number; ok: boolean; step: string; message: string }>
  >([]);
  let seq = 0;

  const isZpl = $derived(printer.language === "Zpl");
  const statusSummary = $derived(
    liveStatus ? describeLiveStatus(liveStatus) : null,
  );

  const maxY = $derived(
    maxVerticalOffsetMm(printer.language, printer.dotsPerInch),
  );
  const maxDarkness = $derived(printer.language === "Tspl" ? 15 : 30);
  const offsetX = $derived(Number(printer.offsetXMm ?? 0));
  const offsetY = $derived(Number(printer.offsetYMm ?? 0));
  const currentDarkness = $derived(
    printer.darkness === null || printer.darkness === undefined
      ? null
      : Number(printer.darkness),
  );

  const loadedLeftTip = $derived(
    Number(printer.loadedStock?.unprintableLeftMm ?? 0),
  );
  const loadedRightTip = $derived(
    Number(printer.loadedStock?.unprintableRightMm ?? 0),
  );
  const loadedPrintableW = $derived(
    printer.loadedStock
      ? Math.max(
          0,
          Number(printer.loadedStock.widthMm) - loadedLeftTip - loadedRightTip,
        )
      : 0,
  );
  const loadedPrintableH = $derived(
    printer.loadedStock
      ? Math.max(
          0,
          Number(printer.loadedStock.heightMm) -
            Number(printer.loadedStock.unprintableTopMm ?? 0) -
            Number(printer.loadedStock.unprintableBottomMm ?? 0),
        )
      : 0,
  );

  const alignmentGuidance = $derived.by(() => {
    const stock = printer.loadedStock;
    if (!stock) {
      return `Prints a full border, 5 mm/10 mm ticks and centre crosshair at ${printer.dotsPerInch} dpi. Use the nudge buttons to centre the border, then reprint.`;
    }
    if (stock.form === "StickIn") {
      return `Prints a ${stock.widthMm} × ${stock.heightMm} mm alignment ruler at ${printer.dotsPerInch} dpi. Check that all four outer lines sit on the PVC tag and the hatched tip box sits cleanly over the pointed soil end.`;
    }
    if (stock.form === "SelfAdhesive") {
      return `Prints a ${stock.widthMm} × ${stock.heightMm} mm alignment ruler at ${printer.dotsPerInch} dpi. Check that all four border lines sit inside the glossy sticker without spilling onto the backing liner.`;
    }
    return `Prints a ${stock.widthMm} × ${stock.heightMm} mm alignment ruler at ${printer.dotsPerInch} dpi. Check that all four outer lines sit evenly on the stock, then nudge below if needed.`;
  });

  const tierRank: Record<SampleFitTier, number> = {
    best: 0,
    ok: 1,
    "wide-recommended": 2,
  };

  const sampleButtons = $derived.by(() => {
    const base: Array<{ kind: LabelKind; label: string }> = [
      { kind: "PlantLabel", label: "Sample plant label" },
      { kind: "ContainerLabel", label: "Sample tray label (QR)" },
      ...(isOn("Passports")
        ? [
            {
              kind: "PlantPassport" as LabelKind,
              label: "Sample plant passport",
            },
          ]
        : []),
      { kind: "BenchCard", label: "Sample bench card" },
      { kind: "PlaceLabel", label: "Sample place label" },
    ];
    return base
      .map((item) => ({
        ...item,
        fit: sampleFitForStock(item.kind, printer.loadedStock),
      }))
      .sort((a, b) => tierRank[a.fit.tier] - tierRank[b.fit.tier]);
  });

  function addLog(step: string, ok: boolean, message: string) {
    seq += 1;
    log = [{ id: seq, ok, step, message }, ...log].slice(0, 6);
  }

  async function runStatusCheck() {
    busy = "status";
    try {
      const { data, response, error } = await api.GET(
        "/api/printers/{id}/status",
        { params: { path: { id: printer.id } } },
      );
      if (response.ok && data) {
        liveStatus = data;
        const parsed = describeLiveStatus(data);
        const modelText = data.identity?.model
          ? `${data.identity.model}${data.identity.firmware ? ` (${data.identity.firmware})` : ""} · `
          : "";
        addLog(
          "Live printer status",
          parsed.level !== "problem",
          `${modelText}${parsed.summary}`,
        );
      } else {
        liveStatus = null;
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          "Live printer status",
          false,
          printProblems[code] ?? "That printer did not answer.",
        );
      }
    } catch {
      addLog("Live printer status", false, "Could not reach the server.");
    } finally {
      busy = "";
    }
  }

  async function runAction(
    action: PrinterAction,
    label: string,
    successText: string,
  ) {
    busy = `action-${action}`;
    try {
      const { data, response, error } = await api.POST(
        "/api/printers/{id}/action",
        {
          params: { path: { id: printer.id } },
          body: { action },
        },
      );
      if (response.ok && data) {
        if (action === "DarknessSweep" && data.levels?.length) {
          sweepLevels = data.levels.map((value) => Number(value));
        }
        addLog(label, true, successText);
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        addLog(
          label,
          false,
          printProblems[code] ?? `Could not run ${label.toLowerCase()}.`,
        );
      }
    } catch {
      addLog(label, false, "Could not reach the server.");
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
    const nextX = Math.max(-25, Math.min(25, patch.offsetXMm ?? offsetX));
    const nextY = Math.max(-maxY, Math.min(maxY, patch.offsetYMm ?? offsetY));
    const nextDarkness =
      patch.darkness !== undefined
        ? patch.darkness === null
          ? null
          : Math.max(0, Math.min(maxDarkness, patch.darkness))
        : currentDarkness;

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
        rolls. Every test label automatically adapts to the loaded roll's size
        and soil-tip safe zone.
      </p>
    </div>
    <button type="button" class="secondary small-button" onclick={onClose}>
      Close test bench
    </button>
  </div>

  <div class="loaded-banner">
    <div class="banner-top">
      <label class="roll-switch">
        <span class="field-label">Testing with loaded stock roll</span>
        <select
          value={printer.loadedStockId ?? ""}
          disabled={!!busy}
          onchange={(e) => void onLoadStock(printer.id, e.currentTarget.value)}
        >
          <option value="">
            No stock roll tracked (uses saved label size)
          </option>
          {#each stocks as stock (stock.id)}
            <option value={stock.id}>
              {stock.name} ({stock.widthMm} × {stock.heightMm} mm)
            </option>
          {/each}
        </select>
      </label>

      {#if printer.loadedStock}
        <div
          class="bench-stock-preview"
          class:bench-stickin-right={printer.loadedStock.form === "StickIn" &&
            loadedRightTip >= loadedLeftTip}
          class:bench-stickin-left={printer.loadedStock.form === "StickIn" &&
            loadedLeftTip > loadedRightTip}
          class:bench-sticker={printer.loadedStock.form === "SelfAdhesive"}
          aria-hidden="true"
        >
          {#if loadedLeftTip > 0}
            <span
              class="bench-tip bench-tip-left"
              style:width={`${Math.min(44, (loadedLeftTip / Math.max(1, Number(printer.loadedStock.widthMm))) * 100)}%`}
            >
              Tip
            </span>
          {/if}
          <span class="bench-printable">
            {loadedPrintableW} × {loadedPrintableH} mm
          </span>
          {#if loadedRightTip > 0}
            <span
              class="bench-tip bench-tip-right"
              style:width={`${Math.min(44, (loadedRightTip / Math.max(1, Number(printer.loadedStock.widthMm))) * 100)}%`}
            >
              Tip
            </span>
          {/if}
        </div>
      {/if}
    </div>

    {#if printer.loadedStock}
      <p class="muted banner-meta">
        <strong>{describeStock(printer.loadedStock)}</strong>
        · Sensor: {mediaTypeLabels[printer.loadedStock.mediaType]}
        ({printer.loadedStock.gapMm} mm) · Darkness:
        {printer.darkness ?? "default"} · Speed:
        {printer.speedIps ? `${printer.speedIps} ips` : "default"} · Offset: X
        {offsetX} mm / Y {offsetY} mm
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
        <strong>Live status and connection</strong>
      </div>
      <p class="muted">
        {#if isZpl}
          Queries {printer.address}:{printer.port} via ZPL (~HI / ~HS) for model,
          firmware, ribbon, media and pause state without feeding a label.
        {:else}
          Verifies TCP port {printer.port} at {printer.address} without feeding a
          label.
        {/if}
      </p>
      <button
        type="button"
        class="secondary"
        disabled={!!busy}
        onclick={runStatusCheck}
      >
        <Wifi size={15} aria-hidden="true" />
        {busy === "status" ? "Checking…" : "Check live status (0 labels)"}
      </button>
      {#if liveStatus && statusSummary}
        <div
          class="live-readout"
          class:live-warn={statusSummary.level === "warn"}
          class:live-problem={statusSummary.level === "problem"}
          role="status"
        >
          {#if liveStatus.identity?.model}
            <strong>
              {liveStatus.identity.model}
              {#if liveStatus.identity.dotsPerInch}
                ({liveStatus.identity.dotsPerInch} dpi)
              {/if}
            </strong>
          {/if}
          <span>{statusSummary.summary}</span>
        </div>
      {/if}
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
      <p class="muted">{alignmentGuidance}</p>
      <div class="nudge-bar">
        <button type="button" disabled={!!busy} onclick={printAlignmentRuler}>
          <Crosshair size={15} aria-hidden="true" />
          {busy === "ruler" ? "Sending…" : "Print alignment ruler"}
        </button>

        <div class="nudge-group" role="group" aria-label="Nudge alignment">
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy || offsetX <= -25}
            onclick={() =>
              void nudge(
                { offsetXMm: offsetX - 0.5 },
                `Moved X offset left to ${(offsetX - 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Left 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy || offsetX >= 25}
            onclick={() =>
              void nudge(
                { offsetXMm: offsetX + 0.5 },
                `Moved X offset right to ${(offsetX + 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowRight size={14} aria-hidden="true" /> Right 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy || offsetY <= -maxY}
            onclick={() =>
              void nudge(
                { offsetYMm: offsetY - 0.5 },
                `Moved Y offset up to ${(offsetY - 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowUp size={14} aria-hidden="true" /> Up 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy || offsetY >= maxY}
            onclick={() =>
              void nudge(
                { offsetYMm: offsetY + 0.5 },
                `Moved Y offset down to ${(offsetY + 0.5).toFixed(1)} mm.`,
              )}
          >
            <ArrowDown size={14} aria-hidden="true" /> Down 0.5 mm
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy || (offsetX === 0 && offsetY === 0)}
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
              {currentDarkness ?? "default"}
            </strong>/{maxDarkness}
          </span>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy ||
              (currentDarkness !== null && currentDarkness <= 0)}
            onclick={() => {
              const base =
                currentDarkness ?? (printer.language === "Tspl" ? 10 : 18);
              const next = Math.max(0, base - 2);
              void nudge({ darkness: next }, `Set darkness to ${next}.`);
            }}
          >
            Lighter (-2)
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy ||
              (currentDarkness !== null && currentDarkness >= maxDarkness)}
            onclick={() => {
              const base =
                currentDarkness ?? (printer.language === "Tspl" ? 10 : 18);
              const next = Math.min(maxDarkness, base + 2);
              void nudge({ darkness: next }, `Set darkness to ${next}.`);
            }}
          >
            Darker (+2)
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void runAction(
                "DarknessSweep",
                "Darkness sweep",
                "Sent 5 stepped darkness labels with a rub-test bar and QR code. Pick the sharpest smudge-proof number below.",
              )}
          >
            <Flame size={14} aria-hidden="true" />
            {busy === "action-DarknessSweep"
              ? "Sending…"
              : "Darkness sweep (5 labels)"}
          </button>
        </div>

        {#if sweepLevels.length > 0}
          <div
            class="nudge-group"
            role="group"
            aria-label="Save darkness from sweep"
          >
            <span class="muted darkness-readout">Save best darkness:</span>
            {#each sweepLevels as level (level)}
              <button
                type="button"
                class="secondary small-button"
                disabled={!!busy}
                onclick={() =>
                  void nudge(
                    { darkness: level },
                    `Saved darkness ${level} from darkness sweep.`,
                  )}
              >
                Save {level}
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <div class="step-card step-wide">
      <div class="step-title">
        <span class="step-num">4</span>
        <strong>Print real test labels on this roll</strong>
      </div>
      <p class="muted">
        Ordered for {printer.loadedStock
          ? printer.loadedStock.name
          : "your printer"}. Check crispness, rub-test the resin ink with a wet
        thumb, and scan the sample tray QR code with your phone or USB scanner.
      </p>
      <div class="sample-grid">
        {#each sampleButtons as item (item.kind)}
          <button
            type="button"
            class="secondary sample-btn"
            class:sample-best={item.fit.tier === "best"}
            class:sample-dim={item.fit.tier === "wide-recommended"}
            disabled={!!busy}
            onclick={() => void printSample(item.kind, item.label)}
          >
            <span class="sample-btn-top">
              <span class="sample-btn-head">
                <PrinterIcon size={15} aria-hidden="true" />
                {busy === `sample-${item.kind}` ? "Sending…" : item.label}
              </span>
              <span class="fit-badge" class:fit-best={item.fit.tier === "best"}>
                {item.fit.badge}
              </span>
            </span>
            <span class="muted sample-btn-hint">{item.fit.hint}</span>
          </button>
        {/each}
      </div>
    </div>

    <div class="step-card step-wide">
      <div class="step-title">
        <strong>Remote printer controls</strong>
      </div>
      <p class="muted">
        {#if isZpl}
          Send Zebra ZPL maintenance commands without walking over to the
          printer.
        {:else}
          Print the printer's own built-in hardware self-test card.
        {/if}
      </p>
      <div class="nudge-group">
        {#if isZpl}
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void runAction(
                "Resume",
                "Resume printer",
                "Sent ~PS to unpause the printer.",
              )}
          >
            <Play size={14} aria-hidden="true" /> Resume / unpause
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void runAction(
                "CancelQueue",
                "Clear print queue",
                "Sent ~JA to cancel all formats queued in printer memory.",
              )}
          >
            <Trash2 size={14} aria-hidden="true" /> Clear print queue
          </button>
          <button
            type="button"
            class="secondary small-button"
            disabled={!!busy}
            onclick={() =>
              void runAction(
                "SaveDefaults",
                "Save to printer memory",
                "Saved current darkness, speed, sensor mode and offsets to Zebra non-volatile flash (^JUS).",
              )}
          >
            <HardDrive size={14} aria-hidden="true" /> Save settings to printer
          </button>
        {/if}
        <button
          type="button"
          class="secondary small-button"
          disabled={!!busy}
          onclick={() =>
            void runAction(
              "PrintConfig",
              isZpl ? "Zebra configuration label" : "Printer self-test",
              isZpl
                ? "Sent ~WC to print Zebra's internal configuration and sensor readout."
                : "Sent SELFTEST to print the printer's hardware self-test.",
            )}
        >
          <FileText size={14} aria-hidden="true" />
          {isZpl ? "Print Zebra config (~WC)" : "Print self-test"}
        </button>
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
    gap: 0.55rem;
  }

  .banner-top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.85rem;
    flex-wrap: wrap;
  }

  .roll-switch {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0;
    flex: 1;
    min-width: 14rem;
  }

  .bench-stock-preview {
    width: 8.5rem;
    height: 2.5rem;
    border: 1.5px solid var(--text);
    border-radius: 5px;
    background: var(--paper);
    color: #18261c;
    display: flex;
    overflow: hidden;
    flex: none;
    font-size: 0.7rem;
    font-weight: 700;
  }

  .bench-stickin-right {
    border-top-right-radius: 1.4rem 50%;
    border-bottom-right-radius: 1.4rem 50%;
  }

  .bench-stickin-left {
    border-top-left-radius: 1.4rem 50%;
    border-bottom-left-radius: 1.4rem 50%;
  }

  .bench-sticker {
    width: 5.5rem;
    height: 3.1rem;
    border-radius: 8px;
  }

  .bench-printable {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 0.2rem;
  }

  .bench-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #7c3817;
    background: repeating-linear-gradient(
      -45deg,
      rgba(148, 68, 32, 0.2),
      rgba(148, 68, 32, 0.2) 4px,
      transparent 4px,
      transparent 8px
    );
  }

  .bench-tip-right {
    border-left: 1.5px dashed var(--warning);
  }

  .bench-tip-left {
    border-right: 1.5px dashed var(--warning);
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
    grid-template-columns: repeat(auto-fit, minmax(min(14.5rem, 100%), 1fr));
    gap: 0.55rem;
  }

  .sample-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.25rem;
    padding: 0.6rem 0.75rem;
    min-height: auto;
  }

  .sample-best {
    border-color: color-mix(in srgb, var(--primary) 45%, var(--border));
    background: color-mix(in srgb, var(--growing-surface) 75%, var(--surface));
  }

  .sample-dim {
    opacity: 0.78;
  }

  .sample-btn-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    width: 100%;
  }

  .sample-btn-head {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-weight: 600;
  }

  .fit-badge {
    font-size: 0.72rem;
    font-weight: 600;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: var(--surface-subtle);
    border: 1px solid var(--line);
    color: var(--muted);
    flex: none;
  }

  .fit-best {
    background: var(--growing-tag-bg);
    border-color: var(--growing-border);
    color: var(--growing-tag-text);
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

  .live-readout {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.5rem 0.65rem;
    border-radius: var(--radius);
    background: var(--growing-surface);
    border: 1px solid var(--growing-border);
    color: var(--growing-tag-text);
    font-size: 0.84rem;
  }

  .live-warn {
    background: var(--callout-warm);
    border-color: var(--callout-warm-border);
    color: var(--warning);
  }

  .live-problem {
    background: var(--callout-problem);
    border-color: var(--callout-problem-border);
    color: var(--problem);
  }
</style>
