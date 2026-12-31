<script lang="ts">
  import { isOn } from "../../lib/features.svelte";
  import Check from "@lucide/svelte/icons/check";
  import Search from "@lucide/svelte/icons/search";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import {
    getConditionalHerbVatNote,
    isConditionalCulinaryHerb,
    plantCategories,
    plantCategoryToStore,
    plantCategoryWord,
    speciesLookupQuery,
    stripVarietyQuotes,
    type SeedLinePlantDraft,
  } from "../../lib/plantCreation";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { formatSpeciesBotanical, plantName } from "../../lib/work";
  import { tryDetermineXylellaHost } from "../../lib/xylella";
  import Loading from "../work/Loading.svelte";
  import PlantThumb from "../work/PlantThumb.svelte";

  let {
    open = false,
    initial,
    vatRates = null,
    onCreated,
    onClose,
  }: {
    open: boolean;
    initial: SeedLinePlantDraft;
    vatRates?: { standard: number; reduced: number } | null;
    onCreated: (plant: Schemas["PlantResponse"]) => void;
    onClose: () => void;
  } = $props();

  const categoryListId = `quick-plant-categories-${crypto.randomUUID()}`;

  let dialogEl = $state<HTMLDialogElement>();
  let commonName = $state("");
  let variety = $state("");
  let botanicalName = $state("");
  let category = $state("");
  let vatBand = $state<Schemas["VatBand"]>("Standard");
  let position = $state("");
  let watering = $state("");
  let hardiness = $state("");

  let lookupText = $state("");
  let lookingUp = $state(false);
  let lookupUnavailable = $state(false);
  let lookupSearched = $state(false);
  let speciesMatches = $state<Schemas["SpeciesResult"][]>([]);
  let selectedSpecies = $state<Schemas["SpeciesResult"] | null>(null);
  let loadingDetails = $state(false);
  let detailsNote = $state("");

  let saving = $state(false);
  let problem = $state("");

  const xylellaPreview = $derived(
    botanicalName.trim() ? tryDetermineXylellaHost(botanicalName.trim()) : null,
  );

  const vatOptions = $derived<{ band: Schemas["VatBand"]; label: string }[]>([
    {
      band: "Standard",
      label: vatRates
        ? i18n.t(i18n.m.production.plants.quickCreate.vatStandardRate, {
            rate: vatRates.standard,
          })
        : i18n.m.production.plants.quickCreate.vatStandardPlain,
    },
    {
      band: "Zero",
      label: i18n.m.production.plants.quickCreate.vatZero,
    },
    {
      band: "Reduced",
      label: vatRates
        ? i18n.t(i18n.m.production.plants.quickCreate.vatReducedRate, {
            rate: vatRates.reduced,
          })
        : i18n.m.production.plants.quickCreate.vatReducedPlain,
    },
  ]);

  $effect(() => {
    if (!dialogEl) return;
    if (open) {
      commonName = initial.commonName;
      variety = initial.variety;
      botanicalName = initial.botanicalName;
      category = plantCategoryWord(initial.category);
      vatBand = initial.vatBand;
      position = "";
      watering = "";
      hardiness = "";
      lookupText = speciesLookupQuery(
        initial.commonName,
        initial.botanicalName,
      );
      lookingUp = false;
      lookupUnavailable = false;
      lookupSearched = false;
      speciesMatches = [];
      selectedSpecies = null;
      loadingDetails = false;
      detailsNote = "";
      saving = false;
      problem = "";
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    } else if (dialogEl.open) {
      dialogEl.close();
    }
  });

  function closeModal() {
    if (saving) return;
    onClose();
  }

  async function runSpeciesLookup() {
    const query =
      lookupText.trim() || speciesLookupQuery(commonName, botanicalName);
    if (query.length < 3) {
      problem = i18n.m.production.plants.quickCreate.minThreeLettersError;
      return;
    }

    lookupText = query;
    lookingUp = true;
    lookupUnavailable = false;
    lookupSearched = true;
    problem = "";
    try {
      const { data, response } = await api.GET("/api/species/search", {
        params: { query: { q: query } },
      });
      if (response.ok && data && !Array.isArray(data)) {
        speciesMatches = Array.isArray(data.species)
          ? (data.species as Schemas["SpeciesResult"][])
          : [];
        lookupUnavailable = Boolean(data.onlineUnavailable);
      } else {
        speciesMatches = [];
        lookupUnavailable = true;
      }
    } catch {
      speciesMatches = [];
      lookupUnavailable = true;
    } finally {
      lookingUp = false;
    }
  }

  async function chooseSpecies(item: Schemas["SpeciesResult"]) {
    selectedSpecies = item;
    if (!commonName.trim()) {
      commonName = item.commonName ?? item.scientificName;
    }
    botanicalName = formatSpeciesBotanical(item.scientificName, item.rank);
    loadingDetails = true;
    detailsNote = "";
    problem = "";

    try {
      const { data, response } = await api.GET("/api/species/{id}/details", {
        params: { path: { id: item.id } },
      });
      if (selectedSpecies?.id !== item.id) return;
      if (response.ok && data) {
        if (!position.trim() && data.suggestedPosition) {
          position = data.suggestedPosition;
        }
        if (!watering.trim() && data.suggestedWatering) {
          watering = data.suggestedWatering;
        }
        if (!hardiness.trim() && data.suggestedHardiness) {
          hardiness = data.suggestedHardiness;
        }
        if (
          data.suggestedPosition ||
          data.suggestedWatering ||
          data.suggestedHardiness
        ) {
          detailsNote = i18n.m.production.plants.quickCreate.detailsWikipedia;
        } else if (data.unavailable) {
          detailsNote = i18n.m.production.plants.quickCreate.detailsUnavailable;
        } else {
          detailsNote =
            i18n.m.production.plants.quickCreate.detailsSpeciesFilled;
        }
      }
    } catch {
      if (selectedSpecies?.id === item.id) {
        detailsNote = i18n.m.production.plants.quickCreate.detailsUnavailable;
      }
    } finally {
      if (selectedSpecies?.id === item.id) {
        loadingDetails = false;
      }
    }
  }

  function clearSpecies() {
    selectedSpecies = null;
    detailsNote = "";
  }

  async function refreshCreatedPlant(
    id: string,
    fallback: Schemas["PlantResponse"],
  ): Promise<Schemas["PlantResponse"]> {
    try {
      const { data, response } = await api.GET("/api/plants");
      if (response.ok && Array.isArray(data)) {
        const found = data.find((item) => item.id === id);
        if (found) return found;
      }
    } catch {
      // Fall back to the fields we already know.
    }
    return fallback;
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const cleanedCommon = commonName.trim();
    if (!cleanedCommon) {
      problem = i18n.m.production.plants.quickCreate.commonNameRequired;
      return;
    }

    const cleanedVariety = optional(stripVarietyQuotes(variety));
    const cleanedBotanical = optional(botanicalName);
    const cleanedCategory = optional(plantCategoryToStore(category));
    const cleanedPosition = optional(position);
    const cleanedWatering = optional(watering);
    const cleanedHardiness = optional(hardiness);

    saving = true;
    problem = "";
    try {
      await attempt(
        async () => {
          const result = selectedSpecies
            ? await api.POST("/api/plants/from-species", {
                body: {
                  speciesId: selectedSpecies.id,
                  commonName: cleanedCommon,
                  variety: cleanedVariety,
                  botanicalName: cleanedBotanical,
                  category: cleanedCategory,
                  position: cleanedPosition,
                  watering: cleanedWatering,
                  hardiness: cleanedHardiness,
                  xylellaHost: null,
                  protectedVariety: false,
                  prices: [],
                  vatBand,
                },
              })
            : await api.POST("/api/plants", {
                body: {
                  commonName: cleanedCommon,
                  variety: cleanedVariety,
                  botanicalName: cleanedBotanical,
                  category: cleanedCategory,
                  position: cleanedPosition,
                  watering: cleanedWatering,
                  hardiness: cleanedHardiness,
                  xylellaHost: null,
                  protectedVariety: false,
                  prices: [],
                  vatBand,
                },
              });

          if (!result.response.ok || !result.data?.id) {
            problem =
              result.response.status === 409
                ? i18n.m.production.plants.quickCreate.duplicatePlantError
                : i18n.m.production.plants.quickCreate.createFailed;
            return;
          }

          const fallback: Schemas["PlantResponse"] = {
            id: result.data.id,
            commonName: cleanedCommon,
            variety: cleanedVariety,
            botanicalName: cleanedBotanical,
            category: cleanedCategory,
            position: cleanedPosition,
            watering: cleanedWatering,
            hardiness: cleanedHardiness,
            xylellaHost: xylellaPreview,
            protectedVariety: false,
            vatBand,
            archived: false,
            prices: [],
            hasPhoto: Boolean(selectedSpecies?.hasPhoto),
          };
          const created = await refreshCreatedPlant(result.data.id, fallback);
          onCreated(created);
        },
        (msg) => (problem = msg),
      );
    } finally {
      saving = false;
    }
  }
