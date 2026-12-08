<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Pencil from "@lucide/svelte/icons/pencil";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import {
    defaultVatBandForCategory,
    plantCategories,
    stripVarietyQuotes,
  } from "../../lib/plantCreation";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import {
    formatSpeciesBotanical,
    plantName,
    type PickedPlant,
  } from "../../lib/work";
  import Loading from "./Loading.svelte";
  import PlantSearch from "./PlantSearch.svelte";
  import PlantThumb from "./PlantThumb.svelte";

  type PlantChoice = Pick<
    Schemas["PlantResponse"],
    "id" | "commonName" | "variety" | "botanicalName" | "hasPhoto"
  > & {
    archived?: boolean;
  };

  interface SelectedDisplay {
    id: string;
    title: string;
    botanicalName: string | null;
    photoUrl: string | null;
  }

  type PendingNewPlant =
    | {
        kind: "species";
        speciesId: string;
        photoUrl: string | null;
        scientificName: string;
        rank?: string;
      }
    | {
        kind: "manual";
      };

  let {
    plantId = $bindable(""),
    plants = [],
    fallbackName = null,
    fallbackBotanicalName = null,
    archivedName = null,
    label = "Plant",
    searchLabel = "Search your plants or add one from the plant lists",
    initialQuery = "",
    disabled = false,
    onPlantCreated,
  }: {
    plantId: string;
    plants: PlantChoice[];
    fallbackName?: string | null;
    fallbackBotanicalName?: string | null;
    archivedName?: string | null;
    label?: string;
    searchLabel?: string;
    initialQuery?: string;
    disabled?: boolean;
    onPlantCreated?: (plant: Schemas["PlantResponse"]) => void;
  } = $props();

  const categoryListId = `seed-picker-categories-${crypto.randomUUID()}`;

  let changing = $state(false);
  let creating = $state(false);
  let problem = $state("");
  let localAdded = $state<PlantChoice[]>([]);
  let pickedDisplay = $state<SelectedDisplay | null>(null);

  // Pending new-plant confirmation form (species or manual)
  let pendingNew = $state<PendingNewPlant | null>(null);
  let newCommonName = $state("");
  let newVariety = $state("");
  let newBotanicalName = $state("");
  let newCategory = $state("");
  let newPosition = $state<string | null>(null);
  let newWatering = $state<string | null>(null);
  let newHardiness = $state<string | null>(null);
  let loadingSpeciesDetails = $state(false);
  let speciesDetailsLoaded = $state(false);

  const activePlants = $derived.by(() => {
    const byId: Record<string, PlantChoice> = {};
    for (const plant of plants) {
      if (!plant.archived) {
        byId[plant.id] = plant;
      }
    }
    for (const plant of localAdded) {
      if (!plant.archived) {
        byId[plant.id] = plant;
      }
    }
    return Object.values(byId);
  });

  const selected = $derived.by<SelectedDisplay | null>(() => {
    if (!plantId) return null;
    const match = activePlants.find((plant) => plant.id === plantId);
    if (match) {
      return {
        id: match.id,
        title: plantName(match.commonName, match.variety),
        botanicalName: match.botanicalName ?? null,
        photoUrl: match.hasPhoto ? `/api/plants/${match.id}/photo` : null,
      };
    }
    if (pickedDisplay && pickedDisplay.id === plantId) {
      return pickedDisplay;
    }
    if (fallbackName) {
      return {
        id: plantId,
        title: fallbackName,
        botanicalName: fallbackBotanicalName ?? null,
        photoUrl: null,
      };
    }
    return {
      id: plantId,
      title: "Matched plant",
      botanicalName: fallbackBotanicalName ?? null,
      photoUrl: null,
    };
  });

  function fallbackPlantResponse(
    id: string,
    commonName: string,
    variety: string | null,
    botanicalName: string | null,
    category: string | null,
    hasPhoto: boolean,
  ): Schemas["PlantResponse"] {
    return {
      id,
      commonName,
      variety,
      botanicalName,
      category,
      position: newPosition,
      watering: newWatering,
      hardiness: newHardiness,
      xylellaHost: null,
      protectedVariety: false,
      vatBand: "Standard",
      archived: false,
      prices: [],
      hasPhoto,
    };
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
      // Keep the fallback details we already know.
    }
    return fallback;
  }

  function resetPendingNew() {
    pendingNew = null;
    newCommonName = "";
    newVariety = "";
    newBotanicalName = "";
    newCategory = "";
    newPosition = null;
    newWatering = null;
    newHardiness = null;
    loadingSpeciesDetails = false;
    speciesDetailsLoaded = false;
  }

  async function loadSpeciesCare(speciesId: string) {
    loadingSpeciesDetails = true;
    speciesDetailsLoaded = false;
    try {
      const speciesRes = await api.GET("/api/species/{id}/details", {
        params: { path: { id: speciesId } },
      });
      if (
        pendingNew?.kind === "species" &&
        pendingNew.speciesId === speciesId &&
        speciesRes.response.ok &&
        speciesRes.data
      ) {
        newPosition = speciesRes.data.suggestedPosition ?? null;
        newWatering = speciesRes.data.suggestedWatering ?? null;
        newHardiness = speciesRes.data.suggestedHardiness ?? null;
        speciesDetailsLoaded = Boolean(
          newPosition || newWatering || newHardiness,
        );
      }
    } catch {
      // Care suggestions are optional; continue adding the plant.
    } finally {
      if (
        pendingNew?.kind === "species" &&
        pendingNew.speciesId === speciesId
      ) {
        loadingSpeciesDetails = false;
      }
    }
  }

  function handlePick(picked: PickedPlant) {
    problem = "";

    if (picked.kind === "plant") {
      resetPendingNew();
      plantId = picked.id;
      pickedDisplay = {
        id: picked.id,
        title: plantName(picked.commonName, picked.variety),
        botanicalName: picked.botanicalName,
        photoUrl: picked.photoUrl,
      };
      changing = false;
      return;
    }

    if (picked.kind === "species") {
      pendingNew = {
        kind: "species",
        speciesId: picked.id,
        photoUrl: picked.photoUrl,
        scientificName: picked.scientificName,
        rank: picked.rank,
      };
      newCommonName = picked.commonName ?? picked.scientificName;
      newVariety = "";
      newBotanicalName = formatSpeciesBotanical(
        picked.scientificName,
        picked.rank,
      );
      newCategory = "";
      newPosition = null;
      newWatering = null;
      newHardiness = null;
      void loadSpeciesCare(picked.id);
      return;
    }

    pendingNew = { kind: "manual" };
    newCommonName = picked.commonName;
    newVariety = stripVarietyQuotes(picked.variety);
    newBotanicalName = picked.botanicalName ?? "";
    newCategory = "";
    newPosition = null;
    newWatering = null;
    newHardiness = null;
    loadingSpeciesDetails = false;
    speciesDetailsLoaded = false;
  }

  async function savePendingPlant() {
    if (!pendingNew) return;
    const cleanedCommon = newCommonName.trim();
    if (!cleanedCommon) {
      problem = "Please enter a common name for this plant.";
      return;
    }

    const cleanedVariety = optional(stripVarietyQuotes(newVariety));
    const cleanedBotanical = optional(newBotanicalName);
    const cleanedCategory = optional(newCategory);
    const source = pendingNew;

    problem = "";
    creating = true;
    try {
      await attempt(
        async () => {
          if (source.kind === "species") {
            const { data, response } = await api.POST(
              "/api/plants/from-species",
              {
                body: {
                  speciesId: source.speciesId,
                  commonName: cleanedCommon,
                  variety: cleanedVariety,
                  botanicalName: cleanedBotanical,
                  category: cleanedCategory,
                  position: newPosition,
                  watering: newWatering,
                  hardiness: newHardiness,
                  xylellaHost: null,
                  protectedVariety: false,
                  prices: [],
                  vatBand: defaultVatBandForCategory(cleanedCategory),
                },
              },
            );

            if (!response.ok || !data?.id) {
              problem =
                response.status === 409
                  ? "That plant is archived on your list. Ask the owner to restore it, or pick another plant."
                  : "That plant could not be added just now. Please try again.";
              return;
            }

            const fallback = fallbackPlantResponse(
              data.id,
              cleanedCommon,
              cleanedVariety,
              cleanedBotanical ??
                formatSpeciesBotanical(source.scientificName, source.rank),
              cleanedCategory,
              Boolean(source.photoUrl),
            );
            const created = await refreshCreatedPlant(data.id, fallback);
            localAdded = [
              ...localAdded.filter((p) => p.id !== created.id),
              created,
            ];
            pickedDisplay = {
              id: created.id,
              title: plantName(created.commonName, created.variety),
              botanicalName: created.botanicalName ?? fallback.botanicalName,
              photoUrl: created.hasPhoto
                ? `/api/plants/${created.id}/photo`
                : source.photoUrl,
            };
            plantId = created.id;
            changing = false;
            resetPendingNew();
            onPlantCreated?.(created);
            return;
          }

          const { data, response } = await api.POST("/api/plants", {
            body: {
              commonName: cleanedCommon,
              variety: cleanedVariety,
              botanicalName: cleanedBotanical,
              category: cleanedCategory,
              position: null,
              watering: null,
              hardiness: null,
              xylellaHost: null,
              protectedVariety: false,
              prices: [],
              vatBand: defaultVatBandForCategory(cleanedCategory),
            },
          });

          if (!response.ok || !data?.id) {
            problem =
              response.status === 409
                ? "That plant is already on your list. Go back to search and pick it instead."
                : "That plant could not be saved. Please check the name and try again.";
            return;
          }

          const fallback = fallbackPlantResponse(
            data.id,
            cleanedCommon,
            cleanedVariety,
            cleanedBotanical,
            cleanedCategory,
            false,
          );
          const created = await refreshCreatedPlant(data.id, fallback);
          localAdded = [
            ...localAdded.filter((p) => p.id !== created.id),
            created,
          ];
          pickedDisplay = {
            id: created.id,
            title: plantName(created.commonName, created.variety),
            botanicalName: created.botanicalName ?? null,
            photoUrl: created.hasPhoto
              ? `/api/plants/${created.id}/photo`
              : null,
          };
          plantId = created.id;
          changing = false;
          resetPendingNew();
          onPlantCreated?.(created);
        },
        (msg) => (problem = msg),
      );
    } finally {
      creating = false;
    }
  }

  function handlePendingKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
      void savePendingPlant();
    }
  }

  function clearSelection() {
    problem = "";
    plantId = "";
    pickedDisplay = null;
    changing = false;
    resetPendingNew();
  }
