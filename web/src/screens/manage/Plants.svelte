<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import { plantThumbUrl } from "../../lib/photo";
  import HubNav from "../HubNav.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Pencil from "@lucide/svelte/icons/pencil";
  import PrintButton from "../PrintButton.svelte";
  import type { AskAbout } from "../../lib/assistant.svelte";
  import { crumbs, type Crumb } from "../../lib/crumbs.svelte";
  import { untrack, onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import { stopUsing } from "../../lib/archive";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { isOn } from "../../lib/features.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
  import {
    getConditionalHerbVatNote,
    isConditionalCulinaryHerb,
    plantCategoryToStore,
    plantCategoryWord,
  } from "../../lib/plantCreation";
  import {
    evaluateSeedPassport,
    isReviewSeedSpecies,
    promptForSeedPassport,
  } from "../../lib/seedPassport";
  import {
    formatSpeciesBotanical,
    plantName,
    type BatchPrefill,
    type PickedPlant,
  } from "../../lib/work";
  import {
    isHighRiskXylellaHost,
    tryDetermineXylellaHost,
  } from "../../lib/xylella";
  import FormFooter from "../FormFooter.svelte";
  import HelpTip from "../HelpTip.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ArticleSection from "../work/ArticleSection.svelte";
  import ShowMore from "../ShowMore.svelte";
  import Loading from "../work/Loading.svelte";
  import PlantCard from "../work/PlantCard.svelte";
  import PlantHero from "../work/PlantHero.svelte";
  import PlantSearch from "../work/PlantSearch.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";

  let {
    startNew = false,
    onBack,
    canManage = true,
    plantId = null,
    onAsk,
    onOpenTray,
    onStartBatch,
  }: {
    startNew?: boolean;
    onBack: () => void;
    /** A plant to open straight away, such as one chosen in Search. */
    plantId?: string | null;
    canManage?: boolean;
    /** Asks Ask Hortiplanner about a plant, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** Opens a tray growing this plant from its card. */
    onOpenTray?: (labelCode: string) => void;
    /** Starts a batch of this plant from its card. */
    onStartBatch?: (prefill?: BatchPrefill) => void;
  } = $props();

  type Plant = Schemas["PlantResponse"];
  type SpeciesPick = Extract<PickedPlant, { kind: "species" }>;

  const empty = {
    commonName: "",
    variety: "",
    botanicalName: "",
    category: "",
    position: "",
    watering: "",
    hardiness: "",
    xylellaHost: null as boolean | null,
    protectedVariety: false,
    vatBand: "Standard" as Schemas["VatBand"],
  };

  let plants = $state<Plant[]>([]);
  // They arrive with the most recently used first, which suits the search, but this list is looked through by name.
  const plantsByName = $derived(
    [...plants].sort((a, b) =>
      plantName(a.commonName, a.variety).localeCompare(
        plantName(b.commonName, b.variety),
        i18n.bcp47,
        { numeric: true, sensitivity: "base" },
      ),
    ),
  );
  let shown = $state(25);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let potSizesFailed = $state(false);
  let vatMetaFailed = $state(false);
  let form = $state({ ...empty });
  let prices = $state<Record<string, string>>({});
  let editing = $state<string | null>(null);
  let species = $state<SpeciesPick | null>(null);
  let details = $state<Schemas["SpeciesDetailsResponse"] | null>(null);
  let suggestedXylella = $state(false);
  let gathering = $state(false);
  let showForm = $state(untrack(() => startNew));
  // svelte-ignore state_referenced_locally
  let cardId = $state<string | null>(plantId);
  let problem = $state("");
  // For the VAT choice, which only the owner sees.
  let vatRates = $state<{ standard: number; reduced: number } | null>(null);
  // Null until it's known, so a registered nursery is never told it isn't.
  let vatRegistered = $state<boolean | null>(null);

  const setProblem = (message: string) => (problem = message);

  // The plants opened one from another through their family trees, to go back through.
  let trail = $state<string[]>([]);
  let returnToCardId = $state<string | null>(null);
  let returnTrail = $state<string[]>([]);
  const selected = $derived(plants.find((plant) => plant.id === cardId));

  const labelForPlant = (id: string) => {
    const match = plants.find((plant) => plant.id === id);
    return match
      ? plantName(match.commonName, match.variety)
      : i18n.m.production.plants.plantFallback;
  };

  const cardBackLabel = $derived(
    trail.length > 0
      ? i18n.t(i18n.m.production.plants.backToPlant, {
          name: labelForPlant(trail.at(-1)!),
        })
      : i18n.m.production.plants.backToPlants,
  );

  crumbs((): Crumb[] => {
    if (cardId) {
      const ancestors: Crumb[] = trail.map((ancestorId, index) => ({
        label: labelForPlant(ancestorId),
        go: () => {
          problem = "";
          cardId = ancestorId;
          trail = trail.slice(0, index);
          window.scrollTo(0, 0);
        },
      }));
      return [...ancestors, { label: labelForPlant(cardId) }];
    }

    if (showForm) {
      if (editing && returnToCardId) {
        const ancestors: Crumb[] = returnTrail.map((ancestorId, index) => ({
          label: labelForPlant(ancestorId),
          go: () => {
            const nextTrail = returnTrail.slice(0, index);
            reset();
            cardId = ancestorId;
            trail = nextTrail;
            window.scrollTo(0, 0);
          },
        }));
        return [
          ...ancestors,
          {
            label: labelForPlant(returnToCardId),
            go: closeForm,
          },
          { label: i18n.m.production.plants.changePlantCrumb },
        ];
      }
      return [
        {
          label: editing
            ? i18n.m.production.plants.changePlantCrumb
            : i18n.m.production.plants.addPlant,
        },
      ];
    }

    return [];
  });
  const suggested = $derived(
    !!details?.suggestedPosition ||
      !!details?.suggestedWatering ||
      !!details?.suggestedHardiness,
  );

  const isSuggestion = (value: string, suggestion?: string | null) =>
    !!suggestion && value === suggestion;

  const formPassportNote = $derived.by(() => {
    if (!isOn("Passports")) {
      return null;
    }

    const hasName =
      form.botanicalName.trim().length > 0 || form.commonName.trim().length > 0;
    if (!hasName) {
      return null;
    }

    const p = i18n.m.production.plants;
    const requirement = evaluateSeedPassport(
      form.botanicalName,
      form.commonName,
    );
    if (requirement === "Required") {
      return {
        tone: "passport" as const,
        text: p.passportNoteRequired,
      };
    }

    if (isReviewSeedSpecies(form.botanicalName)) {
      return {
        tone: "check" as const,
        text: p.passportNoteReviewSpecies,
      };
    }

    if (
      promptForSeedPassport(form.botanicalName, form.commonName) ||
      requirement === "NeedsReview"
    ) {
      return {
        tone: "check" as const,
        text: p.passportNoteCheckFullName,
      };
    }

    return {
      tone: "exempt" as const,
      text: p.passportNoteExempt,
    };
  });

  const loader = createLoader(() => i18n.m.production.plants.loadFailed);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [plantsRes, potRes] = await Promise.all([
          api.GET("/api/plants"),
          api.GET("/api/pot-sizes"),
        ]);
        plants = expectLoaded(plantsRes, i18n.m.production.plants.loadFailed);
        potSizesFailed = !potRes.response.ok;
        potSizes = potRes.response.ok ? (potRes.data ?? []) : [];

        if (canManage) {
          const [ratesRes, nurseryRes] = await Promise.all([
            api.GET("/api/settings/vat-rates"),
            api.GET("/api/settings/nursery"),
          ]);
          vatMetaFailed = !ratesRes.response.ok || !nurseryRes.response.ok;
          const rates = ratesRes.response.ok ? ratesRes.data : null;
          vatRates = rates
            ? {
                standard: Number(rates.standard),
                reduced: Number(rates.reduced),
              }
            : null;
          vatRegistered = nurseryRes.response.ok
            ? (nurseryRes.data?.vatRegistered ?? null)
            : null;
        }
      },
      { reset },
    );
  }

  // The rate is named with its percentage when the rates could be fetched.
  const vatOptions = $derived<{ band: Schemas["VatBand"]; label: string }[]>([
    {
      band: "Standard",
      label: vatRates
        ? i18n.t(i18n.m.production.plants.vatStandardRate, {
            rate: vatRates.standard,
          })
        : i18n.m.production.plants.vatStandardPlain,
    },
    {
      band: "Reduced",
      label: vatRates
        ? i18n.t(i18n.m.production.plants.vatReducedRate, {
            rate: vatRates.reduced,
          })
        : i18n.m.production.plants.vatReducedPlain,
    },
    { band: "Zero", label: i18n.m.production.plants.vatZero },
  ]);

  onMount(() => void attempt(load, setProblem));

  function reset() {
    form = { ...empty };
    prices = {};
    editing = null;
    species = null;
    details = null;
    suggestedXylella = false;
    gathering = false;
    showForm = false;
    trail = [];
    returnToCardId = null;
    returnTrail = [];
    problem = "";
  }

  function closeForm() {
    const targetCard = returnToCardId;
    const targetTrail = [...returnTrail];
    reset();
    if (targetCard) {
      cardId = targetCard;
      trail = targetTrail;
      window.scrollTo(0, 0);
    }
  }

  const pick = (choice: PickedPlant) => {
    problem = "";
    returnToCardId = null;
    returnTrail = [];

    if (choice.kind === "plant") {
      trail = [];
      cardId = choice.id;
      return;
    }

    form = { ...empty };
    prices = {};
    editing = null;
    details = null;
    suggestedXylella = false;

    if (choice.kind === "new") {
      species = null;
      form.commonName = choice.commonName;
      form.variety = choice.variety ?? "";
      form.botanicalName = choice.botanicalName ?? "";
      showForm = true;
      return;
    }

    species = choice;
    form.commonName = choice.commonName ?? choice.scientificName;
    form.botanicalName = formatSpeciesBotanical(
      choice.scientificName,
      choice.rank,
    );
    showForm = true;

    gathering = true;

    return attempt(async () => {
      try {
        const { data } = await api.GET("/api/species/{id}/details", {
          params: { path: { id: choice.id } },
        });

        // They may have cancelled and moved on while this was being fetched.
        if (species?.id === choice.id) {
          details = data ?? null;
          form.position = form.position || (data?.suggestedPosition ?? "");
          form.watering = form.watering || (data?.suggestedWatering ?? "");
          form.hardiness = form.hardiness || (data?.suggestedHardiness ?? "");
          if (form.xylellaHost === null) {
            const determined = form.botanicalName.trim()
              ? tryDetermineXylellaHost(form.botanicalName)
              : data?.highRiskXylellaHost
                ? true
                : null;
            if (determined !== null) {
              form.xylellaHost = determined;
              suggestedXylella = true;
            }
          }
        }
      } finally {
        if (species?.id === choice.id) {
          gathering = false;
        }
      }
    }, setProblem);
  };

  function edit(plant: Plant) {
    editing = plant.id;
    returnToCardId = cardId ?? plant.id;
    returnTrail = [...trail];
    species = null;
    details = null;
    suggestedXylella = false;
    problem = "";
    form = {
      commonName: plant.commonName,
      variety: plant.variety ?? "",
      botanicalName: plant.botanicalName ?? "",
      category: plantCategoryWord(plant.category ?? ""),
      position: plant.position ?? "",
      watering: plant.watering ?? "",
      hardiness: plant.hardiness ?? "",
      xylellaHost: plant.xylellaHost,
      protectedVariety: plant.protectedVariety,
      vatBand: plant.vatBand,
    };
    prices = Object.fromEntries(
      plant.prices.map((price) => [price.potSizeId, String(price.price)]),
    );
    cardId = null;
    trail = [];
    showForm = true;
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    const shared = {
      variety: optional(form.variety),
      category: optional(plantCategoryToStore(form.category)),
      position: optional(form.position),
      watering: optional(form.watering),
      hardiness: optional(form.hardiness),
      xylellaHost: form.xylellaHost,
      protectedVariety: form.protectedVariety,
      // Only the owner chooses it. Left out otherwise, so the plant stays as it is.
      vatBand: canManage ? form.vatBand : undefined,
      prices: Object.entries(prices)
        .filter(([, price]) => price.trim() !== "")
        .map(([potSizeId, price]) => ({ potSizeId, price: Number(price) })),
    };
    const body = {
      ...shared,
      commonName: form.commonName,
      botanicalName: optional(form.botanicalName),
    };

    return attempt(async () => {
      const { response } = species
        ? await api.POST("/api/plants/from-species", {
            body: {
              ...shared,
              botanicalName: optional(form.botanicalName),
              speciesId: species.id,
            },
          })
        : editing
          ? await api.PUT("/api/plants/{id}", {
              params: { path: { id: editing } },
              body,
            })
          : await api.POST("/api/plants", { body });

      if (response.ok) {
        const targetCard = returnToCardId;
        const targetTrail = [...returnTrail];
        reset();
        await load();
        if (targetCard && plants.some((plant) => plant.id === targetCard)) {
          cardId = targetCard;
          trail = targetTrail;
          window.scrollTo(0, 0);
        }
      } else {
        problem =
          response.status === 409
            ? i18n.m.production.plants.alreadyOnList
            : i18n.m.production.plants.checkNameAndPrices;
      }
    }, setProblem);
  };

  const archive = (plant: Plant) =>
    attempt(async () => {
      const outcome = await stopUsing(
        "plants",
        plant.id,
        plantName(plant.commonName, plant.variety),
      );
      if (outcome.status === "cancelled") {
        return;
      }
      if (outcome.status === "refused") {
        problem = outcome.reason;
        return;
      }
      problem = "";
      cardId = null;
      trail = [];
      await load();
    }, setProblem);
  describePage(() => ({ page: i18n.m.nav.pages.plants, showing: null }));
