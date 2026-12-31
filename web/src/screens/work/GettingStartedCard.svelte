<script lang="ts" module>
  export interface GettingStartedSteps {
    nurseryDetailsDone: boolean;
    passportsDecided: boolean;
    placesDone: boolean;
    potSizesDone: boolean;
    stockStarted: boolean;
    firstBatchDone: boolean;
    nurseryName: string | null;
    address: string | null;
    registrationNumber: string | null;
    passportsOn: boolean;
    sellsTradeOrDistance: boolean | null;
  }

  export interface GettingStartedStatus {
    dismissed: boolean;
    steps: GettingStartedSteps | null;
  }
</script>

<script lang="ts">
  import { tick } from "svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Package from "@lucide/svelte/icons/package";
  import Sprout from "@lucide/svelte/icons/sprout";
  import Upload from "@lucide/svelte/icons/upload";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import { isOn, setFeature } from "../../lib/features.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { loadNeeds } from "../../lib/needs.svelte";
  import type { PlaceKind } from "../../lib/places";
  import type { Schemas } from "../../lib/types";

  let {
    isOwner,
    atBench,
    status,
    onRefresh,
    onDismiss,
    onOpenSupplierInvoice,
    onAddSeedPacket,
    onAddAlreadyGrowing,
    onOpenImport,
    onStartFirstBatch,
  }: {
    isOwner: boolean;
    atBench: boolean;
    status: GettingStartedStatus | null;
    onRefresh: () => Promise<void>;
    onDismiss: () => Promise<void>;
    onOpenSupplierInvoice?: () => void;
    onAddSeedPacket: () => void;
    onAddAlreadyGrowing: () => void;
    onOpenImport: () => void;
    onStartFirstBatch: () => void;
  } = $props();

  const commonPotSizes = ["7cm", "9cm", "11cm", "13cm", "1L", "2L", "3L", "5L"];
  const areaKindOptions = $derived<{ kind: PlaceKind; label: string }[]>([
    {
      kind: "Greenhouse",
      label: i18n.m.work.gettingStarted.areaKinds.Greenhouse,
    },
    {
      kind: "Polytunnel",
      label: i18n.m.work.gettingStarted.areaKinds.Polytunnel,
    },
    {
      kind: "StandingBed",
      label: i18n.m.work.gettingStarted.areaKinds.StandingBed,
    },
    {
      kind: "ColdFrame",
      label: i18n.m.work.gettingStarted.areaKinds.ColdFrame,
    },
    {
      kind: "SalesArea",
      label: i18n.m.work.gettingStarted.areaKinds.SalesArea,
    },
    { kind: "Area", label: i18n.m.work.gettingStarted.areaKinds.Area },
  ]);

  const steps = $derived(status?.steps ?? null);
  const completedCount = $derived(
    steps
      ? [
          steps.nurseryDetailsDone,
          steps.passportsDecided,
          steps.placesDone,
          steps.potSizesDone,
          steps.stockStarted,
          steps.firstBatchDone,
        ].filter(Boolean).length
      : 0,
  );
  const allDone = $derived(steps !== null && completedCount === 6);

  const firstOpenStep = $derived.by(() => {
    if (!steps) return 1;
    if (!steps.nurseryDetailsDone) return 1;
    if (!steps.passportsDecided) return 2;
    if (!steps.placesDone) return 3;
    if (!steps.potSizesDone) return 4;
    if (!steps.stockStarted) return 5;
    if (!steps.firstBatchDone) return 6;
    return 0;
  });

  let manuallyOpen = $state<number | null>(null);
  let card = $state<HTMLElement>();
  const activeStep = $derived(manuallyOpen ?? firstOpenStep);

  // Step 1 fields
  let nurseryName = $state("");
  let nurseryAddress = $state("");
  let step1Initialised = false;
  let step1Busy = $state(false);
  let step1Problem = $state("");

  // Step 2 fields
  let passportAnswer = $state<"yes" | "no" | "abroad" | null>(null);
  let regNumber = $state("");
  let step2Initialised = false;
  // The button that was pressed is the one that says "Saving…".
  type Step2Button = "number" | "later" | "off" | "keep";
  let step2Saving = $state<Step2Button | null>(null);
  const step2Busy = $derived(step2Saving !== null);
  let step2Problem = $state("");

  // Step 3 fields
  let siteName = $state(i18n.m.work.gettingStarted.siteNameDefault);
  let existingSite = $state<{ id: string; name: string } | null>(null);
  let savedArea = $state<{ id: string; name: string; kind: PlaceKind } | null>(
    null,
  );
  let placesChecked = false;
  let areaKind = $state<PlaceKind>("Greenhouse");
  let areaName = $state(i18n.m.work.gettingStarted.firstGrowingAreaDefault);
  let benchCount = $state<string | number | null>("");
  let step3Busy = $state(false);
  let step3Problem = $state("");

  // Step 4 fields
  let chosenPots = $state<Record<string, boolean>>({});
  let customPot = $state("");
  let step4Busy = $state(false);
  let step4Problem = $state("");

  let dismissing = $state(false);

  $effect(() => {
    if (steps && !step1Initialised) {
      nurseryName = steps.nurseryName ?? "";
      nurseryAddress = steps.address ?? "";
      step1Initialised = true;
    }
    if (steps && !step2Initialised) {
      regNumber = steps.registrationNumber ?? "";
      if (steps.sellsTradeOrDistance !== null) {
        passportAnswer = steps.sellsTradeOrDistance ? "yes" : "no";
      } else if (!steps.passportsOn) {
        passportAnswer = "no";
      } else if (steps.registrationNumber) {
        passportAnswer = "yes";
      }
      step2Initialised = true;
    }
  });

  async function loadExistingSite() {
    try {
      const { data, response } = await api.GET("/api/locations");
      if (response.ok && data) {
        const site = data.find((p) => !p.archived && p.kind === "Site");
        existingSite = site ? { id: site.id, name: site.name } : null;
      }
    } catch {
      // If places can't be checked yet, leave the site field available.
    }
  }

  $effect(() => {
    if (isOwner && !atBench && activeStep === 3 && !placesChecked) {
      placesChecked = true;
      void loadExistingSite();
    }
  });

  // A saved step folds away and the next opens, which leaves a phone part-way down it or past the card. This brings
  // the next step's heading to the top and starts the keyboard there.
  async function moveOn(refreshed: Promise<unknown> = onRefresh()) {
    manuallyOpen = null;
    await refreshed;
    await tick();
    const next = card?.querySelector<HTMLElement>('[aria-expanded="true"]');
    next?.focus({ preventScroll: true });
    next?.scrollIntoView?.({ block: "start" });
  }

  function toggleStep(stepNumber: number) {
    manuallyOpen = activeStep === stepNumber ? 0 : stepNumber;
  }

  async function saveNurseryNameAndAddress(event: SubmitEvent) {
    event.preventDefault();
    const cleanName = nurseryName.trim();
    const cleanAddress = nurseryAddress.trim();
    if (!cleanName || !cleanAddress) {
      step1Problem = i18n.m.work.gettingStarted.step1Missing;
      return;
    }
    step1Busy = true;
    step1Problem = "";
    try {
      const existing = await api.GET("/api/settings/nursery");
      if (!existing.response.ok || !existing.data) {
        step1Problem = i18n.m.work.gettingStarted.nurseryLoadFailed;
        return;
      }
      const { response } = await api.PUT("/api/settings/nursery", {
        body: {
          ...existing.data,
          name: cleanName,
          address: cleanAddress,
          setsRenewal: true,
        },
      });
      if (!response.ok) {
        step1Problem = i18n.m.work.gettingStarted.nurserySaveFailed;
        return;
      }
      await moveOn();
    } catch {
      step1Problem = i18n.m.common.offline;
    } finally {
      step1Busy = false;
    }
  }

  // Where we stand uses this answer too, so it's saved whichever way the owner goes on from here.
  async function saveSelling(
    sellsTradeOrDistance: boolean,
    registrationNumber?: string,
  ) {
    const existing = await api.GET("/api/settings/nursery");
    if (!existing.response.ok || !existing.data) {
      step2Problem = i18n.m.work.gettingStarted.nurseryLoadFailed;
      return false;
    }
    const { response } = await api.PUT("/api/settings/nursery", {
      body: {
        ...existing.data,
        ...(registrationNumber ? { registrationNumber } : {}),
        sellsTradeOrDistance,
        setsTradeOrDistance: true,
        setsRenewal: true,
      },
    });
    if (!response.ok) {
      step2Problem = registrationNumber
        ? i18n.m.work.gettingStarted.regSaveFailed
        : i18n.m.work.gettingStarted.answerSaveFailed;
      return false;
    }
    return true;
  }

  async function switchPassports(on: boolean) {
    if (isOn("Passports") !== on) {
      step2Problem = await setFeature("Passports", on);
    }
    return !step2Problem;
  }

  async function finishStep2(
    pressed: Step2Button,
    save: () => Promise<boolean>,
  ) {
    step2Saving = pressed;
    step2Problem = "";
    try {
      if (!(await save())) return;
      await moveOn(Promise.all([onRefresh(), loadNeeds()]));
    } catch {
      step2Problem = i18n.m.common.offline;
    } finally {
      step2Saving = null;
    }
  }

  function saveRegistrationNumber(event: SubmitEvent) {
    event.preventDefault();
    const cleanReg = regNumber.trim();
    if (!cleanReg) {
      step2Problem = i18n.m.work.gettingStarted.aphaRegMissing;
      return;
    }
    void finishStep2(
      "number",
      async () =>
        (await switchPassports(true)) && (await saveSelling(true, cleanReg)),
    );
  }

  // The question is answered, so the step is done. Where we stand goes on asking for the number.
  function addNumberLater() {
    void finishStep2(
      "later",
      async () => (await switchPassports(true)) && (await saveSelling(true)),
    );
  }

  function sellOnlyInPerson(keepPassportsOn: boolean) {
    void finishStep2(
      keepPassportsOn ? "keep" : "off",
      async () =>
        (await saveSelling(false)) && (await switchPassports(keepPassportsOn)),
    );
  }

  async function savePlaces(event: SubmitEvent) {
    event.preventDefault();
    const cleanArea = areaName.trim();
    const cleanSite = siteName.trim();
    if (!existingSite && !cleanSite) {
      step3Problem = i18n.m.work.gettingStarted.siteMissing;
      return;
    }
    if (!cleanArea) {
      step3Problem = i18n.m.work.gettingStarted.areaMissing;
      return;
    }
    const trimmedBenches = String(benchCount ?? "").trim();
    const benches = trimmedBenches ? Number(trimmedBenches) : 0;
    if (
      trimmedBenches &&
      (!Number.isInteger(benches) || benches < 1 || benches > 50)
    ) {
      step3Problem = i18n.m.work.gettingStarted.benchCountInvalid;
      return;
    }

    step3Busy = true;
    step3Problem = "";
    const reusingArea =
      savedArea && savedArea.name === cleanArea && savedArea.kind === areaKind
        ? savedArea
        : null;
    try {
      let areaId = reusingArea?.id ?? "";
      if (!areaId) {
        let siteId = existingSite?.id ?? "";
        if (!siteId) {
          const siteRes = await api.POST("/api/locations", {
            body: { name: cleanSite, kind: "Site", parentId: null },
          });
          if (siteRes.response.ok && siteRes.data && "id" in siteRes.data) {
            siteId = siteRes.data.id;
            existingSite = { id: siteId, name: cleanSite };
          } else if (siteRes.response.status === 409) {
            const all = await api.GET("/api/locations");
            const match =
              all.response.ok && all.data
                ? all.data.find(
                    (p) =>
                      !p.archived &&
                      p.kind === "Site" &&
                      p.name.toLowerCase() === cleanSite.toLowerCase(),
                  )
                : undefined;
            if (match) {
              siteId = match.id;
              existingSite = { id: match.id, name: match.name };
            } else {
              step3Problem = i18n.m.work.gettingStarted.siteDuplicate;
              return;
            }
          } else {
            step3Problem = i18n.m.work.gettingStarted.siteSaveFailed;
            return;
          }
        }

        const areaRes = await api.POST("/api/locations", {
          body: { name: cleanArea, kind: areaKind, parentId: siteId },
        });
        if (!areaRes.response.ok || !areaRes.data || !("id" in areaRes.data)) {
          step3Problem =
            areaRes.response.status === 409
              ? i18n.m.work.gettingStarted.areaDuplicate
              : i18n.m.work.gettingStarted.areaSaveFailed;
          return;
        }
        areaId = areaRes.data.id;
        savedArea = { id: areaId, name: cleanArea, kind: areaKind };
      }

      if (benches > 0) {
        const benchRes = await api.POST("/api/locations/several", {
          body: {
            kind: "Bench" satisfies Schemas["LocationKind"],
            parentId: areaId,
            prefix: i18n.m.work.gettingStarted.benchPrefix,
            from: 1,
            to: benches,
          },
        });
        if (!benchRes.response.ok) {
          manuallyOpen = 3;
          step3Problem = i18n.m.work.gettingStarted.benchesSaveFailed;
          await onRefresh();
          return;
        }
      }

      savedArea = null;
      await moveOn();
    } catch {
      if (savedArea) {
        manuallyOpen = 3;
        step3Problem = i18n.m.work.gettingStarted.benchesOffline;
        await onRefresh();
      } else {
        step3Problem = i18n.m.common.offline;
      }
    } finally {
      step3Busy = false;
    }
  }

  async function savePotSizes(event: SubmitEvent) {
    event.preventDefault();
    const toAdd = commonPotSizes.filter((size) => chosenPots[size]);
    const extra = customPot.trim();
    if (extra && !toAdd.some((s) => s.toLowerCase() === extra.toLowerCase())) {
      toAdd.push(extra);
    }
    if (toAdd.length === 0) {
      step4Problem = i18n.m.work.gettingStarted.potSizeNoneChosen;
      return;
    }

    step4Busy = true;
    step4Problem = "";
    let savedAny = false;
    let currentName = "";
    try {
      let failedName = "";
      for (const name of toAdd) {
        currentName = name;
        const { response } = await api.POST("/api/pot-sizes", {
          body: { name, quantityInStock: null },
        });
        if (!response.ok && response.status !== 409) {
          failedName = name;
          break;
        }
        savedAny = true;
        if (name in chosenPots) {
          chosenPots[name] = false;
        }
        if (extra && name.toLowerCase() === extra.toLowerCase()) {
          customPot = "";
        }
      }
      if (failedName) {
        manuallyOpen = 4;
        step4Problem = savedAny
          ? i18n.t(i18n.m.work.gettingStarted.potSizePartialFailed, {
              name: failedName,
            })
          : i18n.t(i18n.m.work.gettingStarted.potSizeFailed, {
              name: failedName,
            });
        if (savedAny) {
          await onRefresh();
        }
        return;
      }
      customPot = "";
      await moveOn();
    } catch {
      if (savedAny && currentName) {
        manuallyOpen = 4;
        step4Problem = i18n.t(
          i18n.m.work.gettingStarted.potSizePartialOffline,
          { name: currentName },
        );
        await onRefresh();
      } else {
        step4Problem = i18n.m.common.offline;
      }
    } finally {
      step4Busy = false;
    }
  }

  async function putAway() {
    dismissing = true;
    try {
      await onDismiss();
    } finally {
      dismissing = false;
    }
  }
