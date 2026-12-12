<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Search from "@lucide/svelte/icons/search";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import {
    plantCategories,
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
        ? `Standard rate (${vatRates.standard}%)`
        : "Standard rate",
    },
    {
      band: "Zero",
      label: "No VAT (zero rate, edible veg, fruit and culinary herbs)",
    },
    {
      band: "Reduced",
      label: vatRates ? `Reduced rate (${vatRates.reduced}%)` : "Reduced rate",
    },
  ]);

  $effect(() => {
    if (!dialogEl) return;
    if (open) {
      commonName = initial.commonName;
      variety = initial.variety;
      botanicalName = initial.botanicalName;
      category = initial.category;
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
      problem = "Please type at least three letters to look up a species.";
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
          detailsNote =
            "Growing details were suggested from Wikipedia. Please check them before saving.";
        } else if (data.unavailable) {
          detailsNote =
            "Online growing details could not be reached just now. You can still create this plant.";
        } else {
          detailsNote =
            "Botanical name filled from the species list. Add any care notes you want to keep.";
        }
      }
    } catch {
      if (selectedSpecies?.id === item.id) {
        detailsNote =
          "Online growing details could not be reached just now. You can still create this plant.";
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
      problem = "Please enter a common name for this plant.";
      return;
    }

    const cleanedVariety = optional(stripVarietyQuotes(variety));
    const cleanedBotanical = optional(botanicalName);
    const cleanedCategory = optional(category);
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
                ? "A plant with that common name and variety is already on your list. Close this window and choose it from the plant menu instead."
                : "That plant could not be created. Please check the fields and try again.";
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
          <h2 id="quick-plant-dialog-title">Create new plant</h2>
          <p class="muted">
            Add this plant to your nursery catalogue without leaving your
            purchase draft.
          </p>
        </div>
        <button
          type="button"
          class="secondary compact-btn"
          disabled={saving}
          onclick={closeModal}
        >
          <X size={16} aria-hidden="true" />
          Close
        </button>
      </div>

      {#if problem}
        <p class="problem" role="alert">{problem}</p>
      {/if}

      <section
        class="species-lookup-box stack tight"
        aria-label="Species lookup"
      >
        <div class="lookup-row">
          <label class="lookup-input">
            Look up botanical name and care notes
            <input
              type="search"
              bind:value={lookupText}
              placeholder="Search common or botanical name…"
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
            {lookingUp ? "Looking up…" : "Look up species"}
          </button>
        </div>

        {#if selectedSpecies}
          <div class="selected-species-bar">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              Linked to
              <strong
                >{selectedSpecies.commonName ??
                  selectedSpecies.scientificName}</strong
              >
              (<em
                >{formatSpeciesBotanical(
                  selectedSpecies.scientificName,
                  selectedSpecies.rank,
                )}</em
              >)
            </span>
            <button
              type="button"
              class="link-button compact-btn"
              disabled={saving}
              onclick={clearSpecies}
            >
              Clear species link
            </button>
          </div>
        {/if}

        {#if loadingDetails}
          <Loading text="Looking up growing details…" />
        {:else if detailsNote}
          <p class="muted lookup-note">{detailsNote}</p>
        {/if}

        {#if lookupUnavailable}
          <p class="muted lookup-note">
            The online plant lists could not be reached just now, so only saved
            species are shown.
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
            No species matched "{lookupText}". You can still save this plant by
            hand below.
          </p>
        {/if}
      </section>

      <div class="quick-plant-grid">
        <label>
          Common name
          <input bind:value={commonName} required maxlength="200" />
        </label>
        <label>
          Variety (optional)
          <input
            bind:value={variety}
            placeholder="e.g. Mammoth Mixed"
            maxlength="200"
          />
        </label>
        <label>
          Botanical name (optional)
          <input
            bind:value={botanicalName}
            placeholder="e.g. Lathyrus odoratus"
            maxlength="200"
          />
        </label>
        <label>
          Category (optional)
          <input
            bind:value={category}
            list={categoryListId}
            placeholder="e.g. Annual, Perennial, Vegetable"
            maxlength="100"
          />
          <datalist id={categoryListId}>
            {#each plantCategories as option (option)}
              <option value={option}></option>
            {/each}
          </datalist>
        </label>
      </div>

      <label>
        VAT when it is sold
        <select bind:value={vatBand}>
          {#each vatOptions as option (option.band)}
            <option value={option.band}>{option.label}</option>
          {/each}
        </select>
      </label>

      <div class="quick-plant-grid three-col">
        <label>
          Position (optional)
          <input bind:value={position} maxlength="200" />
        </label>
        <label>
          Watering (optional)
          <input bind:value={watering} maxlength="200" />
        </label>
        <label>
          Hardiness (optional)
          <input bind:value={hardiness} maxlength="200" />
        </label>
      </div>

      <p class="muted xylella-note">
        {#if xylellaPreview === true}
          This botanical name is on the GB high-risk Xylella host list, so
          Xylella host status will be set to Yes automatically.
        {:else if xylellaPreview === false}
          This botanical name is not a GB high-risk Xylella host, so Xylella
          host status will be set to No automatically.
        {:else}
          Xylella host status is checked automatically when a clear botanical
          name is saved.
        {/if}
      </p>

      <div class="row quick-plant-actions">
        <button type="submit" disabled={saving}>
          <Check size={16} aria-hidden="true" />
          {saving
            ? "Creating plant…"
            : commonName.trim()
              ? `Create ${plantName(commonName.trim(), stripVarietyQuotes(variety))}`
              : "Create and select plant"}
        </button>
        <button
          type="button"
          class="secondary"
          disabled={saving}
          onclick={closeModal}
        >
          Cancel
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
    grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr));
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

  .compact-btn {
    width: auto;
    min-height: 2.4rem;
    padding: 0.3rem 0.7rem;
    font-size: 0.85rem;
  }

  @media (max-width: 640px) {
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