</script>

<dialog
  class="quick-plant-dialog"
  bind:this={dialogEl}
  oncancel={(event) => {
    if (saving) event.preventDefault();
  }}
  onclose={() => {
    if (open) onClose();
  }}
  onclick={(event) => {
    if (event.target === dialogEl && !saving) closeModal();
  }}
  aria-labelledby="quick-plant-dialog-title"
>
  {#if open}
    <form
      class="card stack quick-plant-card"
      onsubmit={handleSubmit}
      novalidate
    >
      <div class="quick-plant-head">
        <div>
          <h2 id="quick-plant-dialog-title">
            {i18n.m.production.plants.quickCreate.title}
          </h2>
          <p class="muted">
            {i18n.m.production.plants.quickCreate.subtitle}
          </p>
        </div>
        <button
          type="button"
          class="secondary compact-btn"
          disabled={saving}
          onclick={closeModal}
        >
          <X size={16} aria-hidden="true" />
          {i18n.m.common.close}
        </button>
      </div>

      {#if problem}
        <p class="problem" role="alert">{problem}</p>
      {/if}

      <section
        class="species-lookup-box stack tight"
        aria-label={i18n.m.production.plants.quickCreate.lookupSectionLabel}
      >
        <div class="lookup-row">
          <label class="lookup-input">
            {i18n.m.production.plants.quickCreate.lookupLabel}
            <input
              type="search"
              bind:value={lookupText}
              placeholder={i18n.m.production.plants.quickCreate
                .lookupPlaceholder}
              onkeydown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void runSpeciesLookup();
                }
              }}
            />
          </label>
          <button
            type="button"
            class="secondary lookup-btn"
            disabled={lookingUp || saving}
            onclick={() => void runSpeciesLookup()}
          >
            <Search size={16} aria-hidden="true" />
            {lookingUp
              ? i18n.m.production.plants.quickCreate.lookingUp
              : i18n.m.production.plants.quickCreate.lookUpSpecies}
          </button>
        </div>

        {#if selectedSpecies}
          <div class="selected-species-bar">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              {i18n.m.production.plants.quickCreate.linkedToPrefix}
              <strong>
                {selectedSpecies.commonName ?? selectedSpecies.scientificName}
              </strong>
              (<em>
                {formatSpeciesBotanical(
                  selectedSpecies.scientificName,
                  selectedSpecies.rank,
                )}
              </em>)
            </span>
            <button
              type="button"
              class="link-button compact-btn"
              disabled={saving}
              onclick={clearSpecies}
            >
              {i18n.m.production.plants.quickCreate.clearSpeciesLink}
            </button>
          </div>
        {/if}

        {#if loadingDetails}
          <Loading text={i18n.m.production.plants.quickCreate.loadingDetails} />
        {:else if detailsNote}
          <p class="muted lookup-note">{detailsNote}</p>
        {/if}

        {#if lookupUnavailable}
          <p class="muted lookup-note">
            {i18n.m.production.plants.quickCreate.lookupOfflineNote}
          </p>
        {/if}

        {#if speciesMatches.length > 0}
          <div class="species-grid">
            {#each speciesMatches as item (item.id)}
              <button
                type="button"
                class="plant-card species-choice"
                class:chosen={selectedSpecies?.id === item.id}
                disabled={saving}
                onclick={() => void chooseSpecies(item)}
              >
                <PlantThumb
                  url={item.hasPhoto ? `/api/species/${item.id}/photo` : null}
                />
                <span class="plant-names">
                  <strong>{item.commonName ?? item.scientificName}</strong>
                  {#if item.commonName}
                    <em>{item.scientificName}</em>
                  {/if}
                </span>
              </button>
            {/each}
          </div>
        {:else if lookupSearched && !lookingUp}
          <p class="muted lookup-note">
            {i18n.t(i18n.m.production.plants.quickCreate.noSpeciesMatched, {
              query: lookupText,
            })}
          </p>
        {/if}
      </section>

      <div class="quick-plant-grid">
        <label>
          {i18n.m.production.plants.commonNameLabel}
          <input bind:value={commonName} required maxlength="200" />
        </label>
        <label>
          {i18n.m.production.newWizard.varietyOptionalLabel}
          <input
            bind:value={variety}
            placeholder={i18n.m.production.plants.quickCreate
              .varietyPlaceholder}
            maxlength="200"
          />
        </label>
        <label>
          {i18n.m.production.plants.quickCreate.botanicalOptionalLabel}
          <input
            bind:value={botanicalName}
            placeholder={i18n.m.production.plants.quickCreate
              .botanicalPlaceholder}
            maxlength="200"
          />
        </label>
        <label>
          {i18n.m.production.plants.quickCreate.categoryOptionalLabel}
          <input
            bind:value={category}
            list={categoryListId}
            placeholder={i18n.m.production.plants.quickCreate
              .categoryPlaceholder}
            maxlength="100"
          />
          <datalist id={categoryListId}>
            {#each plantCategories as option (option)}
              <option value={plantCategoryWord(option)}></option>
            {/each}
          </datalist>
        </label>
      </div>

      <label>
        {i18n.m.production.plants.quickCreate.vatWhenSoldLabel}
        <select bind:value={vatBand}>
          {#each vatOptions as option (option.band)}
            <option value={option.band}>{option.label}</option>
          {/each}
        </select>
      </label>
      {#if vatBand === "Zero" && (plantCategoryToStore(category)
          .trim()
          .toLowerCase() === "herb" || isConditionalCulinaryHerb(commonName, botanicalName))}
        <p class="card caution" role="status">{getConditionalHerbVatNote()}</p>
      {/if}

      <div class="quick-plant-grid three-col">
        <label>
          {i18n.m.production.plants.quickCreate.positionOptional}
          <input bind:value={position} maxlength="200" />
        </label>
        <label>
          {i18n.m.production.plants.quickCreate.wateringOptional}
          <input bind:value={watering} maxlength="200" />
        </label>
        <label>
          {i18n.m.production.plants.quickCreate.hardinessOptional}
          <input bind:value={hardiness} maxlength="200" />
        </label>
      </div>

      {#if isOn("Passports")}
        <p class="muted xylella-note">
          {#if xylellaPreview === true}
            {i18n.m.production.plants.quickCreate.xylellaHighRiskAuto}
          {:else if xylellaPreview === false}
            {i18n.m.production.plants.quickCreate.xylellaNotHighRiskAuto}
          {:else}
            {i18n.m.production.plants.quickCreate.xylellaAutoHint}
          {/if}
        </p>
      {/if}

      <div class="row quick-plant-actions">
        <button type="submit" disabled={saving}>
          <Check size={16} aria-hidden="true" />
          {saving
            ? i18n.m.production.plants.quickCreate.creatingPlant
            : commonName.trim()
              ? i18n.t(i18n.m.production.plants.quickCreate.createNamedPlant, {
                  name: plantName(
                    commonName.trim(),
                    stripVarietyQuotes(variety),
                  ),
                })
              : i18n.m.production.plants.quickCreate.createAndSelectPlant}
        </button>
        <button
          type="button"
          class="secondary"
          disabled={saving}
          onclick={closeModal}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {/if}
</dialog>

<style>
  .quick-plant-dialog {
    padding: 0;
    border: none;
    background: transparent;
    max-width: min(42rem, calc(100vw - 1.5rem));
    width: 100%;
    max-height: calc(100dvh - 1.5rem);
    overflow: visible;
  }

  .quick-plant-dialog::backdrop {
    background: rgb(15 23 18 / 0.55);
  }

  .quick-plant-card {
    max-height: calc(100dvh - 1.5rem);
    overflow-y: auto;
    margin: 0;
  }

  .quick-plant-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .quick-plant-head h2 {
    margin: 0 0 0.2rem;
  }

  .quick-plant-head p {
    margin: 0;
    font-size: 0.9rem;
  }

  .species-lookup-box {
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .lookup-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.5rem;
  }

  .lookup-input {
    flex: 1 1 14rem;
    min-width: 0;
  }

  .lookup-btn {
    width: auto;
    white-space: nowrap;
  }

  .selected-species-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.45rem 0.65rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    font-size: 0.88rem;
  }

  .selected-species-bar span {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .species-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 12.5rem), 1fr));
    gap: 0.5rem;
    max-height: 12rem;
    overflow-y: auto;
    padding: 0.1rem;
  }

  .species-choice.chosen {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 25%, transparent);
  }

  .lookup-note,
  .xylella-note {
    margin: 0;
    font-size: 0.86rem;
  }

  .quick-plant-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.7rem;
  }

  .quick-plant-grid.three-col {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .quick-plant-actions {
    justify-content: flex-start;
  }

  @media (max-width: 640px) {
    /* The whole form already scrolls on a phone. A second list scrolling inside it would catch the finger. */
    .species-grid {
      max-height: none;
      overflow: visible;
    }

    .quick-plant-grid,
    .quick-plant-grid.three-col {
      grid-template-columns: minmax(0, 1fr);
    }

    .lookup-btn,
    .quick-plant-actions button {
      width: 100%;
    }
  }
</style>
