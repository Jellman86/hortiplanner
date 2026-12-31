<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import PageHeader from "../PageHeader.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Crosshair from "@lucide/svelte/icons/crosshair";
  import FileText from "@lucide/svelte/icons/file-text";
  import HardDrive from "@lucide/svelte/icons/hard-drive";
  import Moon from "@lucide/svelte/icons/moon";
  import Play from "@lucide/svelte/icons/play";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import Sun from "@lucide/svelte/icons/sun";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Wifi from "@lucide/svelte/icons/wifi";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    describeLiveStatus,
    describeOffset,
    describeStock,
    forgetLabelStocks,
    forgetPrinters,
    kindsInUse,
    maxDarknessFor,
    maxVerticalOffsetMm,
    mediaTypeLabels,
    numberOrNull,
    printerRequest,
    printMethodLabels,
    printProblems,
    samplesFor,
    type LabelKind,
    type LabelStockDetails,
    type PrinterAction,
    type PrinterDetails,
    type PrinterMediaType,
    type PrinterPrintMethod,
    type PrinterRequest,
    type PrinterStatusResponse,
  } from "../../lib/printing";
  import { i18n } from "../../lib/i18n";
  import RollShape from "./RollShape.svelte";
  import SaveResult from "./SaveResult.svelte";

  let {
    printerId,
    onPrinters,
    onLabelRolls,
  }: {
    printerId: string;
    onPrinters: () => void;
    onLabelRolls: () => void;
  } = $props();

  type Part = "ready" | "roll" | "line" | "dark" | "sample" | "more";

  let printer = $state<PrinterDetails | null>(null);
  let stocks = $state<LabelStockDetails[]>([]);
  let loaded = $state(false);
  /** What's being sent or saved. One thing at a time, as the printer takes one connection. */
  let busy = $state("");
  /** The latest result in each part of the page, shown beside the button that caused it. */
  let notes = $state<Partial<Record<Part, { ok: boolean; message: string }>>>(
    {},
  );

  let status = $state<PrinterStatusResponse | null>(null);
  let sweep = $state<number[]>([]);
  let keepOnRoll = $state(true);
  let chosenSample = $state<LabelKind | null>(null);

  // Boxes to type in, filled from the printer when it loads and after their own part is saved, so a nudge in one part
  // doesn't wipe a number half typed in another.
  let exact = $state({ across: 0, down: 0, rotation: 0 });
  let speed = $state<number | null>(null);
  let hardware = $state<{
    printMethod: PrinterPrintMethod | "";
    mediaType: PrinterMediaType | "";
    gapMm: number | null;
  }>({ printMethod: "", mediaType: "", gapMm: null });

  crumbs(() => (printer ? [{ label: printer.name }] : []));

  const zebra = $derived(printer?.language === "Zpl");
  const across = $derived(Number(printer?.offsetXMm ?? 0));
  const down = $derived(Number(printer?.offsetYMm ?? 0));
  const darkness = $derived(numberOrNull(printer?.darkness));
  const mostDown = $derived(
    printer ? maxVerticalOffsetMm(printer.language, printer.dotsPerInch) : 15,
  );
  const darkest = $derived(printer ? maxDarknessFor(printer.language) : 30);
  // Halfway for a printer still on its own setting, which Hortiplanner can't read.
  const startingDarkness = $derived(zebra ? 18 : 10);
  const reply = $derived(status ? describeLiveStatus(status) : null);
  const samples = $derived(printer ? samplesFor(printer, kindsInUse()) : []);
  const sample = $derived(
    samples.find((item) => item.kind === chosenSample) ?? samples[0],
  );

  const fillExact = () =>
    (exact = { across, down, rotation: Number(printer?.rotation ?? 0) });
  const fillSpeed = () => (speed = numberOrNull(printer?.speedIps));
  const fillHardware = () =>
    (hardware = {
      printMethod: printer?.printMethod ?? "",
      mediaType: printer?.mediaType ?? "",
      gapMm: numberOrNull(printer?.gapMm),
    });

  function fillAll() {
    fillExact();
    fillSpeed();
    fillHardware();
  }

  const loader = createLoader(
    i18n.m.settings.printerAdjust.thisPrintersSettingsCouldntBeLoaded,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [printerRows, stockRows] = await Promise.all([
          api.GET("/api/printers"),
          api.GET("/api/label-stocks"),
        ]);
        const list = expectLoaded(
          printerRows,
          i18n.m.settings.printerAdjust.thisPrintersSettingsCouldntBeLoaded,
        );
        stocks = expectLoaded(
          stockRows,
          i18n.m.settings.printerAdjust.thisPrintersSettingsCouldntBeLoaded,
        );
        printer = list.find((item) => item.id === printerId) ?? null;
        loaded = true;
        // Print buttons elsewhere ask again, now this may have changed.
        forgetPrinters();
        forgetLabelStocks();
      },
      { reset },
    );
  }

  onMount(async () => {
    window.scrollTo(0, 0);
    await load();
    if (loader.loaded) {
      fillAll();
    }
  });

  type Sent = { response: Response; error?: unknown };

  /** Sends or saves one thing, then says how it went in its own part of the page. */
  async function send(
    part: Part,
    name: string,
    call: () => Promise<Sent>,
    done: string,
    failed: string,
  ): Promise<boolean> {
    busy = name;
    notes[part] = undefined;
    try {
      const { response, error } = await call();
      const why = (error as { problem?: string } | undefined)?.problem ?? "";
      notes[part] = response.ok
        ? { ok: true, message: done }
        : { ok: false, message: printProblems[why] ?? failed };
      return response.ok;
    } catch {
      notes[part] = { ok: false, message: i18n.m.common.offline };
      return false;
    } finally {
      busy = "";
    }
  }

  const path = $derived({ params: { path: { id: printerId } } });

  /** Saves some of the printer's settings and leaves the rest as they are. */
  const change = (
    part: Part,
    name: string,
    changes: Partial<PrinterRequest>,
    done: string,
    failed: string,
  ) =>
    send(
      part,
      name,
      async () => {
        const saved = await api.PUT("/api/printers/{id}", {
          ...path,
          body: { ...printerRequest(printer!), ...changes },
        });
        if (saved.response.ok) await load();
        return saved;
      },
      done,
      failed,
    );

  async function checkStatus() {
    busy = "status";
    notes.ready = undefined;
    status = null;
    try {
      const { data, error } = await api.GET("/api/printers/{id}/status", path);
      if (data) {
        status = data;
      } else {
        const why = (error as { problem?: string } | undefined)?.problem ?? "";
        notes.ready = {
          ok: false,
          message: printProblems[why] ?? printProblems.unreachable,
        };
      }
    } catch {
      notes.ready = { ok: false, message: i18n.m.common.offline };
    } finally {
      busy = "";
    }
  }

  const act = (part: Part, action: PrinterAction, done: string) =>
    send(
      part,
      action,
      async () => {
        const sent = await api.POST("/api/printers/{id}/action", {
          ...path,
          body: { action },
        });
        if (sent.response.ok && action === "DarknessSweep") {
          sweep = (sent.data?.levels ?? []).map(Number);
        }
        return sent;
      },
      done,
      i18n.m.settings.printerAdjust.thePrinterCouldntDoThatPlease,
    );

  async function resume() {
    if (await act("ready", "Resume", "")) {
      // The printer's own word for whether it's running again.
      await checkStatus();
    }
  }

  async function loadRoll(stockId: string) {
    const roll = stocks.find((item) => item.id === stockId);
    const saved = await send(
      "roll",
      "roll",
      async () => {
        const sent = await api.PATCH("/api/printers/{id}/loaded-stock", {
          ...path,
          body: { stockId: stockId || null, applyStockSettings: true },
        });
        if (sent.response.ok) await load();
        return sent;
      },
      roll
        ? i18n.t(i18n.m.settings.printerAdjust.isLoadedAndThePrinterNow, {
            name: roll.name,
          })
        : i18n.m.settings.printerAdjust.noRollIsChosenNowSo,
      i18n.m.settings.printerAdjust.theRollCouldntBeChangedPlease,
    );
    if (saved) {
      fillAll();
      sweep = [];
      chosenSample = null;
    }
  }

  const calibrate = () =>
    send(
      "roll",
      "calibrate",
      () => api.POST("/api/printers/{id}/calibrate", path),
      i18n.m.settings.printerAdjust.thePrinterIsFeedingAFew,
      i18n.m.settings.printerAdjust.theSensorsCouldntBeCalibratedPlease,
    );

  const print = (part: Part, kind: LabelKind | null, done: string) =>
    send(
      part,
      part,
      () =>
        api.POST("/api/printers/{id}/test", {
          ...path,
          body: { kind, alignmentGrid: kind === null, useLoadedStock: true },
        }),
      done,
      i18n.m.settings.printerAdjust.thatDidntPrintPleaseCheckThe,
    );

  async function move(nextAcross: number, nextDown: number) {
    const x = Math.max(-25, Math.min(25, nextAcross));
    const y = Math.max(-mostDown, Math.min(mostDown, nextDown));
    const saved = await change(
      "line",
      "move",
      { offsetXMm: x, offsetYMm: y },
      i18n.t(i18n.m.settings.printerAdjust.printTheRulerAgainToCheck, {
        x: describeOffset(x, y),
      }),
      i18n.m.settings.printerAdjust.thePrintPositionCouldntBeSaved,
    );
    if (saved) fillExact();
  }

  async function saveExact(event: SubmitEvent) {
    event.preventDefault();
    const x = Number(exact.across);
    const y = Number(exact.down);
    const saved = await change(
      "line",
      "exact",
      { offsetXMm: x, offsetYMm: y, rotation: Number(exact.rotation) },
      i18n.t(i18n.m.settings.printerAdjust.thePositionIsSavedPrintThe, {
        x: describeOffset(x, y),
      }),
      i18n.t(i18n.m.settings.printerAdjust.pleaseCheckThoseNumbersPrintingCan, {
        mostDown,
      }),
    );
    if (saved) fillExact();
  }

  const saveDarkness = (
    level: number | null,
    speedIps: number | null,
    changed: "darkness" | "speed",
  ) => {
    const roll = keepOnRoll ? printer!.loadedStock : null;
    const what =
      changed === "speed"
        ? i18n.m.settings.printerAdjust.theSpeedIsSaved
        : i18n.t(i18n.m.settings.printerAdjust.theDarknessIsNow, {
            level: level ?? i18n.m.settings.printerAdjust.thePrintersOwn,
          });
    return send(
      "dark",
      "darkness",
      async () => {
        const saved = await api.PATCH("/api/printers/{id}/darkness", {
          ...path,
          body: { darkness: level, speedIps, saveToRoll: Boolean(roll) },
        });
        if (saved.response.ok) await load();
        return saved;
      },
      roll
        ? i18n.t(i18n.m.settings.printerAdjust.andItsKeptFor, {
            what,
            name: roll.name,
          })
        : `${what}.`,
      i18n.t(i18n.m.settings.printerAdjust.pleaseCheckThoseNumbersDarknessCan, {
        darkest,
      }),
    );
  };

  const savedSpeed = $derived(numberOrNull(printer?.speedIps));

  async function saveSpeed(event: SubmitEvent) {
    event.preventDefault();
    if (await saveDarkness(darkness, numberOrNull(speed), "speed")) fillSpeed();
  }

  async function saveHardware(event: SubmitEvent) {
    event.preventDefault();
    const saved = await change(
      "more",
      "hardware",
      {
        printMethod: hardware.printMethod || null,
        mediaType: hardware.mediaType || null,
        gapMm: numberOrNull(hardware.gapMm),
      },
      i18n.m.settings.printerAdjust.thePrinterSettingsAreSavedCalibrate,
      i18n.m.settings.printerAdjust.pleaseCheckTheGapItCan,
    );
    if (saved) fillHardware();
  }

  async function remove() {
    if (
      !confirm(
        i18n.t(i18n.m.settings.printerAdjust.removeItsLabelsWillOpenAs, {
          name: printer!.name,
        }),
      )
    ) {
      return;
    }
    const removed = await send(
      "more",
      "remove",
      () => api.DELETE("/api/printers/{id}", path),
      "",
      i18n.m.settings.printerAdjust.thePrinterCouldntBeRemovedPlease,
    );
    if (removed) {
      forgetPrinters();
      onPrinters();
    }
  }
