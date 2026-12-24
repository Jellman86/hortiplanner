<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    describePrints,
    forgetLabelStocks,
    forgetPrinters,
    kindsInUse,
    type LabelKind,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";
  import { attempt } from "../../lib/types";
  import PrinterWizard from "./PrinterWizard.svelte";

  let {
    onBack,
    onLabels,
    onLabelRolls,
    onAdjust,
  }: {
    onBack: () => void;
    onLabels: () => void;
    onLabelRolls: () => void;
    onAdjust: (printerId: string) => void;
  } = $props();

  let list = $state<PrinterDetails[]>([]);
  let stocks = $state<LabelStockDetails[]>([]);
  let loaded = $state(false);
  let problem = $state("");
  /** The printer being edited, "new" while one is set up, or null with the wizard closed. */
  let wizard = $state<PrinterDetails | "new" | null>(null);
  let wizardKey = $state(0);
  let saved = $state<{ id: string; message: string; isNew: boolean } | null>(
    null,
  );
  let routing = $state<{
    kind: LabelKind;
    ok: boolean;
    message: string;
  } | null>(null);

  const kinds = $derived(kindsInUse());

  async function load() {
    const [printerRows, stockRows] = await Promise.all([
      api.GET("/api/printers"),
      api.GET("/api/label-stocks"),
    ]);
    list = printerRows.data ?? [];
    stocks = stockRows.data ?? [];
    loaded = true;
    // Print buttons elsewhere ask again, now this may have changed.
    forgetPrinters();
    forgetLabelStocks();
  }

  onMount(() => void attempt(load, (message) => (problem = message)));

  function openWizard(which: PrinterDetails | "new") {
    wizard = which;
    wizardKey += 1;
    saved = null;
    routing = null;
  }

  async function wizardSaved(message: string, id?: string) {
    const isNew = wizard === "new";
    wizard = null;
    await attempt(load, (said) => (problem = said));
    saved = id ? { id, message, isNew } : null;
  }

  const printsOn = (kind: LabelKind) =>
    list.filter((printer) => printer.labels.includes(kind));

  // Ticks are sent one after another, each as the printer's whole list, so quick ones never overtake each other.
  let sending: Promise<void> = Promise.resolve();

  function tickKind(
    printer: PrinterDetails,
    item: { kind: LabelKind; label: string },
    on: boolean,
  ) {
    const before = [...printer.labels];
    printer.labels = on
      ? [...new Set([...printer.labels, item.kind])]
      : printer.labels.filter((kind) => kind !== item.kind);
    const labels = [...printer.labels];

    sending = sending.then(() =>
      attempt(
        async () => {
          const { response } = await api.PATCH("/api/printers/{id}/labels", {
            params: { path: { id: printer.id } },
            body: { labels },
          });
          if (response.ok) {
            forgetPrinters();
            routing = {
              kind: item.kind,
              ok: true,
              message: on
                ? `Saved. These now print on ${printer.name}.`
                : `Saved. These no longer print on ${printer.name}.`,
            };
          } else {
            await load();
            routing = {
              kind: item.kind,
              ok: false,
              message: "That change couldn't be saved. Please try again.",
            };
          }
        },
        (message) => {
          if (message) {
            printer.labels = before;
            routing = { kind: item.kind, ok: false, message };
          }
        },
      ),
    );
  }
</script>