</script>

{#if cardId}
  {#key cardId}
    <PlantCard
      plantId={cardId}
      {canManage}
      {onAsk}
      {onOpenTray}
      {onStartBatch}
      backLabel={cardBackLabel}
      onOpenPlant={(id) => {
        // Back returns to the plant this one was opened from, not straight to the list.
        problem = "";
        if (cardId) trail = [...trail, cardId];
        cardId = id;
        window.scrollTo(0, 0);
      }}
      onBack={() => {
        problem = "";
        if (trail.length > 0) {
          cardId = trail.at(-1)!;
          trail = trail.slice(0, -1);
          window.scrollTo(0, 0);
          return;
        }

        cardId = null;
        void attempt(load, setProblem);
      }}
    >
      {#snippet actions()}
        {#if canManage && selected}
          <div class="stack">
            <section class="stack tight" aria-labelledby="plant-print">
              <h2 class="form-heading" id="plant-print">
                {i18n.m.production.plants.printHeading}
              </h2>
              <div class="print-list">
                <PrintButton
                  href="/api/labels/bench-cards/{selected.id}"
                  label={i18n.m.production.plants.benchCardLabel}
                />
                {#each selected.prices as price (price.potSizeId)}
                  <PrintButton
                    href="/api/labels/plants/{selected.id}?potSizeId={price.potSizeId}"
                    label={i18n.t(i18n.m.production.plants.potPlantLabel, {
                      size:
                        potSizes.find((size) => size.id === price.potSizeId)
                          ?.name ?? "",
                    })}
                  />
                {:else}
                  <PrintButton
                    href="/api/labels/plants/{selected.id}"
                    label={i18n.m.production.plants.plantLabel}
                  />
                {/each}
              </div>
            </section>
            <div class="row">
              <button class="secondary" onclick={() => edit(selected)}>
                <Pencil size={18} aria-hidden="true" />
                {i18n.m.production.plants.changeDetailsHeading}
              </button>
              <button
                class="secondary destructive"
                onclick={() => archive(selected)}
              >
                {i18n.m.production.plants.noLongerGrown}
              </button>
            </div>
            {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
          </div>
        {/if}
      {/snippet}
    </PlantCard>
  {/key}
{:else if showForm}
  <main class:page-form={!species}>
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={closeForm}>
        <ArrowLeft size={16} aria-hidden="true" />
        {returnToCardId
          ? i18n.t(i18n.m.production.plants.backToPlant, {
              name: labelForPlant(returnToCardId),
            })
          : i18n.m.production.plants.backToPlants}
      </button>
    </div>
    <h1>
      {editing
        ? i18n.m.production.plants.changeDetailsHeading
        : i18n.m.production.plants.addPlant}
    </h1>

    <div class="plant-layout" class:single={!species}>
      {#if species}
        <aside class="plant-side">
          <PlantHero url={species.photoUrl} credit={species.credit} />
          <div class="plant-title">
            <h2>{species.commonName ?? species.scientificName}</h2>
            <p class="plant-botanical">
              <em>
                {formatSpeciesBotanical(species.scientificName, species.rank)}
              </em>
            </p>
          </div>

          {#if details?.family || details?.nativeToUk != null}
            <ul class="tags appear">
              {#if details.family}<li>{details.family}</li>{/if}
              {#if details.nativeToUk === true}<li>
                  {i18n.m.production.plants.nativeToUk}
                </li>{/if}
              {#if details.nativeToUk === false}<li>
                  {i18n.m.production.plants.introducedToUk}
                </li>{/if}
            </ul>
          {/if}

          {#if gathering}
            <span class="skeleton-lines" aria-hidden="true">
              <span class="skeleton"></span>
              <span class="skeleton"></span>
              <span class="skeleton"></span>
              <span class="skeleton short"></span>
            </span>
          {/if}
          {#if details?.description}
            <ArticleSection
              title={i18n.m.production.plants.aboutThisPlant}
              article={details.description}
            />
          {/if}
          {#if details?.growing}
            <ArticleSection
              title={i18n.m.production.plants.growingIt}
              article={details.growing}
            />
          {/if}
        </aside>
      {/if}

      <form class="plant-main" onsubmit={save}>
        <fieldset class="form-card">
          <legend>{i18n.m.production.plants.legendThePlant}</legend>
          <div class="field-grid">
            {#if !species}
              <label>
                {i18n.m.production.plants.commonNameLabel}
                <input bind:value={form.commonName} required />
              </label>
            {/if}
            <label>
              {i18n.m.production.plants.varietyLabel}
              <input bind:value={form.variety} />
            </label>
            <label>
              {i18n.m.production.plants.botanicalNameLabel}
              <input bind:value={form.botanicalName} />
            </label>
            <label>
              {i18n.m.production.plants.categoryLabel}
              <input bind:value={form.category} />
            </label>
          </div>
        </fieldset>

        <fieldset class="form-card">
          <legend>{i18n.m.production.plants.legendGrowing}</legend>
          {#if species}
            <div class="form-hint">
              {#if gathering}
                <Loading text={i18n.m.production.plants.lookingUpGrowing} />
              {:else if details?.unavailable}
                <p class="muted">
                  {i18n.m.production.plants.onlineDetailsUnavailable}
                </p>
              {:else if suggested}
                <p class="muted">
                  {i18n.m.production.plants.wikipediaSuggestionsHint}
                </p>
              {:else}
                <p class="muted">
                  {i18n.m.production.plants.nothingToSuggestHint}
                </p>
              {/if}
            </div>
          {/if}
          <div class="field-grid">
            <label>
              {i18n.m.production.plants.positionLabel}
              <input
                bind:value={form.position}
                class:suggested={isSuggestion(
                  form.position,
                  details?.suggestedPosition,
                )}
              />
            </label>
            <label>
              {i18n.m.production.plants.wateringLabel}
              <input
                bind:value={form.watering}
                class:suggested={isSuggestion(
                  form.watering,
                  details?.suggestedWatering,
                )}
              />
            </label>
            <label>
              {i18n.m.production.plants.hardinessLabel}
              <input
                bind:value={form.hardiness}
                class:suggested={isSuggestion(
                  form.hardiness,
                  details?.suggestedHardiness,
                )}
              />
            </label>
          </div>
        </fieldset>

        <fieldset class="form-card">
          <legend>{i18n.m.production.plants.legendRules}</legend>
          <div class="tick-row">
            {#if isOn("Passports")}
              <div class="field-with-help">
                <div class="label-with-help">
                  <label for="plant-xylella-host">
                    {i18n.m.production.plants.xylellaHostLabel}
                  </label>
                  <HelpTip
                    topic={i18n.m.production.plants.xylellaHelpTopic}
                    text={helpCopy.terms.xylellaHost}
                  />
                </div>
                <select
                  id="plant-xylella-host"
                  bind:value={form.xylellaHost}
                  class:suggested={suggestedXylella &&
                    form.xylellaHost !== null}
                  onchange={() => (suggestedXylella = false)}
                >
                  <option value={null}>
                    {i18n.m.production.plants.notMarkedYet}
                  </option>
                  <option value={true}>{i18n.m.common.yes}</option>
                  <option value={false}>{i18n.m.common.no}</option>
                </select>
                {#if isHighRiskXylellaHost(form.botanicalName, form.commonName)}
                  <p class="muted field-note">
                    {i18n.m.production.plants.highRiskXylellaNote}
                  </p>
                {/if}
              </div>
            {/if}
            <div class="tick-with-help">
              <label class="tick">
                <input type="checkbox" bind:checked={form.protectedVariety} />
                {i18n.m.production.plants.protectedVarietyLabel}
              </label>
              <HelpTip
                topic={i18n.m.production.plants.protectedVarietyHelpTopic}
                text={helpCopy.terms.protectedVariety}
              />
            </div>
          </div>
          {#if formPassportNote}
            <p class={`passport-rule-note ${formPassportNote.tone}`}>
              {formPassportNote.text}
            </p>
          {/if}
        </fieldset>

        {#if canManage}
          <fieldset
            class="form-card"
            aria-describedby={vatRegistered === false
              ? "vat-band-hint vat-band-unregistered"
              : "vat-band-hint"}
          >
            <legend>{i18n.m.production.plants.legendVatWhenSold}</legend>
            <div class="stack tight">
              {#each vatOptions as option (option.band)}
                <label class="tick">
                  <input
                    type="radio"
                    name="vat-band"
                    value={option.band}
                    bind:group={form.vatBand}
                  />
                  {option.label}
                </label>
              {/each}
            </div>
            <p class="muted" id="vat-band-hint">
              {i18n.m.production.plants.vatHint}
            </p>
            {#if form.vatBand === "Zero" && (plantCategoryToStore(form.category)
                .trim()
                .toLowerCase() === "herb" || isConditionalCulinaryHerb(form.commonName, form.botanicalName))}
              <p class="card caution" role="status">
                {getConditionalHerbVatNote()}
              </p>
            {/if}
            {#if vatRegistered === false}
              <p class="muted" id="vat-band-unregistered">
                {i18n.m.production.plants.vatUnregisteredNote}
              </p>
            {/if}
          </fieldset>
        {/if}

        {#if canManage && potSizes.length > 0}
          <fieldset class="form-card">
            <legend>{i18n.m.production.plants.legendPrices}</legend>
            <div class="field-grid">
              {#each potSizes as size (size.id)}
                <label>
                  {i18n.t(i18n.m.production.plants.priceForPotLabel, {
                    size: size.name,
                  })}
                  <input bind:value={prices[size.id]} inputmode="decimal" />
                </label>
              {/each}
            </div>
          </fieldset>
        {/if}

        <FormFooter
          primaryLabel={editing
            ? i18n.m.production.plants.saveChanges
            : i18n.m.production.plants.addThisPlant}
          primaryType="submit"
          cancelLabel={i18n.m.common.cancel}
          onCancel={closeForm}
          {problem}
        />
      </form>
    </div>
  </main>
{:else}
  <main class="page-wide">
    <PageHeader
      title={i18n.m.production.plants.title}
      actionLabel={canManage && !loader.failed
        ? i18n.m.production.plants.addPlant
        : ""}
      actionDisabled={!loader.loaded}
      onAction={() => {
        reset();
        showForm = true;
      }}
    />
    <HubNav page="plants" />
    {#if loader.loading}
      <Loading text={i18n.m.production.plants.loading} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void load(true)} />
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void load()} />
      {/if}
      {#if potSizesFailed || vatMetaFailed}
        <LoadError
          message={potSizesFailed && vatMetaFailed
            ? i18n.m.production.plants.potSizesAndVatFailed
            : potSizesFailed
              ? i18n.m.production.plants.potSizesFailed
              : i18n.m.production.plants.vatMetaFailed}
          onRetry={() => void load()}
        />
      {/if}
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

      <div class="stack plant-list-search">
        <PlantSearch
          recent={plants}
          onPick={pick}
          showRecent={false}
          label={i18n.m.production.plants.findOrAddLabel}
        />
      </div>

      {#if plants.length > 0}
        <h2>{i18n.m.production.plants.allPlantsHeading}</h2>
      {:else}
        <p class="note-empty muted">
          {i18n.m.production.plants.emptyNone}
        </p>
      {/if}
      <div class="card-grid">
        {#each plantsByName.slice(0, shown) as plant (plant.id)}
          {@const passportsEnabled = isOn("Passports")}
          {@const passportRequirement = passportsEnabled
            ? evaluateSeedPassport(plant.botanicalName, plant.commonName)
            : "NotRequired"}
          {@const checkSeed =
            passportsEnabled &&
            passportRequirement !== "Required" &&
            promptForSeedPassport(plant.botanicalName, plant.commonName)}
          <button
            class="plant-card"
            onclick={() => {
              problem = "";
              cardId = plant.id;
            }}
          >
            <PlantThumb url={plant.hasPhoto ? plantThumbUrl(plant.id) : null} />
            <span class="plant-names">
              <strong>{plantName(plant.commonName, plant.variety)}</strong>
              {#if plant.botanicalName}<em>{plant.botanicalName}</em>{/if}
              {#if passportsEnabled && (plant.xylellaHost === true || passportRequirement === "Required" || checkSeed)}
                <span class="plant-rule-pills">
                  {#if plant.xylellaHost === true}
                    <span class="rule-pill xylella">
                      {i18n.m.production.plants.pillXylellaHost}
                    </span>
                  {/if}
                  {#if passportRequirement === "Required"}
                    <span class="rule-pill regulated">
                      {i18n.m.production.plants.pillRegulatedSeed}
                    </span>
                  {:else if checkSeed}
                    <span class="rule-pill check">
                      {i18n.m.production.plants.pillCheckSeedPassport}
                    </span>
                  {/if}
                </span>
              {/if}
            </span>
          </button>
        {/each}
      </div>
      <ShowMore
        {shown}
        total={plantsByName.length}
        noun={i18n.m.production.seedStock.lookups.plants}
        onMore={() => (shown += 25)}
        onAll={() => (shown = plantsByName.length)}
      />

      {#if canManage}<ArchivedEntries list="plants" onRestored={load} />{/if}
    {/if}

    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  </main>
{/if}

<style>
  .field-with-help {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .field-note {
    margin: 0.15rem 0 0;
    font-size: 0.85rem;
  }

  .label-with-help,
  .tick-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .tick-with-help {
    align-self: center;
  }

  .plant-rule-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-top: 0.25rem;
  }

  .rule-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    padding: 0.1rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 0.74rem;
    font-weight: 600;
    line-height: 1.35;
    white-space: nowrap;
  }

  .rule-pill::before {
    content: "";
    width: 0.38rem;
    height: 0.38rem;
    border-radius: 999px;
    flex: none;
  }

  .rule-pill.xylella {
    border-color: color-mix(in srgb, var(--warning) 40%, var(--line));
    background: color-mix(in srgb, var(--warning) 10%, var(--surface));
  }

  .rule-pill.xylella::before {
    background: var(--warning);
  }

  .rule-pill.regulated {
    border-color: color-mix(in srgb, var(--accent) 36%, var(--line));
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .rule-pill.regulated::before {
    background: var(--accent);
  }

  .rule-pill.check {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
  }

  .rule-pill.check::before {
    background: var(--warning);
  }

  .passport-rule-note {
    margin: 0.75rem 0 0;
    padding: 0.55rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    font-size: 0.9rem;
    color: var(--text);
  }

  .passport-rule-note.passport {
    border-color: color-mix(in srgb, var(--accent) 36%, var(--line));
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .passport-rule-note.check {
    border-color: var(--callout-warm-border);
    background: var(--callout-warm);
  }

  .passport-rule-note.exempt {
    color: var(--muted);
  }
</style>