</script>

{#snippet note(part: Part)}
  {@const said = notes[part]}
  {#if said}
    <SaveResult
      problem={said.ok ? "" : said.message}
      saved={said.ok ? said.message : ""}
    />
  {/if}
{/snippet}

<main class="page-wide">
  <PageHeader
    title={printer
      ? i18n.t(i18n.m.settings.printerAdjust.adjustAndTest, {
          name: printer.name,
        })
      : i18n.m.settings.printerAdjust.adjustAndTest2}
    helpTopic={i18n.m.settings.printerAdjust.adjustingAndTestingAPrinter}
    helpText={helpCopy.printing.calibration}
    subtitle={printer
      ? i18n.m.settings.printerAdjust.workThroughTheseInOrderWhen
      : ""}
  />

  {#if loader.loading}
    <Loading text={i18n.m.settings.printerAdjust.loadingPrinterSettings} />
  {:else if loader.failed}
    <LoadError
      message={loader.problem}
      onRetry={async () => {
        await load(true);
        if (loader.loaded) fillAll();
      }}
    />
  {:else if printer}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div class="adjust-grid">
      <section class="card stack" aria-labelledby="adjust-ready">
        <h2 id="adjust-ready">
          <span class="part" aria-hidden="true">1</span>
          {i18n.m.settings.printerAdjust.isItReady}
        </h2>
        <p class="muted">
          {i18n.m.settings.printerAdjust.hortiplannerAsksThePrinterHowIt}
        </p>
        <div class="buttons">
          <button type="button" disabled={!!busy} onclick={checkStatus}>
            <Wifi size={16} aria-hidden="true" />
            {busy === "status"
              ? i18n.m.settings.printerAdjust.checking
              : i18n.m.settings.printerAdjust.checkThePrinter}
          </button>
          {#if zebra && status?.liveStatus?.paused}
            <button
              type="button"
              class="secondary"
              disabled={!!busy}
              onclick={resume}
            >
              <Play size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.resumePrinting}
            </button>
          {/if}
        </div>
        {#if status && reply}
          <div
            class="reply"
            class:warn={reply.level === "warn"}
            class:bad={reply.level === "problem"}
            role="status"
          >
            <strong>{reply.summary}</strong>
            {#if status.identity}
              <span>
                {status.identity.dotsPerInch
                  ? status.identity.firmware
                    ? i18n.t(
                        i18n.m.settings.printerAdjust.itsAPrintingDotsAnInch,
                        {
                          model: status.identity.model,
                          dotsPerInch: status.identity.dotsPerInch,
                          firmware: status.identity.firmware,
                        },
                      )
                    : i18n.t(
                        i18n.m.settings.printerAdjust.itsAPrintingDotsAnInch2,
                        {
                          model: status.identity.model,
                          dotsPerInch: status.identity.dotsPerInch,
                        },
                      )
                  : status.identity.firmware
                    ? i18n.t(i18n.m.settings.printerAdjust.itsAWithFirmware, {
                        model: status.identity.model,
                        firmware: status.identity.firmware,
                      })
                    : i18n.t(i18n.m.settings.printerAdjust.itsA, {
                        model: status.identity.model,
                      })}
              </span>
            {/if}
            <span>
              {i18n.t(i18n.m.settings.printerAdjust.itAnsweredFromInMs, {
                resolvedAddress: status.resolvedAddress,
                latencyMs: status.latencyMs,
              })}
            </span>
          </div>
        {/if}
        {@render note("ready")}
      </section>

      <section class="card stack" aria-labelledby="adjust-roll">
        <h2 id="adjust-roll">
          <span class="part" aria-hidden="true">2</span>
          {i18n.m.settings.printerAdjust.roll}
        </h2>
        {#if stocks.length > 0}
          <label>
            {i18n.m.settings.printerAdjust.rollLoadedInThisPrinter}
            <select
              value={printer.loadedStockId ?? ""}
              disabled={!!busy}
              onchange={(e) => void loadRoll(e.currentTarget.value)}
            >
              <option value="">
                {i18n.m.settings.printerAdjust.noRollChosen}
              </option>
              {#each stocks as stock (stock.id)}
                <option value={stock.id}>{stock.name}</option>
              {/each}
            </select>
          </label>
        {:else}
          <p class="muted">
            {i18n.m.settings.printerAdjust.addTheRollsYouBuyFirst}
          </p>
          <button type="button" class="link-button" onclick={onLabelRolls}>
            <ArrowRight size={16} aria-hidden="true" />
            {i18n.m.settings.printerAdjust.goToLabelRolls}
          </button>
        {/if}
        {#if printer.loadedStock}
          <div class="roll-now">
            <RollShape stock={printer.loadedStock} />
            <p class="muted">
              {printer.loadedStock.ribbonNote
                ? i18n.t(i18n.m.settings.printerAdjust.useThisRibbon, {
                    loadedStock: describeStock(printer.loadedStock),
                    ribbonNote: printer.loadedStock.ribbonNote,
                  })
                : `${describeStock(printer.loadedStock)}`}
            </p>
          </div>
        {/if}
        <p class="muted">
          {i18n.m.settings.printerAdjust.calibrateAfterFittingARollSo}
        </p>
        <div class="buttons">
          <button
            type="button"
            class="secondary"
            disabled={!!busy}
            onclick={calibrate}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            {busy === "calibrate"
              ? i18n.m.settings.printerAdjust.sending
              : i18n.m.settings.printerAdjust.calibrateSensors}
          </button>
        </div>
        {@render note("roll")}
      </section>

      <section class="card stack" aria-labelledby="adjust-line">
        <h2 id="adjust-line">
          <span class="part" aria-hidden="true">3</span>
          {i18n.m.settings.printerAdjust.lineItUp}
        </h2>
        <p class="muted">
          {printer.loadedStock?.form === "StickIn"
            ? i18n.m.settings.printerAdjust.printTheRulerThenCheckThat
            : i18n.m.settings.printerAdjust.printTheRulerThenCheckThat2}
          {i18n.m.settings.printerAdjust.ifNotMoveThePrintingAnd}
        </p>
        <div class="buttons">
          <button
            type="button"
            disabled={!!busy}
            onclick={() =>
              void print(
                "line",
                null,
                i18n.m.settings.printerAdjust.theAlignmentRulerIsOnIts,
              )}
          >
            <Crosshair size={16} aria-hidden="true" />
            {busy === "line"
              ? i18n.m.settings.printerAdjust.sending
              : i18n.m.settings.printerAdjust.printAlignmentRuler}
          </button>
        </div>
        <div class="stack tight">
          <p>{describeOffset(across, down)}</p>
          <div
            class="buttons"
            role="group"
            aria-label={i18n.m.settings.printerAdjust.moveThePrinting}
          >
            <button
              type="button"
              class="small-button"
              disabled={!!busy || across <= -25}
              onclick={() => void move(across - 0.5, down)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.left05Mm}
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || across >= 25}
              onclick={() => void move(across + 0.5, down)}
            >
              <ArrowRight size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.right05Mm}
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || down <= -mostDown}
              onclick={() => void move(across, down - 0.5)}
            >
              <ArrowUp size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.up05Mm}
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || down >= mostDown}
              onclick={() => void move(across, down + 0.5)}
            >
              <ArrowDown size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.down05Mm}
            </button>
            {#if across !== 0 || down !== 0}
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() => void move(0, 0)}
              >
                <RotateCcw size={16} aria-hidden="true" />
                {i18n.m.settings.printerAdjust.undoAllMoves}
              </button>
            {/if}
          </div>
        </div>
        {@render note("line")}
        <form class="stack exact" onsubmit={saveExact}>
          <p class="field-label">
            {i18n.m.settings.printerAdjust.orTypeTheExactPosition}
          </p>
          <div class="number-grid">
            <label>
              {i18n.m.settings.printerAdjust.rightMm}
              <input
                type="number"
                step="0.5"
                min="-25"
                max="25"
                required
                bind:value={exact.across}
              />
            </label>
            <label>
              {i18n.m.settings.printerAdjust.downMm}
              <input
                type="number"
                step="0.5"
                min={-mostDown}
                max={mostDown}
                required
                bind:value={exact.down}
              />
            </label>
            <label>
              {i18n.m.settings.printerAdjust.turnTheLabel}
              <select bind:value={exact.rotation}>
                <option value={0}>
                  {i18n.m.settings.printerAdjust.notTurned}
                </option>
                <option value={90}>
                  {i18n.m.settings.printerAdjust.n90Clockwise}
                </option>
                <option value={180}>
                  {i18n.m.settings.printerAdjust.upsideDown}
                </option>
                <option value={270}>
                  {i18n.m.settings.printerAdjust.n270Clockwise}
                </option>
              </select>
            </label>
          </div>
          <p class="muted">
            {i18n.m.settings.printerAdjust.useAMinusNumberToMove}
          </p>
          <div class="buttons">
            <button type="submit" class="secondary" disabled={!!busy}>
              {i18n.m.settings.printerAdjust.saveThePosition}
            </button>
          </div>
        </form>
      </section>

      <section class="card stack" aria-labelledby="adjust-dark">
        <h2 id="adjust-dark">
          <span class="part" aria-hidden="true">4</span>
          {i18n.m.settings.printerAdjust.darknessAndSpeed}
        </h2>
        <p>
          {darkness === null
            ? i18n.m.settings.printerAdjust.thisPrinterIsUsingItsOwn
            : i18n.t(i18n.m.settings.printerAdjust.theDarknessIsOnAScale, {
                darkness,
                darkest,
              })}
        </p>
        {#if printer.loadedStock}
          <label class="tick">
            <input type="checkbox" bind:checked={keepOnRoll} />
            {i18n.m.settings.printerAdjust.saveDarknessAndSpeedForThis}
          </label>
          <p class="muted">
            {keepOnRoll
              ? i18n.t(
                  i18n.m.settings.printerAdjust.eachTimeYouLoadTheDarkness,
                  { name: printer.loadedStock.name },
                )
              : i18n.t(
                  i18n.m.settings.printerAdjust.thisChangesThePrinterForNow,
                  { name: printer.loadedStock.name },
                )}
          </p>
        {/if}
        <div
          class="buttons"
          role="group"
          aria-label={i18n.m.settings.printerAdjust.changeTheDarkness}
        >
          <button
            type="button"
            class="small-button"
            disabled={!!busy || (darkness !== null && darkness <= 0)}
            onclick={() =>
              void saveDarkness(
                Math.max(0, (darkness ?? startingDarkness) - 2),
                savedSpeed,
                "darkness",
              )}
          >
            <Sun size={16} aria-hidden="true" />
            {i18n.m.settings.printerAdjust.lighter}
          </button>
          <button
            type="button"
            class="small-button"
            disabled={!!busy || (darkness !== null && darkness >= darkest)}
            onclick={() =>
              void saveDarkness(
                Math.min(darkest, (darkness ?? startingDarkness) + 2),
                savedSpeed,
                "darkness",
              )}
          >
            <Moon size={16} aria-hidden="true" />
            {i18n.m.settings.printerAdjust.darker}
          </button>
        </div>
        <p class="muted">
          {i18n.m.settings.printerAdjust.notSureWhichIsBestA}
        </p>
        <div class="buttons">
          <button
            type="button"
            class="secondary"
            disabled={!!busy}
            onclick={() =>
              void act(
                "dark",
                "DarknessSweep",
                i18n.m.settings.printerAdjust.fiveLabelsAreOnTheirWay,
              )}
          >
            <PrinterIcon size={16} aria-hidden="true" />
            {busy === "DarknessSweep"
              ? i18n.m.settings.printerAdjust.sending
              : i18n.m.settings.printerAdjust.printDarknessSweep}
          </button>
        </div>
        {#if sweep.length > 0}
          <div
            class="buttons"
            role="group"
            aria-label={i18n.m.settings.printerAdjust.saveTheBestDarkness}
          >
            {#each sweep as level (level)}
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() => void saveDarkness(level, savedSpeed, "darkness")}
              >
                {i18n.t(i18n.m.settings.printerAdjust.save, { level })}
              </button>
            {/each}
          </div>
        {/if}
        <form class="speed" onsubmit={saveSpeed}>
          <label>
            {i18n.m.settings.printerAdjust.speedInInchesASecond1}
            <input
              type="number"
              min="1"
              max="12"
              inputmode="numeric"
              placeholder={i18n.m.settings.printerAdjust.thePrintersOwn2}
              bind:value={speed}
            />
          </label>
          <div class="buttons">
            <button type="submit" class="secondary" disabled={!!busy}>
              {i18n.m.settings.printerAdjust.saveTheSpeed}
            </button>
          </div>
        </form>
        {@render note("dark")}
      </section>

      <section class="card stack sample" aria-labelledby="adjust-sample">
        <h2 id="adjust-sample">
          <span class="part" aria-hidden="true">5</span>
          {i18n.m.settings.printerAdjust.printASample}
        </h2>
        <p class="muted">
          {printer.loadedStock
            ? i18n.t(i18n.m.settings.printerAdjust.samplesAreDrawnToFitThe, {
                name: printer.loadedStock.name,
              })
            : i18n.m.settings.printerAdjust.samplesAreTheSizeSavedUnder}
        </p>
        <label>
          {i18n.m.settings.printerAdjust.kindOfLabel}
          <select
            value={sample?.kind}
            onchange={(e) =>
              (chosenSample = e.currentTarget.value as LabelKind)}
          >
            {#each samples as item (item.kind)}
              <option value={item.kind}>{item.label}</option>
            {/each}
          </select>
        </label>
        {#if sample}<p class="muted">{sample.fit.hint}</p>{/if}
        <div class="buttons">
          <button
            type="button"
            disabled={!!busy || !sample}
            onclick={() =>
              void print(
                "sample",
                sample!.kind,
                i18n.m.settings.printerAdjust.theSampleIsOnItsWay,
              )}
          >
            <PrinterIcon size={16} aria-hidden="true" />
            {busy === "sample"
              ? i18n.m.settings.printerAdjust.sending
              : i18n.m.settings.printerAdjust.printSample}
          </button>
        </div>
        {@render note("sample")}
      </section>

      <details class="card more">
        <summary>
          <h2>{i18n.m.settings.printerAdjust.morePrinterControls}</h2>
        </summary>
        <div class="stack">
          <form class="stack" onsubmit={saveHardware}>
            <div class="field-grid">
              <label>
                {i18n.m.settings.printerAdjust.printMethod}
                <select bind:value={hardware.printMethod}>
                  <option value="">
                    {i18n.m.settings.printerAdjust.leaveThePrintersOwnSetting}
                  </option>
                  {#each Object.entries(printMethodLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
              <label>
                {i18n.m.settings.printerAdjust.howItFindsEachLabel}
                <select bind:value={hardware.mediaType}>
                  <option value="">
                    {i18n.m.settings.printerAdjust.leaveThePrintersOwnSetting}
                  </option>
                  {#each Object.entries(mediaTypeLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
              <label>
                {i18n.m.settings.labelRolls.gapOrMarkSizeMm}
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="25"
                  placeholder={i18n.m.settings.printerAdjust.thePrintersOwn2}
                  bind:value={hardware.gapMm}
                />
              </label>
            </div>
            <div class="buttons">
              <button type="submit" class="secondary" disabled={!!busy}>
                {i18n.m.settings.printerAdjust.savePrinterSettings}
              </button>
            </div>
          </form>
          <div class="buttons">
            {#if zebra}
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() =>
                  void act(
                    "more",
                    "CancelQueue",
                    i18n.m.settings.printerAdjust.theLabelsWaitingInThePrinter,
                  )}
              >
                <CircleX size={16} aria-hidden="true" />
                {i18n.m.settings.printerAdjust.clearThePrintQueue}
              </button>
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() =>
                  void act(
                    "more",
                    "SaveDefaults",
                    i18n.m.settings.printerAdjust
                      .thePrinterWillKeepTheseSettings,
                  )}
              >
                <HardDrive size={16} aria-hidden="true" />
                {i18n.m.settings.printerAdjust.saveSettingsToThePrintersMemory}
              </button>
            {/if}
            <button
              type="button"
              class="small-button"
              disabled={!!busy}
              onclick={() =>
                void act(
                  "more",
                  "PrintConfig",
                  i18n.m.settings.printerAdjust.thePrinterIsPrintingAList,
                )}
            >
              <FileText size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.printPrinterConfiguration}
            </button>
          </div>
          <div class="buttons remove-part">
            <button
              type="button"
              class="small-button danger-link"
              disabled={!!busy}
              onclick={remove}
            >
              <Trash2 size={16} aria-hidden="true" />
              {i18n.m.settings.printerAdjust.removeThisPrinter}
            </button>
          </div>
          {@render note("more")}
        </div>
      </details>
    </div>
  {:else if loaded}
    <p class="muted">
      {i18n.m.settings.printerAdjust.thisPrinterIsntHereAnyMore}
    </p>
    <button type="button" class="link-button" onclick={onPrinters}>
      <ArrowRight size={16} aria-hidden="true" />
      {i18n.m.settings.printerAdjust.goToPrinters}
    </button>
  {/if}

  <button class="back mobile-only" onclick={onPrinters}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .adjust-grid {
    display: grid;
    gap: 1rem;
  }

  .adjust-grid > * {
    min-width: 0;
  }

  h2 {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0;
    font-size: 1.15rem;
  }

  section p {
    margin: 0;
  }

  .sample label {
    max-width: 32rem;
  }

  .part {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.6rem;
    height: 1.6rem;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 700;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .roll-now {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .reply {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--growing-border);
    border-radius: var(--radius);
    background: var(--growing-surface);
    color: var(--growing-tag-text);
    font-size: 0.92rem;
  }

  .reply.warn {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
    color: var(--warning);
  }

  .reply.bad {
    border-color: var(--callout-problem-border);
    background: var(--callout-problem);
    color: var(--problem);
  }

  .exact {
    padding-top: 0.9rem;
    border-top: 1px solid var(--line);
  }

  .number-grid {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.75rem;
  }

  /* A box left on a line of its own takes the whole line. */
  .number-grid > label {
    flex: 1 1 7rem;
    min-width: 0;
  }

  .speed {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.75rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--line);
  }

  .speed label {
    flex: 1 1 12rem;
    max-width: 20rem;
  }

  /* Wide enough for the longest choice to be read in the closed box. */
  .more .field-grid {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  }

  .remove-part {
    padding-top: 0.9rem;
    border-top: 1px solid var(--line);
  }

  .more summary {
    cursor: pointer;
  }

  .more summary h2 {
    display: inline;
  }

  .more[open] summary {
    margin-bottom: 0.5rem;
  }

  @container page (min-width: 52rem) {
    .adjust-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }

    .sample,
    .more {
      grid-column: 1 / -1;
    }
  }
</style>
