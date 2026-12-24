<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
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
  import { attempt, unreachable } from "../../lib/types";
  import HelpTip from "../HelpTip.svelte";
  import RollShape from "./RollShape.svelte";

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
  let problem = $state("");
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

  async function load() {
    const [printerRows, stockRows] = await Promise.all([
      api.GET("/api/printers"),
      api.GET("/api/label-stocks"),
    ]);
    printer =
      (printerRows.data ?? []).find((item) => item.id === printerId) ?? null;
    stocks = stockRows.data ?? [];
    loaded = true;
    // Print buttons elsewhere ask again, now this may have changed.
    forgetPrinters();
    forgetLabelStocks();
  }

  onMount(() => {
    window.scrollTo(0, 0);
    void attempt(
      async () => {
        await load();
        fillAll();
      },
      (message) => (problem = message),
    );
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
      notes[part] = { ok: false, message: unreachable };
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
      notes.ready = { ok: false, message: unreachable };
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
        if (action === "DarknessSweep") {
          sweep = (sent.data?.levels ?? []).map(Number);
        }
        return sent;
      },
      done,
      "The printer couldn't do that. Please check it and try again.",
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
        await load();
        return sent;
      },
      roll
        ? `${roll.name} is loaded, and the printer now uses its settings. Once the roll is fitted, calibrate the sensors.`
        : "No roll is chosen now, so test prints use the sizes saved under Labels.",
      "The roll couldn't be changed. Please try again.",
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
      "The printer is feeding a few labels to find where each one starts. When it stops, print the alignment ruler.",
      "The sensors couldn't be calibrated. Please check the printer and try again.",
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
      "That didn't print. Please check the printer and try again.",
    );

  async function move(nextAcross: number, nextDown: number) {
    const x = Math.max(-25, Math.min(25, nextAcross));
    const y = Math.max(-mostDown, Math.min(mostDown, nextDown));
    const saved = await change(
      "line",
      "move",
      { offsetXMm: x, offsetYMm: y },
      `${describeOffset(x, y)} Print the ruler again to check it.`,
      "The print position couldn't be saved. Please try again.",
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
      `The position is saved. ${describeOffset(x, y)} Print the ruler again to check it.`,
      `Please check those numbers. Printing can move up to 25 mm left or right, and up to ${mostDown} mm up or down.`,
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
        ? "The speed is saved"
        : `The darkness is now ${level ?? "the printer's own"}`;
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
      roll ? `${what}, and it's kept for ${roll.name}.` : `${what}.`,
      `Please check those numbers. Darkness can be 0 to ${darkest}, and speed 1 to 12 inches a second.`,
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
      "The printer settings are saved. Calibrate the sensors again if you changed how it finds each label.",
      "Please check the gap. It can be 0 to 25 mm.",
    );
    if (saved) fillHardware();
  }

  async function remove() {
    if (
      !confirm(
        `Remove ${printer!.name}? Its labels will open as PDFs until another printer takes them.`,
      )
    ) {
      return;
    }
    const removed = await send(
      "more",
      "remove",
      () => api.DELETE("/api/printers/{id}", path),
      "",
      "The printer couldn't be removed. Please try again.",
    );
    if (removed) {
      forgetPrinters();
      onPrinters();
    }
  }
</script>