</script>

<div class="seed-plant-picker stack">
  <div class="seed-plant-head">
    <span class="seed-plant-label">{label}</span>
    {#if changing && plantId}
      <button
        type="button"
        class="secondary compact-picker-btn"
        disabled={disabled || creating}
        onclick={() => {
          problem = "";
          resetPendingNew();
          changing = false;
        }}
      >
        Keep current plant
      </button>
    {/if}
  </div>

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}

  {#if selected && !changing}
    <div class="seed-plant-selected">
      <div class="seed-plant-selected-id">
        <PlantThumb url={selected.photoUrl} />
        <span class="plant-names">
          <strong>{selected.title}</strong>
          {#if selected.botanicalName}
            <em>{selected.botanicalName}</em>
          {/if}
        </span>
      </div>
      <div class="seed-plant-selected-actions">
        <button
          type="button"
          class="secondary compact-picker-btn"
          disabled={disabled || creating}
          onclick={() => {
            problem = "";
            resetPendingNew();
            changing = true;
          }}
        >
          <Pencil size={14} aria-hidden="true" />
          Change plant
        </button>
        <button
          type="button"
          class="link-button compact-picker-btn"
          disabled={disabled || creating}
          onclick={clearSelection}
        >
          <X size={14} aria-hidden="true" />
          Clear
        </button>
      </div>
    </div>
  {:else}
    {#if archivedName && !plantId}
      <p class="muted seed-plant-hint">
        Previously linked to {archivedName}, which is archived. Choose an active
        plant below or leave this unmatched.
      </p>
    {/if}
    <div class="seed-plant-search-box stack">
      {#if creating}
        <Loading text="Adding plant to your catalogue…" />
      {:else if pendingNew}
        <div class="seed-plant-confirm stack tight">
          <p class="seed-plant-confirm-title">
            Confirm details for this new plant
          </p>
          {#if loadingSpeciesDetails}
            <Loading text="Looking up growing suggestions…" />
          {:else if speciesDetailsLoaded}
            <p class="muted seed-plant-hint">
              Growing suggestions were found and will be saved with this plant.
            </p>
          {/if}
          <div class="seed-plant-confirm-grid">
            <label>
              Common name
              <input
                type="text"
                bind:value={newCommonName}
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              Variety (optional)
              <input
                type="text"
                bind:value={newVariety}
                placeholder="e.g. Mammoth Mixed"
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              Botanical name (optional)
              <input
                type="text"
                bind:value={newBotanicalName}
                placeholder="e.g. Lathyrus odoratus"
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              Category (optional)
              <input
                type="text"
                bind:value={newCategory}
                list={categoryListId}
                placeholder="e.g. Annual, Perennial, Vegetable"
                onkeydown={handlePendingKeydown}
                maxlength="100"
              />
              <datalist id={categoryListId}>
                {#each plantCategories as option (option)}
                  <option value={option}></option>
                {/each}
              </datalist>
            </label>
          </div>
          <div class="row">
            <button
              type="button"
              class="compact-picker-btn"
              disabled={disabled || creating}
              onclick={() => void savePendingPlant()}
            >
              <Check size={15} aria-hidden="true" />
              Add and select plant
            </button>
            <button
              type="button"
              class="secondary compact-picker-btn"
              disabled={disabled || creating}
              onclick={() => {
                problem = "";
                resetPendingNew();
              }}
            >
              Back to search
            </button>
          </div>
        </div>
      {:else}
        <PlantSearch
          recent={activePlants}
          onPick={handlePick}
          label={searchLabel}
          {initialQuery}
          embedded={true}
        />
      {/if}
    </div>
  {/if}
</div>

<style>
  .seed-plant-picker {
    gap: 0.45rem;
    min-width: 0;
  }

  .seed-plant-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem;
  }

  .seed-plant-label {
    font-weight: 600;
  }

  .seed-plant-hint {
    margin: 0;
    font-size: 0.88rem;
  }

  .seed-plant-selected {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 0.85rem;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .seed-plant-selected-id {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 0;
    flex: 1 1 12rem;
  }

  .seed-plant-selected-id strong,
  .seed-plant-selected-id em {
    overflow-wrap: anywhere;
  }

  .seed-plant-selected-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .compact-picker-btn {
    width: auto;
    min-height: 2.5rem;
    padding: 0.32rem 0.75rem;
    font-size: 0.85rem;
  }

  .seed-plant-search-box {
    min-width: 0;
    padding: 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
    gap: 0.65rem;
  }

  .seed-plant-search-box :global(.card-grid) {
    max-height: 18rem;
    overflow-y: auto;
    padding: 0.15rem;
  }

  .seed-plant-confirm-title {
    margin: 0;
    font-weight: 600;
    font-size: 0.92rem;
  }

  .seed-plant-confirm-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }

  @media (max-width: 640px) {
    .seed-plant-selected-actions {
      width: 100%;
    }

    .seed-plant-selected-actions button {
      flex: 1 1 auto;
    }

    .seed-plant-confirm-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
