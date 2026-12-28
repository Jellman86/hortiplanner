<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Pencil from "@lucide/svelte/icons/pencil";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import { i18n } from "../../lib/i18n";
  import { plantThumbUrl } from "../../lib/photo";
  import {
    defaultVatBandForCategory,
    getConditionalHerbVatNote,
    isConditionalCulinaryHerb,
    plantCategories,
    plantCategoryToStore,
    plantCategoryWord,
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
    label,
    searchLabel,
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

  const resolvedLabel = $derived(
    label ?? i18n.m.work.seedPlantPicker.defaultLabel,
  );
  const resolvedSearchLabel = $derived(
    searchLabel ?? i18n.m.work.seedPlantPicker.defaultSearchLabel,
  );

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
  let newVatBand = $state<Schemas["VatBand"]>("Standard");
  let vatBandEdited = $state(false);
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
        photoUrl: match.hasPhoto ? plantThumbUrl(match.id) : null,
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
      title: i18n.m.work.seedPlantPicker.matchedPlantFallback,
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
      vatBand: newVatBand,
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
    newVatBand = "Standard";
    vatBandEdited = false;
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
      newVatBand = "Standard";
      vatBandEdited = false;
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
    newVatBand = "Standard";
    vatBandEdited = false;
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
      problem = i18n.m.work.seedPlantPicker.commonNameRequired;
      return;
    }

    const cleanedVariety = optional(stripVarietyQuotes(newVariety));
    const cleanedBotanical = optional(newBotanicalName);
    const cleanedCategory = optional(plantCategoryToStore(newCategory));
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
                  vatBand: newVatBand,
                },
              },
            );

            if (!response.ok || !data?.id) {
              problem =
                response.status === 409
                  ? i18n.m.work.seedPlantPicker.archivedConflict
                  : i18n.m.work.seedPlantPicker.addSpeciesFailed;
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
                ? plantThumbUrl(created.id)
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
              vatBand: newVatBand,
            },
          });

          if (!response.ok || !data?.id) {
            problem =
              response.status === 409
                ? i18n.m.work.seedPlantPicker.alreadyOnList
                : i18n.m.work.seedPlantPicker.saveManualFailed;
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
            photoUrl: created.hasPhoto ? plantThumbUrl(created.id) : null,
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
    <span class="seed-plant-label">{resolvedLabel}</span>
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
        {i18n.m.work.seedPlantPicker.keepCurrentPlant}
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
          {i18n.m.work.seedPlantPicker.changePlant}
        </button>
        <button
          type="button"
          class="link-button compact-picker-btn"
          disabled={disabled || creating}
          onclick={clearSelection}
        >
          <X size={14} aria-hidden="true" />
          {i18n.m.common.clear}
        </button>
      </div>
    </div>
  {:else}
    {#if archivedName && !plantId}
      <p class="muted seed-plant-hint">
        {i18n.t(i18n.m.work.seedPlantPicker.archivedHint, {
          name: archivedName,
        })}
      </p>
    {/if}
    <div class="seed-plant-search-box stack">
      {#if creating}
        <Loading text={i18n.m.work.seedPlantPicker.addingToCatalogue} />
      {:else if pendingNew}
        <div class="seed-plant-confirm stack tight">
          <p class="seed-plant-confirm-title">
            {i18n.m.work.seedPlantPicker.confirmNewTitle}
          </p>
          {#if loadingSpeciesDetails}
            <Loading text={i18n.m.work.seedPlantPicker.loadingSuggestions} />
          {:else if speciesDetailsLoaded}
            <p class="muted seed-plant-hint">
              {i18n.m.work.seedPlantPicker.suggestionsFound}
            </p>
          {/if}
          <div class="seed-plant-confirm-grid">
            <label>
              {i18n.m.work.seedPlantPicker.commonNameLabel}
              <input
                type="text"
                bind:value={newCommonName}
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              {i18n.m.work.seedPlantPicker.varietyLabel}
              <input
                type="text"
                bind:value={newVariety}
                placeholder={i18n.m.work.seedPlantPicker.varietyPlaceholder}
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              {i18n.m.work.seedPlantPicker.botanicalLabel}
              <input
                type="text"
                bind:value={newBotanicalName}
                placeholder={i18n.m.work.seedPlantPicker.botanicalPlaceholder}
                onkeydown={handlePendingKeydown}
                maxlength="200"
              />
            </label>
            <label>
              {i18n.m.work.seedPlantPicker.categoryLabel}
              <input
                type="text"
                bind:value={newCategory}
                list={categoryListId}
                placeholder={i18n.m.work.seedPlantPicker.categoryPlaceholder}
                oninput={() => {
                  if (!vatBandEdited) {
                    newVatBand = defaultVatBandForCategory(
                      plantCategoryToStore(newCategory),
                    );
                  }
                }}
                onkeydown={handlePendingKeydown}
                maxlength="100"
              />
              <datalist id={categoryListId}>
                {#each plantCategories as option (option)}
                  <option value={plantCategoryWord(option)}></option>
                {/each}
              </datalist>
            </label>
            <label>
              {i18n.m.work.seedPlantPicker.vatRateLabel}
              <select
                bind:value={newVatBand}
                onchange={() => (vatBandEdited = true)}
              >
                <option value="Standard">
                  {i18n.m.work.seedPlantPicker.vatStandard}
                </option>
                <option value="Reduced">
                  {i18n.m.work.seedPlantPicker.vatReduced}
                </option>
                <option value="Zero">
                  {i18n.m.work.seedPlantPicker.vatZero}
                </option>
              </select>
            </label>
          </div>
          {#if newVatBand === "Zero" && (plantCategoryToStore(newCategory)
              .trim()
              .toLowerCase() === "herb" || isConditionalCulinaryHerb(newCommonName, newBotanicalName))}
            <p class="card caution seed-plant-hint" role="status">
              {getConditionalHerbVatNote()}
            </p>
          {/if}
          <div class="row">
            <button
              type="button"
              class="compact-picker-btn"
              disabled={disabled || creating}
              onclick={() => void savePendingPlant()}
            >
              <Check size={15} aria-hidden="true" />
              {i18n.m.work.seedPlantPicker.addAndSelect}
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
              {i18n.m.work.seedPlantPicker.backToSearch}
            </button>
          </div>
        </div>
      {:else}
        <PlantSearch
          recent={activePlants}
          onPick={handlePick}
          label={resolvedSearchLabel}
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
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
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