<main class="stack page-wide">
  <div class="title-row">
    <h1>Printers</h1>
    {#if wizard !== "new"}
      <button type="button" class="set-up" onclick={() => openWizard("new")}>
        <Plus size={16} aria-hidden="true" /> Set up a printer
      </button>
    {/if}
  </div>
  <p class="muted">
    Labels can go straight to a label printer on your network. Any label can
    still be opened as a PDF and printed from there.
  </p>
  <div class="row page-links">
    <button type="button" class="link-button" onclick={onLabelRolls}>
      <ArrowRight size={16} aria-hidden="true" /> Go to Label rolls
    </button>
    <button type="button" class="link-button" onclick={onLabels}>
      <ArrowRight size={16} aria-hidden="true" /> Go to Labels
    </button>
  </div>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if wizard}
    {#key wizardKey}
      <PrinterWizard
        {stocks}
        editing={wizard === "new" ? null : wizard}
        onSaved={wizardSaved}
        onCancel={() => (wizard = null)}
      />
    {/key}
  {/if}

  {#if list.length > 0}
    <ul class="printer-list" aria-label="Your printers">
      {#each list as printer (printer.id)}
        <li class="card">
          <div class="printer-row">
            <PrinterIcon size={24} aria-hidden="true" />
            <div class="printer-who">
              <h2>{printer.name}</h2>
              <span class="muted">
                {printer.address}, port {printer.port}
              </span>
            </div>
            <div class="printer-what">
              <span>
                {#if printer.loadedStock}
                  Loaded with <strong>{printer.loadedStock.name}</strong>
                {:else}
                  No roll is chosen for this printer yet.
                {/if}
              </span>
              <span class="muted">{describePrints(printer, kinds)}</span>
            </div>
            <div class="printer-actions">
              <button
                type="button"
                class="secondary"
                aria-label="Adjust and test {printer.name}"
                onclick={() => onAdjust(printer.id)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" /> Adjust and test
              </button>
              <button
                type="button"
                class="secondary"
                aria-label="Edit {printer.name}"
                onclick={() => openWizard(printer)}
              >
                <Pencil size={16} aria-hidden="true" /> Edit
              </button>
            </div>
          </div>
          {#if saved?.id === printer.id}
            <p class="card done" role="status">
              <span>
                {saved.message}{saved.isNew
                  ? " Next, choose Adjust and test to check it and line up the labels."
                  : ""}
              </span>
            </p>
          {/if}
        </li>
      {/each}
    </ul>

    <section class="stack routing" aria-labelledby="routing-title">
      <div>
        <h2 id="routing-title">Which printer prints each label</h2>
        <p class="muted">
          Tick more than one printer to be asked which to use. A label with no
          ticks opens as a PDF.
        </p>
      </div>
      <div class="table-wrap">
        <table class="data-table" aria-labelledby="routing-title">
          <thead>
            <tr>
              <th scope="col">Label</th>
              {#each list as printer (printer.id)}
                <th scope="col" class="pick">{printer.name}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each kinds as item (item.kind)}
              <tr>
                <th scope="row">
                  {item.label}
                  {#if printsOn(item.kind).length === 0}
                    <span class="muted">Opens as a PDF</span>
                  {/if}
                  {#if routing?.kind === item.kind}
                    <span
                      class={routing.ok ? "routed" : "routed not-saved"}
                      role={routing.ok ? "status" : "alert"}
                    >
                      {routing.message}
                    </span>
                  {/if}
                </th>
                {#each list as printer (printer.id)}
                  <td class="pick">
                    <label class="pick-box">
                      <input
                        type="checkbox"
                        aria-label="Print {item.label.toLowerCase()} on {printer.name}"
                        checked={printer.labels.includes(item.kind)}
                        onchange={(event) =>
                          tickKind(printer, item, event.currentTarget.checked)}
                      />
                    </label>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {:else if loaded && !wizard}
    <p class="note-empty muted">
      You haven't set up a label printer yet, so every label opens as a PDF.
      Choose Set up a printer to be taken through it in three steps.
    </p>
  {/if}

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  .set-up {
    flex: none;
  }

  .page-links {
    flex-wrap: wrap;
  }

  .printer-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .printer-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.6rem 0.85rem;
    align-items: center;
  }

  .printer-row h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  .printer-who,
  .printer-what {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .printer-what,
  .printer-actions {
    grid-column: 1 / -1;
  }

  .printer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .routing {
    margin-top: 1rem;
  }

  .routing h2 {
    margin: 0 0 0.25rem;
    font-size: 1.2rem;
  }

  .routing p {
    margin: 0;
  }

  .routing tbody th {
    position: static;
    background: none;
    color: var(--text);
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
    white-space: normal;
  }

  .routing tbody tr:last-child th {
    border-bottom: 0;
  }

  .routing thead .pick {
    white-space: normal;
  }

  .routing td.pick {
    padding-block: 0.25rem;
  }

  .routing tbody th span {
    display: block;
    font-size: 0.85rem;
    font-weight: 400;
  }

  .routed {
    color: var(--growing-tag-text);
  }

  .not-saved {
    color: var(--problem);
  }

  .routing .pick {
    min-width: 7rem;
    text-align: center;
  }

  /* The whole cell is the target, so a thumb doesn't need to find the box. */
  .pick-box {
    display: grid;
    place-items: center;
    min-height: 2.5rem;
    margin: 0;
    cursor: pointer;
  }

  .pick-box input {
    width: 1.35rem;
    height: 1.35rem;
    min-height: 0;
    accent-color: var(--accent);
    cursor: pointer;
  }

  @container page (min-width: 52rem) {
    .printer-row {
      grid-template-columns: auto minmax(0, 2fr) minmax(0, 3fr) auto;
      gap: 1rem;
    }

    .printer-what,
    .printer-actions {
      grid-column: auto;
    }

    .routing .table-wrap {
      width: fit-content;
      min-width: min(100%, 40rem);
      max-width: 100%;
    }
  }
</style>
