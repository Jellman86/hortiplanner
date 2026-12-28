<script lang="ts">
  import Wifi from "@lucide/svelte/icons/wifi";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import {
    describeLiveStatus,
    kindsInUse,
    languages,
    mediaTypeLabels,
    printerPresets,
    printMethodLabels,
    printProblems,
    type LabelKind,
    type LabelStockDetails,
    type PrinterDetails,
    type PrinterMediaType,
    type PrinterPrintMethod,
    type PrinterRequest,
  } from "../../lib/printing";
  import { attempt } from "../../lib/types";
  import { onStepChange, stepOf } from "../../lib/steps";
  import { createWizardHistory } from "../../lib/wizardHistory";
  import FormFooter from "../FormFooter.svelte";
  import WizardSteps from "../WizardSteps.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    stocks,
    editing = null,
    onSaved,
    onCancel,
  }: {
    stocks: LabelStockDetails[];
    editing?: PrinterDetails | null;
    onSaved: (message: string, createdId?: string) => Promise<void> | void;
    onCancel: () => void;
  } = $props();

  const stepLabels = [
    i18n.m.settings.printerWizard.printerModel,
    i18n.m.settings.printerWizard.networkAndTest,
    i18n.m.settings.printerWizard.rollAndLabels,
  ];

  const visibleKinds = $derived(kindsInUse());

  const filterLabelsForFeatures = (labels: readonly LabelKind[]): LabelKind[] =>
    labels.filter((kind) => visibleKinds.some((item) => item.kind === kind));

  const initialForm = (): PrinterRequest =>
    editing
      ? {
          name: editing.name,
          address: editing.address,
          port: editing.port,
          language: editing.language,
          dotsPerInch: editing.dotsPerInch,
          labels: [...editing.labels],
          loadedStockId: editing.loadedStockId ?? null,
          printMethod: editing.printMethod ?? null,
          mediaType: editing.mediaType ?? null,
          gapMm: editing.gapMm ?? null,
          darkness: editing.darkness ?? null,
          speedIps: editing.speedIps ?? null,
          offsetXMm: editing.offsetXMm ?? 0,
          offsetYMm: editing.offsetYMm ?? 0,
          rotation: editing.rotation ?? 0,
          maxWidthMm: editing.maxWidthMm ?? 104,
        }
      : {
          name: i18n.m.settings.printerWizard.zebraZt230,
          address: "",
          port: 9100,
          language: "Zpl",
          dotsPerInch: 203,
          labels: filterLabelsForFeatures([
            "PlantLabel",
            "ContainerLabel",
            "PlantPassport",
          ]),
          loadedStockId: null,
          printMethod: "ThermalTransfer",
          mediaType: "Gap",
          gapMm: 2,
          darkness: 20,
          speedIps: 4,
          offsetXMm: 0,
          offsetYMm: 0,
          rotation: 0,
          maxWidthMm: 104,
        };

  let step = $state(0);
  const wizardHistory = createWizardHistory<number>({
    stepKey: "printerStep",
    trailKey: "printerTrail",
    initialStep: 0,
  });
  let formEl = $state<HTMLFormElement | null>(null);
  let headingEl = $state<HTMLHeadingElement | null>(null);
  let nameTouched = $state(untrack(() => Boolean(editing)));
  let selectedPreset = $state(
    untrack(() => (editing ? "custom" : "zebra-zt230-203")),
  );
  let form = $state<PrinterRequest>(untrack(initialForm));
  let problem = $state("");
  let pinging = $state(false);
  let pingResult = $state<{
    ok: boolean;
    message: string;
    detectedDpi?: number | null;
  } | null>(null);
  let saving = $state(false);

  /** Brings the top of the step into view below the bar along the top, and starts the keyboard there. */
  async function showStep() {
    await tick();
    formEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    headingEl?.focus({ preventScroll: true });
  }

  onMount(() => {
    void showStep();
    return onStepChange(() => {
      if (stepOf<number>("printerWizardSession") == null) return;
      const kept = wizardHistory.readStep(0);
      if (kept >= 0 && kept < stepLabels.length && kept !== step) {
        step = kept;
        problem = "";
        void showStep();
      }
    });
  });

  function moveStep(next: number) {
    const mode = wizardHistory.jumpTo(next, step);
    if (mode !== "history") {
      step = next;
    }
    void showStep();
  }

  function choosePreset(presetId: string) {
    selectedPreset = presetId;
    const preset = printerPresets.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    form = {
      ...form,
      ...preset.defaults,
      name: nameTouched ? form.name : (preset.defaults.name ?? ""),
      darkness: preset.defaults.darkness ?? null,
      speedIps: preset.defaults.speedIps ?? null,
      labels: preset.defaults.labels
        ? filterLabelsForFeatures(preset.defaults.labels)
        : form.labels,
    };
  }

  function toggleLabel(kind: LabelKind, on: boolean) {
    form.labels = on
      ? [...form.labels.filter((item) => item !== kind), kind]
      : form.labels.filter((item) => item !== kind);
  }

  function applyLoadedStock(stockId: string) {
    const chosen = stocks.find((item) => item.id === stockId) ?? null;
    form.loadedStockId = chosen?.id ?? null;
    if (chosen) {
      form.mediaType = chosen.mediaType;
      form.gapMm = chosen.gapMm;
      form.printMethod = chosen.printMethod;
      if (chosen.darkness !== null && chosen.darkness !== undefined) {
        const raw = Number(chosen.darkness);
        form.darkness = form.language === "Tspl" ? Math.min(15, raw) : raw;
      }
      if (chosen.speedIps !== null && chosen.speedIps !== undefined) {
        form.speedIps = chosen.speedIps;
      }
    }
  }

  async function checkConnection() {
    problem = "";
    pingResult = null;
    const address = form.address.trim();
    if (!address) {
      pingResult = {
        ok: false,
        message: i18n.m.settings.printerWizard.enterThePrintersIpAddressOr,
      };
      return;
    }

    pinging = true;
    try {
      const { data, response, error } = await api.POST(
        "/api/printers/identify",
        {
          body: {
            address,
            port: Number(form.port),
            language: form.language,
          },
        },
      );
      if (response.ok && data) {
        const parts: string[] = [
          i18n.t(
            i18n.m.settings.printerWizard.hortiplannerReachedThePrinterAt,
            { resolvedAddress: data.resolvedAddress || address },
          ),
        ];
        if (data.identity?.model) {
          const { model, dotsPerInch, firmware } = data.identity;
          parts.push(
            dotsPerInch
              ? firmware
                ? i18n.t(i18n.m.settings.printerAdjust.itsAPrintingDotsAnInch, {
                    model,
                    dotsPerInch,
                    firmware,
                  })
                : i18n.t(
                    i18n.m.settings.printerAdjust.itsAPrintingDotsAnInch2,
                    { model, dotsPerInch },
                  )
              : firmware
                ? i18n.t(i18n.m.settings.printerAdjust.itsAWithFirmware, {
                    model,
                    firmware,
                  })
                : i18n.t(i18n.m.settings.printerWizard.itsA, { model }),
          );
        }
        if (data.twoWaySupported && data.liveStatus) {
          parts.push(describeLiveStatus(data).summary);
        }
        const detected = data.identity?.dotsPerInch
          ? Number(data.identity.dotsPerInch)
          : null;
        pingResult = {
          ok: true,
          message: parts.join(" "),
          detectedDpi:
            detected === 203 || detected === 300 || detected === 600
              ? detected
              : null,
        };
      } else {
        const code = (error as { problem?: string } | undefined)?.problem ?? "";
        pingResult = {
          ok: false,
          message:
            printProblems[code] ??
            i18n.m.settings.printerWizard.checkTheAddressForExample192,
        };
      }
    } catch {
      pingResult = {
        ok: false,
        message: i18n.m.settings.printerWizard.couldNotReachTheServerTo,
      };
    } finally {
      pinging = false;
    }
  }

  function nextStep() {
    problem = "";
    if (step === 0 && !form.name.trim()) {
      problem = i18n.m.settings.printerWizard.giveThisPrinterAClearName;
      return;
    }
    if (step === 1 && !form.address.trim()) {
      problem = i18n.m.settings.printerWizard.enterThePrintersIpAddressOr2;
      return;
    }
    moveStep(Math.min(stepLabels.length - 1, step + 1));
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    saving = true;
    problem = "";

    await attempt(
      async () => {
        const body: PrinterRequest = {
          ...$state.snapshot(form),
          name: form.name.trim(),
          address: form.address.trim(),
          port: Number(form.port),
          dotsPerInch: Number(form.dotsPerInch),
          gapMm:
            form.gapMm === null ||
            form.gapMm === undefined ||
            String(form.gapMm) === ""
              ? null
              : Number(form.gapMm),
          darkness:
            form.darkness === null ||
            form.darkness === undefined ||
            String(form.darkness) === ""
              ? null
              : Number(form.darkness),
          speedIps:
            form.speedIps === null ||
            form.speedIps === undefined ||
            String(form.speedIps) === ""
              ? null
              : Number(form.speedIps),
          offsetXMm: Number(form.offsetXMm ?? 0),
          offsetYMm: Number(form.offsetYMm ?? 0),
          rotation: Number(form.rotation ?? 0),
          maxWidthMm: Number(form.maxWidthMm ?? 104),
        };

        const { data, response } = editing
          ? await api.PUT("/api/printers/{id}", {
              params: { path: { id: editing.id } },
              body,
            })
          : await api.POST("/api/printers", { body });

        if (response.ok) {
          const id =
            (data as { id?: string } | undefined)?.id ??
            editing?.id ??
            undefined;
          await onSaved(
            i18n.t(i18n.m.settings.printerWizard.saved, { name: body.name }),
            id,
          );
        } else {
          problem =
            response.status === 409
              ? i18n.m.settings.printerWizard.theresAlreadyAPrinterWithThat
              : i18n.m.settings.printerWizard.pleaseCheckThePrinterAddressPort;
        }
      },
      (message) => (problem = message),
    );
    saving = false;
  }