{#snippet note(part: Part)}
  {@const said = notes[part]}
  {#if said?.message}
    <p
      class={said.ok ? "card done" : "problem"}
      role={said.ok ? "status" : "alert"}
    >
      {said.message}
    </p>
  {/if}
{/snippet}

<main class="stack page-wide">
  <div class="title-row title">
    <h1>Adjust and test{printer ? ` ${printer.name}` : ""}</h1>
    <HelpTip
      topic="adjusting and testing a printer"
      text={helpCopy.printing.calibration}
    />
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if printer}
    <p class="muted">
      Work through these in order when the printer is new or you've changed its
      roll. After that, use whichever part you need.
    </p>

    <div class="adjust-grid">
      <section class="card stack" aria-labelledby="adjust-ready">
        <h2 id="adjust-ready">
          <span class="part" aria-hidden="true">1</span> Is it ready?
        </h2>
        <p class="muted">
          Hortiplanner asks the printer how it is, without using a label.
        </p>
        <div class="buttons">
          <button type="button" disabled={!!busy} onclick={checkStatus}>
            <Wifi size={16} aria-hidden="true" />
            {busy === "status" ? "Checking…" : "Check the printer"}
          </button>
          {#if zebra && status?.liveStatus?.paused}
            <button
              type="button"
              class="secondary"
              disabled={!!busy}
              onclick={resume}
            >
              <Play size={16} aria-hidden="true" /> Resume printing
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
                It's a {status.identity.model}{status.identity.dotsPerInch
                  ? ` printing ${status.identity.dotsPerInch} dots an inch`
                  : ""}{status.identity.firmware
                  ? `, with firmware ${status.identity.firmware}`
                  : ""}.
              </span>
            {/if}
            <span>
              It answered from {status.resolvedAddress} in {status.latencyMs} ms.
            </span>
          </div>
        {/if}
        {@render note("ready")}
      </section>

      <section class="card stack" aria-labelledby="adjust-roll">
        <h2 id="adjust-roll">
          <span class="part" aria-hidden="true">2</span> Roll
        </h2>
        {#if stocks.length > 0}
          <label>
            Roll loaded in this printer
            <select
              value={printer.loadedStockId ?? ""}
              disabled={!!busy}
              onchange={(e) => void loadRoll(e.currentTarget.value)}
            >
              <option value="">No roll chosen</option>
              {#each stocks as stock (stock.id)}
                <option value={stock.id}>{stock.name}</option>
              {/each}
            </select>
          </label>
        {:else}
          <p class="muted">
            Add the rolls you buy first, so test prints are drawn to fit them.
          </p>
          <button type="button" class="link-button" onclick={onLabelRolls}>
            <ArrowRight size={16} aria-hidden="true" /> Go to Label rolls
          </button>
        {/if}
        {#if printer.loadedStock}
          <div class="roll-now">
            <RollShape stock={printer.loadedStock} />
            <p class="muted">
              {describeStock(printer.loadedStock)}{printer.loadedStock
                .ribbonNote
                ? `. Use this ribbon: ${printer.loadedStock.ribbonNote}.`
                : ""}
            </p>
          </div>
        {/if}
        <p class="muted">
          Calibrate after fitting a roll, so the printer finds where each label
          starts. It feeds 2 to 4 labels.
        </p>
        <div class="buttons">
          <button
            type="button"
            class="secondary"
            disabled={!!busy}
            onclick={calibrate}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            {busy === "calibrate" ? "Sending…" : "Calibrate sensors"}
          </button>
        </div>
        {@render note("roll")}
      </section>

      <section class="card stack" aria-labelledby="adjust-line">
        <h2 id="adjust-line">
          <span class="part" aria-hidden="true">3</span> Line it up
        </h2>
        <p class="muted">
          Print the ruler, then check that all four outer lines are on the label{printer
            .loadedStock?.form === "StickIn"
            ? " and the shaded box sits over the pointed end"
            : ""}. If not, move the printing and print it again.
        </p>
        <div class="buttons">
          <button
            type="button"
            disabled={!!busy}
            onclick={() =>
              void print(
                "line",
                null,
                "The alignment ruler is on its way to the printer.",
              )}
          >
            <Crosshair size={16} aria-hidden="true" />
            {busy === "line" ? "Sending…" : "Print alignment ruler"}
          </button>
        </div>
        <div class="stack tight">
          <p>{describeOffset(across, down)}</p>
          <div class="buttons" role="group" aria-label="Move the printing">
            <button
              type="button"
              class="small-button"
              disabled={!!busy || across <= -25}
              onclick={() => void move(across - 0.5, down)}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Left 0.5 mm
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || across >= 25}
              onclick={() => void move(across + 0.5, down)}
            >
              <ArrowRight size={16} aria-hidden="true" /> Right 0.5 mm
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || down <= -mostDown}
              onclick={() => void move(across, down - 0.5)}
            >
              <ArrowUp size={16} aria-hidden="true" /> Up 0.5 mm
            </button>
            <button
              type="button"
              class="small-button"
              disabled={!!busy || down >= mostDown}
              onclick={() => void move(across, down + 0.5)}
            >
              <ArrowDown size={16} aria-hidden="true" /> Down 0.5 mm
            </button>
            {#if across !== 0 || down !== 0}
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() => void move(0, 0)}
              >
                <RotateCcw size={16} aria-hidden="true" /> Undo all moves
              </button>
            {/if}
          </div>
        </div>
        {@render note("line")}
        <form class="stack exact" onsubmit={saveExact}>
          <p class="field-label">Or type the exact position</p>
          <div class="number-grid">
            <label>
              Right (mm)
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
              Down (mm)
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
              Turn the label
              <select bind:value={exact.rotation}>
                <option value={0}>Not turned</option>
                <option value={90}>90° clockwise</option>
                <option value={180}>Upside down</option>
                <option value={270}>270° clockwise</option>
              </select>
            </label>
          </div>
          <p class="muted">Use a minus number to move it left or up.</p>
          <div class="buttons">
            <button type="submit" class="secondary" disabled={!!busy}>
              Save the position
            </button>
          </div>
        </form>
      </section>

      <section class="card stack" aria-labelledby="adjust-dark">
        <h2 id="adjust-dark">
          <span class="part" aria-hidden="true">4</span> Darkness and speed
        </h2>
        <p>
          {darkness === null
            ? "This printer is using its own darkness."
            : `The darkness is ${darkness}, on a scale of 0 to ${darkest}.`}
        </p>
        {#if printer.loadedStock}
          <label class="tick">
            <input type="checkbox" bind:checked={keepOnRoll} />
            Save darkness and speed for this roll
          </label>
          <p class="muted">
            {keepOnRoll
              ? `Each time you load ${printer.loadedStock.name}, the darkness and speed you save here come back.`
              : `This changes the printer for now. Loading ${printer.loadedStock.name} again brings back the roll's own darkness and speed.`}
          </p>
        {/if}
        <div class="buttons" role="group" aria-label="Change the darkness">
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
            <Sun size={16} aria-hidden="true" /> Lighter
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
            <Moon size={16} aria-hidden="true" /> Darker
          </button>
        </div>
        <p class="muted">
          Not sure which is best? A darkness sweep prints 5 labels, each a
          little darker than the last, with its number on it.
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
                "Five labels are on their way. Rub each one with a wet thumb, then save the number that is sharpest without smudging.",
              )}
          >
            <PrinterIcon size={16} aria-hidden="true" />
            {busy === "DarknessSweep" ? "Sending…" : "Print darkness sweep"}
          </button>
        </div>
        {#if sweep.length > 0}
          <div class="buttons" role="group" aria-label="Save the best darkness">
            {#each sweep as level (level)}
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() => void saveDarkness(level, savedSpeed, "darkness")}
              >
                Save {level}
              </button>
            {/each}
          </div>
        {/if}
        <form class="speed" onsubmit={saveSpeed}>
          <label>
            Speed in inches a second, 1 to 12
            <input
              type="number"
              min="1"
              max="12"
              inputmode="numeric"
              placeholder="The printer's own"
              bind:value={speed}
            />
          </label>
          <div class="buttons">
            <button type="submit" class="secondary" disabled={!!busy}>
              Save the speed
            </button>
          </div>
        </form>
        {@render note("dark")}
      </section>

      <section class="card stack sample" aria-labelledby="adjust-sample">
        <h2 id="adjust-sample">
          <span class="part" aria-hidden="true">5</span> Print a sample
        </h2>
        <p class="muted">
          {printer.loadedStock
            ? `Samples are drawn to fit ${printer.loadedStock.name}. The best fit is chosen for you.`
            : "Samples are the size saved under Labels, as no roll is chosen."}
        </p>
        <label>
          Kind of label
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
                "The sample is on its way to the printer.",
              )}
          >
            <PrinterIcon size={16} aria-hidden="true" />
            {busy === "sample" ? "Sending…" : "Print sample"}
          </button>
        </div>
        {@render note("sample")}
      </section>

      <details class="card more">
        <summary><h2>More printer controls</h2></summary>
        <div class="stack">
          <form class="stack" onsubmit={saveHardware}>
            <div class="field-grid">
              <label>
                Print method
                <select bind:value={hardware.printMethod}>
                  <option value="">Leave the printer's own setting</option>
                  {#each Object.entries(printMethodLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
              <label>
                How it finds each label
                <select bind:value={hardware.mediaType}>
                  <option value="">Leave the printer's own setting</option>
                  {#each Object.entries(mediaTypeLabels) as [value, text] (value)}
                    <option {value}>{text}</option>
                  {/each}
                </select>
              </label>
              <label>
                Gap or mark size (mm)
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="25"
                  placeholder="The printer's own"
                  bind:value={hardware.gapMm}
                />
              </label>
            </div>
            <div class="buttons">
              <button type="submit" class="secondary" disabled={!!busy}>
                Save printer settings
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
                    "The labels waiting in the printer have been cleared.",
                  )}
              >
                <CircleX size={16} aria-hidden="true" /> Clear the print queue
              </button>
              <button
                type="button"
                class="small-button"
                disabled={!!busy}
                onclick={() =>
                  void act(
                    "more",
                    "SaveDefaults",
                    "The printer will keep these settings after it's switched off.",
                  )}
              >
                <HardDrive size={16} aria-hidden="true" /> Save settings to the printer's
                memory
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
                  "The printer is printing a list of its own settings.",
                )}
            >
              <FileText size={16} aria-hidden="true" /> Print printer configuration
            </button>
            <button
              type="button"
              class="small-button danger-link"
              disabled={!!busy}
              onclick={remove}
            >
              <Trash2 size={16} aria-hidden="true" /> Remove this printer
            </button>
          </div>
          {@render note("more")}
        </div>
      </details>
    </div>
  {:else if loaded}
    <p class="muted">
      This printer isn't here any more. It may have been removed on another
      device.
    </p>
    <button type="button" class="link-button" onclick={onPrinters}>
      <ArrowRight size={16} aria-hidden="true" /> Go to Printers
    </button>
  {/if}

  <button class="back mobile-only" onclick={onPrinters}>Back</button>
</main>

<style>
  .title {
    flex-wrap: nowrap;
    justify-content: flex-start;
  }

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
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: 0.75rem;
    align-items: end;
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

  .more summary {
    min-height: 0;
    padding-block: 0.4rem;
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
