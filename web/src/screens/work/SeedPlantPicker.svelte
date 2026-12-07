<script lang="ts">
  import Pencil from "@lucide/svelte/icons/pencil";
  import X from "@lucide/svelte/icons/x";
  import { api } from "../../api/client";
  import { attempt, type Schemas } from "../../lib/types";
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

  let changing = $state(false);
  let creating = $state(false);
  let problem = $state("");
  let localAdded = $state<PlantChoice[]>([]);
  let pickedDisplay = $state<SelectedDisplay | null>(null);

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
    hasPhoto: boolean,
  ): Schemas["PlantResponse"] {
    return {
      id,
      commonName,
      variety,
      botanicalName,
      category: null,
      position: null,
      watering: null,
      hardiness: null,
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

  async function handlePick(picked: PickedPlant) {
    problem = "";

    if (picked.kind === "plant") {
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

    creating = true;
    try {
      await attempt(
        async () => {
          if (picked.kind === "species") {
            let suggestedPosition: string | null = null;
            let suggestedWatering: string | null = null;
            let suggestedHardiness: string | null = null;

            try {
              const speciesRes = await api.GET("/api/species/{id}/details", {
                params: { path: { id: picked.id } },
              });
              if (speciesRes.response.ok && speciesRes.data) {
                suggestedPosition = speciesRes.data.suggestedPosition ?? null;
                suggestedWatering = speciesRes.data.suggestedWatering ?? null;
                suggestedHardiness = speciesRes.data.suggestedHardiness ?? null;
              }
            } catch {
              // Care suggestions are optional; continue adding the plant.
            }

            const { data, response } = await api.POST(
              "/api/plants/from-species",
              {
                body: {
                  speciesId: picked.id,
                  variety: null,
                  category: null,
                  position: suggestedPosition,
                  watering: suggestedWatering,
                  hardiness: suggestedHardiness,
                  xylellaHost: null,
                  protectedVariety: false,
                  prices: [],
                  vatBand: "Standard",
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

            const formattedBotanical = formatSpeciesBotanical(
              picked.scientificName,
              picked.rank,
            );
            const fallback = fallbackPlantResponse(
              data.id,
              picked.commonName ?? picked.scientificName,
              null,
              formattedBotanical,
              Boolean(picked.photoUrl),
            );
            const created = await refreshCreatedPlant(data.id, fallback);
            localAdded = [
              ...localAdded.filter((p) => p.id !== created.id),
              created,
            ];
            pickedDisplay = {
              id: created.id,
              title: plantName(created.commonName, created.variety),
              botanicalName: created.botanicalName ?? formattedBotanical,
              photoUrl: created.hasPhoto
                ? `/api/plants/${created.id}/photo`
                : picked.photoUrl,
            };
            plantId = created.id;
            changing = false;
            onPlantCreated?.(created);
            return;
          }

          const { data, response } = await api.POST("/api/plants", {
            body: {
              commonName: picked.commonName,
              variety: picked.variety,
              botanicalName: picked.botanicalName,
              category: null,
              position: null,
              watering: null,
              hardiness: null,
              xylellaHost: null,
              protectedVariety: false,
              prices: [],
            },
          });

          if (!response.ok || !data?.id) {
            problem =
              response.status === 409
                ? "That plant is already on your list. Search for it above instead."
                : "That plant could not be saved. Please check the name and try again.";
            return;
          }

          const fallback = fallbackPlantResponse(
            data.id,
            picked.commonName,
            picked.variety,
            picked.botanicalName,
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
          onPlantCreated?.(created);
        },
        (msg) => (problem = msg),
      );
    } finally {
      creating = false;
    }
  }

  function clearSelection() {
    problem = "";
    plantId = "";
    pickedDisplay = null;
    changing = false;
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

  @media (max-width: 640px) {
    .seed-plant-selected-actions {
      width: 100%;
    }

    .seed-plant-selected-actions button {
      flex: 1 1 auto;
    }
  }
</style>