</script>

<form class="form-card stack wizard" bind:this={formEl} onsubmit={submit}>
  <div class="wizard-head">
    <h2 class="form-heading" bind:this={headingEl} tabindex="-1">
      {editing
        ? i18n.t(i18n.m.settings.printerWizard.edit, { name: editing.name })
        : i18n.m.settings.printerWizard.setUpALabelPrinter}
    </h2>
  </div>

  <WizardSteps
    steps={stepLabels}
    current={step + 1}
    onSelect={(n) => moveStep(n - 1)}
  />

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  {#if step === 0}
    {#if !editing}
      <div class="stack tight">
        <p class="field-label">
          {i18n.m.settings.printerWizard.chooseAPrinterModelPreset}
        </p>
        <div class="preset-grid">
          {#each printerPresets as preset (preset.id)}
            <button
              type="button"
              class="preset-card"
              class:selected={selectedPreset === preset.id}
              aria-pressed={selectedPreset === preset.id}
              onclick={() => choosePreset(preset.id)}
            >
              <strong>{preset.label}</strong>
              <span class="muted">{preset.note}</span>
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <label>
      {i18n.m.settings.printerWizard.printerName}
      <input
        bind:value={form.name}
        oninput={() => (nameTouched = true)}
        required
        placeholder={i18n.m.settings.printerWizard.pottingBenchZebraZt230}
      />
    </label>

    <div class="field-grid">
      <label>
        {i18n.m.settings.printerWizard.printerLanguage}
        <select bind:value={form.language}>
          {#each languages as item (item.language)}
            <option value={item.language}>{item.label}</option>
          {/each}
        </select>
      </label>
      <label>
        {i18n.m.settings.printerWizard.printHeadResolution}
        <select bind:value={form.dotsPerInch}>
          <option value={203}>
            {i18n.m.settings.printerWizard.n203DotsAnInch}
          </option>
          <option value={300}>
            {i18n.m.settings.printerWizard.n300DotsAnInch}
          </option>
          <option value={600}>
            {i18n.m.settings.printerWizard.n600DotsAnInch}
          </option>
        </select>
      </label>
    </div>

    <div class="field-grid">
      <label>
        {i18n.m.settings.printerWizard.printMethod}
        <select
          value={form.printMethod ?? ""}
          onchange={(e) =>
            (form.printMethod =
              (e.currentTarget.value as PrinterPrintMethod) || null)}
        >
          <option value="">
            {i18n.m.settings.printerAdjust.leaveThePrintersOwnSetting}
          </option>
          {#each Object.entries(printMethodLabels) as [value, text] (value)}
            <option {value}>{text}</option>
          {/each}
        </select>
      </label>
      <label>
        {i18n.m.settings.printerWizard.maxPrintableWidthMm}
        <input
          type="number"
          min="20"
          max="300"
          inputmode="numeric"
          bind:value={form.maxWidthMm}
        />
      </label>
    </div>
    <p class="muted">
      {i18n.m.settings.printerWizard.choosingAPresetAboveFillsIn}
    </p>
  {:else if step === 1}
    <p class="muted">
      {i18n.m.settings.printerWizard.reserveAFixedIpAddressFor}
    </p>
    <div class="field-grid">
      <label>
        {i18n.m.settings.printerWizard.ipAddressOrNetworkName}
        <input
          bind:value={form.address}
          required
          autocomplete="off"
          autocapitalize="none"
          inputmode="url"
          placeholder="192.168.110.50"
        />
      </label>
      <label>
        {i18n.m.settings.printerWizard.port}
        <input
          bind:value={form.port}
          type="number"
          min="1"
          max="65535"
          inputmode="numeric"
          required
        />
      </label>
    </div>

    <div class="row">
      <button
        type="button"
        class="secondary"
        disabled={pinging}
        onclick={checkConnection}
      >
        <Wifi size={16} aria-hidden="true" />
        {pinging
          ? i18n.m.settings.printerWizard.checking
          : i18n.m.settings.printerWizard.checkThePrinterNoLabel}
      </button>
    </div>

    {#if pingResult}
      <div
        class={pingResult.ok ? "card done stack tight" : "problem"}
        role="status"
      >
        <span>{pingResult.message}</span>
        {#if pingResult.ok && pingResult.detectedDpi && pingResult.detectedDpi !== Number(form.dotsPerInch)}
          <div>
            <button
              type="button"
              class="small-button"
              onclick={() => {
                form.dotsPerInch = pingResult!.detectedDpi!;
              }}
            >
              {i18n.t(i18n.m.settings.printerWizard.useDotsAnInch, {
                detectedDpi: pingResult.detectedDpi,
              })}
            </button>
          </div>
        {/if}
      </div>
    {/if}

    <div class="field-grid">
      <label>
        {i18n.m.settings.printerAdjust.howItFindsEachLabel}
        <select
          value={form.mediaType ?? ""}
          onchange={(e) =>
            (form.mediaType =
              (e.currentTarget.value as PrinterMediaType) || null)}
        >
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
          bind:value={form.gapMm}
        />
      </label>
    </div>
    <p class="muted">
      {i18n.m.settings.printerWizard.leaveTheGapAt2Mm}
    </p>
  {:else}
    <label>
      {i18n.m.settings.printerWizard.rollCurrentlyLoadedInThisPrinter}
      <select
        value={form.loadedStockId ?? ""}
        onchange={(e) => applyLoadedStock(e.currentTarget.value)}
      >
        <option value="">{i18n.m.settings.printerWizard.noRollChosen}</option>
        {#each stocks as stock (stock.id)}
          <option value={stock.id}>
            {stock.name}
          </option>
        {/each}
      </select>
    </label>
    <p class="muted">
      {i18n.m.settings.printerWizard.thePrinterTakesOnTheRolls}
    </p>

    <fieldset class="stack tight">
      <legend class="field-label">
        {i18n.m.settings.printerWizard.whichLabelsPrintHere}
      </legend>
      <div class="tick-row">
        {#each visibleKinds as item (item.kind)}
          <label class="tick">
            <input
              type="checkbox"
              checked={form.labels.includes(item.kind)}
              onchange={(event) =>
                toggleLabel(item.kind, event.currentTarget.checked)}
            />
            {item.label}
          </label>
        {/each}
      </div>
    </fieldset>

    <div class="field-grid">
      <label>
        {form.language === "Tspl"
          ? i18n.m.settings.printerWizard.darkness0To15LeaveBlank
          : i18n.m.settings.printerWizard.darkness0To30LeaveBlank}
        <input
          type="number"
          min="0"
          max={form.language === "Tspl" ? 15 : 30}
          bind:value={form.darkness}
          placeholder={i18n.m.settings.printerWizard.n20ForResin}
        />
      </label>
      <label>
        {i18n.m.settings.labelRolls.speedInInchesASecond1}
        <input
          type="number"
          min="1"
          max="12"
          bind:value={form.speedIps}
          placeholder={i18n.m.settings.printerWizard.n3Or4ForResin}
        />
      </label>
    </div>
    <p class="muted">
      {i18n.m.settings.printerWizard.darknessAndSpeedAreOptionalSo}
    </p>

    {#if !editing}
      <div class="first-day">
        <h3>{i18n.m.settings.printerWizard.onTheFirstDay}</h3>
        <ol>
          <li>
            {i18n.m.settings.printerWizard.reserveThePrintersAddressOnYour}
          </li>
          <li>
            {i18n.m.settings.printerWizard.loadAFullResinRibbonInk}
          </li>
          <li>
            {i18n.m.settings.printerWizard.onceItsSavedHereOpenAdjust}
          </li>
          <li>
            {i18n.m.settings.printerWizard.printASampleAndRubIt}
          </li>
        </ol>
      </div>
    {/if}
  {/if}

  <FormFooter
    primaryLabel={step < stepLabels.length - 1
      ? i18n.m.common.continue
      : saving
        ? i18n.m.common.saving
        : editing
          ? i18n.m.settings.printerWizard.saveChanges
          : i18n.m.settings.printerWizard.savePrinter}
    primaryType={step < stepLabels.length - 1 ? "button" : "submit"}
    primaryDisabled={step < stepLabels.length - 1 ? false : saving}
    onPrimary={step < stepLabels.length - 1 ? nextStep : undefined}
    backLabel={step > 0 ? i18n.m.common.back : ""}
    onBack={step > 0 ? () => moveStep(step - 1) : undefined}
    cancelLabel={i18n.m.common.cancel}
    {onCancel}
  />
</form>

<style>
  .wizard {
    scroll-margin-top: calc(
      var(--topbar-height) + env(safe-area-inset-top) + 1rem
    );
  }

  .wizard-head h2:focus {
    outline: none;
  }

  .first-day {
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .first-day h3 {
    margin: 0 0 0.4rem;
    font-size: 1rem;
  }

  .first-day ol {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin: 0;
    padding-left: 1.25rem;
  }

  .wizard-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
    gap: 0.6rem;
  }

  .preset-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.25rem;
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    min-height: auto;
    font-weight: 400;
  }

  .preset-card.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 20%, transparent);
    background: color-mix(in srgb, var(--accent) 7%, var(--surface));
  }

  .preset-card span {
    font-size: 0.85rem;
    line-height: 1.35;
  }
</style>