</script>

{#if !atBench && status && !status.dismissed}
  {#if isOwner && steps && !allDone}
    {@const m = i18n.m.work.gettingStarted}
    <section
      class="card getting-started stack"
      bind:this={card}
      aria-labelledby="getting-started-heading"
    >
      <div class="getting-started-head">
        <div class="stack tight">
          <h2 id="getting-started-heading">{m.heading}</h2>
          <p class="muted">{m.intro}</p>
        </div>
        <span class="getting-started-progress" aria-live="polite">
          {i18n.t(m.progress, {
            completed: formatNumber(completedCount, i18n.locale),
          })}
        </span>
      </div>

      <div class="getting-started-bar" aria-hidden="true">
        <span style={`width: ${(completedCount / 6) * 100}%`}></span>
      </div>

      <ol class="getting-started-list">
        <li class:done={steps.nurseryDetailsDone}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 1}
            onclick={() => toggleStep(1)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.nurseryDetailsDone}
                <CircleCheck size={18} />
              {:else}
                1
              {/if}
            </span>
            <span class="step-title">{m.step1Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 1}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 1}
            <form class="step-body stack" onsubmit={saveNurseryNameAndAddress}>
              <p class="muted">
                {isOn("Passports") ? m.step1Intro : m.step1IntroPlain}
              </p>
              <label>
                {m.nurseryNameLabel}
                <input
                  bind:value={nurseryName}
                  placeholder={m.nurseryNamePlaceholder}
                  required
                />
              </label>
              <label>
                {m.addressLabel}
                <textarea
                  bind:value={nurseryAddress}
                  rows="3"
                  placeholder={m.addressPlaceholder}
                  required></textarea>
              </label>
              {#if step1Problem}
                <p class="problem" role="alert">{step1Problem}</p>
              {/if}
              <div class="row">
                <button type="submit" disabled={step1Busy}>
                  <Check size={16} aria-hidden="true" />
                  {step1Busy ? i18n.m.common.saving : m.saveNameAndAddress}
                </button>
              </div>
            </form>
          {/if}
        </li>

        <li class:done={steps.passportsDecided}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 2}
            onclick={() => toggleStep(2)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.passportsDecided}
                <CircleCheck size={18} />
              {:else}
                2
              {/if}
            </span>
            <span class="step-title">{m.step2Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 2}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 2}
            <div class="step-body stack">
              <p class="muted">{m.step2Intro}</p>
              <div class="row">
                <button
                  type="button"
                  class={passportAnswer === "yes" ? "" : "secondary"}
                  aria-pressed={passportAnswer === "yes"}
                  onclick={() => {
                    passportAnswer = "yes";
                    step2Problem = "";
                  }}
                >
                  {m.yesBusinessOrPost}
                </button>
                <button
                  type="button"
                  class={passportAnswer === "no" ? "" : "secondary"}
                  aria-pressed={passportAnswer === "no"}
                  onclick={() => {
                    passportAnswer = "no";
                    step2Problem = "";
                  }}
                >
                  {m.noFaceToFaceOnly}
                </button>
                <button
                  type="button"
                  class={passportAnswer === "abroad" ? "" : "secondary"}
                  aria-pressed={passportAnswer === "abroad"}
                  onclick={() => {
                    passportAnswer = "abroad";
                    step2Problem = "";
                  }}
                >
                  {m.notInTheUk}
                </button>
              </div>

              {#if passportAnswer === "yes"}
                <form class="stack" onsubmit={saveRegistrationNumber}>
                  <p class="muted">{m.aphaGuidanceIntro}</p>
                  <div>
                    <a
                      class="small-button"
                      href="https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain"
                      target="_blank"
                      rel="noopener"
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      {m.govUkGuidanceLink}
                    </a>
                  </div>
                  <label>
                    {m.aphaRegLabel}
                    <input
                      bind:value={regNumber}
                      placeholder={m.aphaRegPlaceholder}
                      autocomplete="off"
                    />
                  </label>
                  {#if step2Problem}
                    <p class="problem" role="alert">{step2Problem}</p>
                  {/if}
                  <div class="row">
                    <button type="submit" disabled={step2Busy}>
                      <Check size={16} aria-hidden="true" />
                      {step2Saving === "number"
                        ? i18n.m.common.saving
                        : m.saveRegNumber}
                    </button>
                    <button
                      type="button"
                      class="secondary"
                      disabled={step2Busy}
                      onclick={addNumberLater}
                    >
                      {step2Saving === "later"
                        ? i18n.m.common.saving
                        : m.addLater}
                    </button>
                  </div>
                </form>
              {:else if passportAnswer === "no"}
                <div class="stack">
                  <p class="muted">{m.noPassportsExplainer}</p>
                  {#if step2Problem}
                    <p class="problem" role="alert">{step2Problem}</p>
                  {/if}
                  <div class="row">
                    <button
                      type="button"
                      disabled={step2Busy}
                      onclick={() => sellOnlyInPerson(false)}
                    >
                      {step2Saving === "off"
                        ? i18n.m.common.saving
                        : m.turnOffPassports}
                    </button>
                    <button
                      type="button"
                      class="secondary"
                      disabled={step2Busy}
                      onclick={() => sellOnlyInPerson(true)}
                    >
                      {step2Saving === "keep"
                        ? i18n.m.common.saving
                        : m.keepPassportsOn}
                    </button>
                  </div>
                </div>
              {:else if passportAnswer === "abroad"}
                <div class="stack">
                  <p class="muted">
                    {m.abroadExplainer}
                  </p>
                  {#if step2Problem}
                    <p class="problem" role="alert">{step2Problem}</p>
                  {/if}
                  <div class="row">
                    <button
                      type="button"
                      disabled={step2Busy}
                      onclick={() =>
                        finishStep2("off", () => switchPassports(false))}
                    >
                      {step2Busy ? i18n.m.common.saving : m.turnOffUkPassports}
                    </button>
                  </div>
                </div>
              {/if}
            </div>
          {/if}
        </li>

        <li class:done={steps.placesDone}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 3}
            onclick={() => toggleStep(3)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.placesDone}
                <CircleCheck size={18} />
              {:else}
                3
              {/if}
            </span>
            <span class="step-title">{m.step3Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 3}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 3}
            <form class="step-body stack" onsubmit={savePlaces}>
              <p class="muted">{m.step3Intro}</p>
              {#if existingSite}
                <p class="muted">
                  {i18n.t(m.addingToSite, { site: existingSite.name })}
                </p>
              {:else}
                <label>
                  {m.siteNameLabel}
                  <input
                    bind:value={siteName}
                    placeholder={m.siteNameDefault}
                    required
                  />
                </label>
              {/if}
              <div class="step-grid">
                <label>
                  {m.areaTypeLabel}
                  <select bind:value={areaKind}>
                    {#each areaKindOptions as option (option.kind)}
                      <option value={option.kind}>{option.label}</option>
                    {/each}
                  </select>
                </label>
                <label>
                  {m.firstGrowingAreaLabel}
                  <input
                    bind:value={areaName}
                    placeholder={m.firstGrowingAreaDefault}
                    required
                  />
                </label>
              </div>
              <label>
                {m.benchCountLabel}
                <input
                  type="number"
                  min="1"
                  max="50"
                  inputmode="numeric"
                  bind:value={benchCount}
                  placeholder={m.benchCountPlaceholder}
                />
              </label>
              {#if step3Problem}
                <p class="problem" role="alert">{step3Problem}</p>
              {/if}
              <div class="row">
                <button type="submit" disabled={step3Busy}>
                  <Check size={16} aria-hidden="true" />
                  {step3Busy
                    ? i18n.m.common.saving
                    : savedArea &&
                        savedArea.name === areaName.trim() &&
                        savedArea.kind === areaKind
                      ? m.addBenches
                      : m.savePlaces}
                </button>
              </div>
            </form>
          {/if}
        </li>

        <li class:done={steps.potSizesDone}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 4}
            onclick={() => toggleStep(4)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.potSizesDone}
                <CircleCheck size={18} />
              {:else}
                4
              {/if}
            </span>
            <span class="step-title">{m.step4Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 4}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 4}
            <form class="step-body stack" onsubmit={savePotSizes}>
              <p class="muted">{m.step4Intro}</p>
              <div class="pot-checks">
                {#each commonPotSizes as size (size)}
                  <label class="pot-check">
                    <input type="checkbox" bind:checked={chosenPots[size]} />
                    <span>{size}</span>
                  </label>
                {/each}
              </div>
              <label>
                {m.anotherSizeLabel}
                <input
                  bind:value={customPot}
                  placeholder={m.anotherSizePlaceholder}
                />
              </label>
              {#if step4Problem}
                <p class="problem" role="alert">{step4Problem}</p>
              {/if}
              <div class="row">
                <button type="submit" disabled={step4Busy}>
                  <Check size={16} aria-hidden="true" />
                  {step4Busy ? m.adding : m.addChosenPotSizes}
                </button>
              </div>
            </form>
          {/if}
        </li>

        <li class:done={steps.stockStarted}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 5}
            onclick={() => toggleStep(5)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.stockStarted}
                <CircleCheck size={18} />
              {:else}
                5
              {/if}
            </span>
            <span class="step-title">{m.step5Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 5}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 5}
            <div class="step-body stack">
              <p class="muted">{m.step5Intro}</p>
              <div class="step-actions">
                {#if onOpenSupplierInvoice && isOn("Purchases")}
                  <button
                    type="button"
                    class="secondary"
                    onclick={onOpenSupplierInvoice}
                  >
                    <FileUp size={16} aria-hidden="true" />
                    {m.addSupplierInvoice}
                  </button>
                {/if}
                <button
                  type="button"
                  class="secondary"
                  onclick={onAddSeedPacket}
                >
                  <Package size={16} aria-hidden="true" />
                  {m.addSeedPacketByHand}
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={onAddAlreadyGrowing}
                >
                  <Sprout size={16} aria-hidden="true" />
                  {m.addAlreadyGrowing}
                </button>
                <button type="button" class="secondary" onclick={onOpenImport}>
                  <Upload size={16} aria-hidden="true" />
                  {m.importSpreadsheet}
                </button>
              </div>
            </div>
          {/if}
        </li>

        <li class:done={steps.firstBatchDone}>
          <button
            type="button"
            class="step-toggle"
            aria-expanded={activeStep === 6}
            onclick={() => toggleStep(6)}
          >
            <span class="step-badge" aria-hidden="true">
              {#if steps.firstBatchDone}
                <CircleCheck size={18} />
              {:else}
                6
              {/if}
            </span>
            <span class="step-title">{m.step6Title}</span>
            <span class="step-chevron" aria-hidden="true">
              {#if activeStep === 6}
                <ChevronDown size={18} />
              {:else}
                <ChevronRight size={18} />
              {/if}
            </span>
          </button>
          {#if activeStep === 6}
            <div class="step-body stack">
              <p class="muted">{m.step6Intro}</p>
              <div class="row">
                <button type="button" onclick={onStartFirstBatch}>
                  <Sprout size={16} aria-hidden="true" />
                  {m.startFirstBatch}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          {/if}
        </li>
      </ol>

      <div class="getting-started-wait">
        <strong>{m.canWaitLead}</strong>
        <span>{m.canWaitList}</span>
      </div>

      <div class="getting-started-foot">
        <button
          type="button"
          class="link-button"
          disabled={dismissing}
          onclick={() => void putAway()}
        >
          <X size={16} aria-hidden="true" />
          {m.putAway}
        </button>
      </div>
    </section>
  {:else if !isOwner}
    <section
      class="card staff-welcome stack tight"
      aria-labelledby="staff-welcome-heading"
    >
      <h2 id="staff-welcome-heading">
        {i18n.m.work.gettingStarted.staffHeading}
      </h2>
      <p>{i18n.m.work.gettingStarted.staffBody}</p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          disabled={dismissing}
          onclick={() => void putAway()}
        >
          <Check size={16} aria-hidden="true" />
          {i18n.m.work.gettingStarted.staffDismiss}
        </button>
      </div>
    </section>
  {/if}
{/if}

<style>
  .getting-started,
  .staff-welcome {
    border-color: var(--accent);
    background: var(--surface-raised);
  }

  .getting-started-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  .getting-started-head h2,
  .staff-welcome h2 {
    margin: 0;
    font-size: 1.15rem;
  }

  .getting-started-progress {
    display: inline-flex;
    align-items: center;
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    background: var(--accent-surface);
    color: var(--accent-text);
    font-size: 0.85rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .getting-started-bar {
    height: 0.4rem;
    border-radius: 999px;
    background: var(--line);
    overflow: hidden;
  }

  .getting-started-bar span {
    display: block;
    height: 100%;
    background: var(--accent);
    border-radius: 999px;
    transition: width 180ms ease;
  }

  .getting-started-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .getting-started-list > li {
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    background: var(--surface);
    overflow: hidden;
  }

  .getting-started-list > li.done {
    background: var(--surface-subtle);
  }

  .step-toggle {
    width: 100%;
    min-height: max(44px, var(--target, 44px));
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.6rem 0.75rem;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--text);
    text-align: left;
    font-weight: 600;
    justify-content: flex-start;
  }

  .step-toggle:hover {
    background: var(--accent-surface);
  }

  .step-toggle:focus-visible {
    outline-offset: -3px;
  }

  .step-badge {
    flex: 0 0 auto;
    width: 1.65rem;
    height: 1.65rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--surface-raised);
    color: var(--muted);
    font-size: 0.82rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  li.done .step-badge {
    border-color: var(--accent);
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .step-title {
    flex: 1 1 auto;
    min-width: 0;
  }

  li.done .step-title {
    color: var(--muted);
  }

  .step-chevron {
    flex: 0 0 auto;
    color: var(--muted);
    display: inline-flex;
  }

  .step-body {
    padding: 0.2rem 0.9rem 0.9rem;
    border-top: 1px solid var(--line);
  }

  .step-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.75rem;
  }

  .pot-checks {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 5.25rem), 1fr));
    gap: 0.5rem;
  }

  .pot-check {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.45rem;
    min-height: 44px;
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    background: var(--surface-raised);
    cursor: pointer;
    font-weight: 600;
  }

  .pot-check input {
    width: auto;
    min-height: auto;
    margin: 0;
  }

  .step-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .getting-started-wait {
    font-size: 0.9rem;
    color: var(--muted);
    line-height: 1.45;
  }

  .getting-started-wait strong {
    color: var(--text);
  }

  .getting-started-foot {
    display: flex;
    justify-content: flex-end;
  }

  /* On a phone the steps are one list with a line between them, so the page's own work isn't pushed as far down. */
  @media (max-width: 639.98px) {
    .getting-started {
      gap: 0.7rem;
    }

    .getting-started-head {
      gap: 0.4rem 0.75rem;
    }

    .getting-started-list {
      gap: 0;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }

    .getting-started-list > li {
      border-width: 0;
      border-radius: 0;
    }

    .getting-started-list > li + li {
      border-top-width: 1px;
    }

    .step-toggle {
      min-height: max(44px, 2.75rem);
      padding: 0.35rem 0.65rem;
    }

    .step-body {
      padding: 0.6rem 0.75rem 0.85rem;
    }
  }
</style>
