<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pencil from "@lucide/svelte/icons/pencil";
  import PrinterIcon from "@lucide/svelte/icons/printer";
  import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Loading from "../work/Loading.svelte";
  import {
    describePrints,
    forgetLabelStocks,
    forgetPrinters,
    kindsInUse,
    type LabelKind,
    type LabelStockDetails,
    type PrinterDetails,
  } from "../../lib/printing";
  import { scrollEdges } from "../../lib/scrollEdges";
  import { attempt } from "../../lib/types";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import PrinterWizard from "./PrinterWizard.svelte";
  import SaveResult from "./SaveResult.svelte";
  import { i18n } from "../../lib/i18n";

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

  const loader = createLoader(
    i18n.m.settings.printers.printersCouldntBeLoadedJustNow,
  );
  let list = $state<PrinterDetails[]>([]);
  let stocks = $state<LabelStockDetails[]>([]);
  let problem = $state("");
  /** The printer being edited, "new" while one is set up, or null with the wizard closed. */
  let wizard = $state<PrinterDetails | "new" | null>(null);
  let addButton = $state<HTMLButtonElement | null>(null);
  let wizardKey = $state(0);
  let wizardSessionSeq = 0;
  let activeWizardSession = 0;
  let saved = $state<{ id: string; message: string; isNew: boolean } | null>(
    null,
  );
  let routing = $state<{
    kind: LabelKind;
    ok: boolean;
    message: string;
  } | null>(null);

  const kinds = $derived(kindsInUse());

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [printerRows, stockRows] = await Promise.all([
          api.GET("/api/printers"),
          api.GET("/api/label-stocks"),
        ]);
        list = expectLoaded(
          printerRows,
          i18n.m.settings.printers.printersCouldntBeLoadedJustNow,
        );
        stocks = expectLoaded(
          stockRows,
          i18n.m.settings.printers.printersCouldntBeLoadedJustNow,
        );
        // Print buttons elsewhere ask again, now this may have changed.
        forgetPrinters();
        forgetLabelStocks();
      },
      { reset },
    );
  }

  onMount(() => {
    void load();
    return onStepChange(() => {
      const session = stepOf<number>("printerWizardSession");
      if (session != null) {
        if (activeWizardSession === 0 || session !== activeWizardSession) {
          history.back();
        }
      } else if (wizard !== null) {
        wizard = null;
        activeWizardSession = 0;
      }
    });
  });

  function openWizard(which: PrinterDetails | "new") {
    activeWizardSession = ++wizardSessionSeq;
    wizard = which;
    wizardKey += 1;
    saved = null;
    routing = null;
    pushSteps({
      printerWizardSession: activeWizardSession,
      printerStep: 0,
      printerTrail: [0],
    });
  }

  function closeWizard() {
    const hadSession = stepOf<number>("printerWizardSession") != null;
    const wasNew = wizard === "new";
    wizard = null;
    activeWizardSession = 0;
    if (hadSession) {
      replaceSteps({
        printerWizardSession: null,
        printerStep: null,
        printerTrail: null,
      });
    }
    if (wasNew) {
      void tick().then(() => {
        if (addButton?.isConnected && !addButton.hasAttribute("aria-hidden")) {
          addButton.focus();
        }
      });
    }
  }

  async function wizardSaved(message: string, id?: string) {
    const isNew = wizard === "new";
    closeWizard();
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
                ? i18n.t(i18n.m.settings.printers.savedTheseNowPrintOn, {
                    name: printer.name,
                  })
                : i18n.t(i18n.m.settings.printers.savedTheseNoLongerPrintOn, {
                    name: printer.name,
                  }),
            };
          } else {
            await load();
            routing = {
              kind: item.kind,
              ok: false,
              message: i18n.m.settings.printers.thatChangeCouldntBeSavedPlease,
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

<main class="page-wide">
  <PageHeader
    title={i18n.m.settings.printers.printers}
    subtitle={i18n.m.settings.printers.labelsCanGoStraightToA}
    actionLabel={!loader.failed ? i18n.m.settings.printers.setUpAPrinter : ""}
    actionDisabled={!loader.loaded}
    actionHidden={wizard !== null}
    bind:actionEl={addButton}
    onAction={() => openWizard("new")}
  />
  <div class="row page-links">
    <button type="button" class="link-button" onclick={onLabelRolls}>
      <ArrowRight size={16} aria-hidden="true" />
      {i18n.m.settings.printerAdjust.goToLabelRolls}
    </button>
    <button type="button" class="link-button" onclick={onLabels}>
      <ArrowRight size={16} aria-hidden="true" />
      {i18n.m.settings.printers.goToLabels}
    </button>
  </div>

  <SaveResult {problem} />

  {#if wizard}
    {#key wizardKey}
      <PrinterWizard
        {stocks}
        editing={wizard === "new" ? null : wizard}
        onSaved={wizardSaved}
        onCancel={closeWizard}
      />
    {/key}
  {/if}

  {#if loader.loading}
    <Loading text={i18n.m.settings.printers.loadingPrinters} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if list.length > 0}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <ul class="printer-list" aria-label={i18n.m.settings.printers.yourPrinters}>
      {#each list as printer (printer.id)}
        <li class="card">
          <div class="printer-row">
            <PrinterIcon size={24} aria-hidden="true" />
            <div class="printer-who">
              <h2>{printer.name}</h2>
              <span class="muted">
                {i18n.t(i18n.m.settings.printers.port, {
                  address: printer.address,
                  port: printer.port,
                })}
              </span>
            </div>
            <div class="printer-what">
              <span>
                {#if printer.loadedStock}
                  {#each i18n.parts( i18n.m.settings.printers.loadedWith, { name: printer.loadedStock.name } ) as part, index (index)}{#if part.key === "name"}<strong>
                        {part.text}
                      </strong>{:else}{part.text}{/if}{/each}
                {:else}
                  {i18n.m.settings.printers.noRollIsChosenForThis}
                {/if}
              </span>
              <span class="muted">{describePrints(printer, kinds)}</span>
            </div>
            <div class="printer-actions">
              <button
                type="button"
                class="secondary"
                aria-label={i18n.t(
                  i18n.m.settings.printerAdjust.adjustAndTest,
                  {
                    name: printer.name,
                  },
                )}
                onclick={() => onAdjust(printer.id)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                {i18n.m.settings.printers.adjustAndTest2}
              </button>
              <button
                type="button"
                class="secondary"
                aria-label={i18n.t(i18n.m.settings.printers.edit, {
                  name: printer.name,
                })}
                onclick={() => openWizard(printer)}
              >
                <Pencil size={16} aria-hidden="true" />
                {i18n.m.common.edit}
              </button>
            </div>
          </div>
          {#if saved?.id === printer.id}
            <SaveResult
              saved={saved.isNew
                ? i18n.t(i18n.m.settings.printers.nextChooseAdjustAndTestTo, {
                    message: saved.message,
                  })
                : saved.message}
            />
          {/if}
        </li>
      {/each}
    </ul>

    <section class="stack routing" aria-labelledby="routing-title">
      <div>
        <h2 id="routing-title">
          {i18n.m.settings.printers.whichPrinterPrintsEachLabel}
        </h2>
        <p class="muted">
          {i18n.m.settings.printers.tickMoreThanOnePrinterTo}
        </p>
      </div>
      <div class="table-scroll-shell" use:scrollEdges>
        <div class="table-wrap">
          <table class="data-table" aria-labelledby="routing-title">
            <thead>
              <tr>
                <th scope="col">{i18n.m.settings.printers.label}</th>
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
                      <span class="muted">
                        {i18n.m.settings.printers.opensAsAPdf}
                      </span>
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
                          aria-label={i18n.t(i18n.m.settings.printers.printOn, {
                            item: i18n.inSentence(item.label),
                            name: printer.name,
                          })}
                          checked={printer.labels.includes(item.kind)}
                          onchange={(event) =>
                            tickKind(
                              printer,
                              item,
                              event.currentTarget.checked,
                            )}
                        />
                      </label>
                    </td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  {:else if loader.loaded && !wizard}
    <p class="note-empty muted">
      {i18n.m.settings.printers.youHaventSetUpALabel}
    </p>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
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
    margin-top: 0.5rem;
  }

  .routing h2 {
    margin: 0 0 0.25rem;
    font-size: 1.2rem;
  }

  .routing p {
    margin: 0;
  }

  /* The label's name stays put while the printers scroll past it, so a tick always has a name beside it. */
  .routing th:first-child {
    left: 0;
    z-index: 1;
    min-width: 9rem;
    box-shadow: 1px 0 0 var(--line);
  }

  .routing .table-scroll-shell::before {
    display: none;
  }

  .routing tbody th {
    top: auto;
    background: var(--surface);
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

  /* The whole cell is the target, so a thumb doesn't need to find the box. */
  .routing td.pick {
    position: relative;
    height: 2.75rem;
    padding: 0;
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
    min-width: 5.5rem;
    text-align: center;
  }

  .pick-box {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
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

    .routing .pick {
      min-width: 7rem;
    }

    .routing .table-scroll-shell {
      width: fit-content;
      min-width: min(100%, 40rem);
      max-width: 100%;
    }
  }
</style>
