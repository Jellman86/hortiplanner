<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import PageHeader from "../PageHeader.svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { i18n } from "../../lib/i18n";
  import SaveResult from "./SaveResult.svelte";

  let {
    onBack,
    onBecameStation,
  }: { onBack: () => void; onBecameStation: () => void } = $props();

  const loader = createLoader(
    i18n.m.settings.stations.sharedDevicesCouldntBeLoadedJust,
  );
  let stations = $state<Schemas["StationSummary"][]>([]);
  let name = $state("");
  let problem = $state("");
  let cardProblem = $state<{ id: string; text: string } | null>(null);
  const inUse = $derived(stations.filter((station) => !station.revoked));

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        stations = expectLoaded(
          await api.GET("/api/bench/stations"),
          i18n.m.settings.stations.sharedDevicesCouldntBeLoadedJust,
        );
      },
      { reset },
    );
  }

  onMount(() => void load());

  const register = (event: SubmitEvent) => {
    event.preventDefault();

    if (!confirm(i18n.m.settings.stations.makeThisASharedDeviceYoull)) {
      return;
    }

    return attempt(async () => {
      const { response } = await api.POST("/api/bench/stations", {
        body: { name },
      });

      if (response.ok) {
        onBecameStation();
      } else if (response.status === 409) {
        problem = i18n.m.settings.stations.giveAtLeastOnePersonA;
      } else {
        problem = i18n.m.settings.stations.pleaseGiveThisDeviceAName;
      }
    }, setProblem);
  };

  const revoke = (station: Schemas["StationSummary"]) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.stations.stopBeingASharedDevice, {
          name: station.name,
        }),
      )
    ) {
      return;
    }

    const setCardProblem = (text: string) =>
      (cardProblem = { id: station.id, text });

    return attempt(async () => {
      const { response } = await api.POST("/api/bench/stations/{id}/revoke", {
        params: { path: { id: station.id } },
      });
      if (!response.ok) {
        setCardProblem(
          i18n.m.settings.stations.thatSharedDeviceCouldntBeRemoved,
        );
        return;
      }
      await load();
    }, setCardProblem);
  };
</script>

<main>
  <PageHeader
    title={i18n.m.settings.stations.sharedDevices}
    subtitle={i18n.m.settings.stations.aSharedDeviceIsAPhone}
  />

  {#if loader.loading}
    <Loading text={i18n.m.settings.stations.loadingSharedDevices} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div class="split">
      <section>
        <form class="form-card stack" onsubmit={register}>
          <h2 class="form-heading">
            {i18n.m.settings.stations.setUpThisDevice}
          </h2>
          <label>
            {i18n.m.settings.stations.nameForThisDevice}
            <input bind:value={name} required />
          </label>
          <button type="submit">
            {i18n.m.settings.stations.makeThisASharedDevice}
          </button>
          <SaveResult {problem} />
        </form>
      </section>
      <section>
        {#each inUse as station (station.id)}
          <div class="card stack tight">
            <div class="station-row">
              <strong>{station.name}</strong>
              <button
                type="button"
                class="link-button danger-link"
                aria-label={i18n.t(i18n.m.settings.labelRolls.remove2, {
                  name: station.name,
                })}
                onclick={() => revoke(station)}
              >
                <Trash2 size={16} aria-hidden="true" />
                {i18n.m.common.remove}
              </button>
            </div>
            {#if cardProblem?.id === station.id}
              <SaveResult problem={cardProblem.text} />
            {/if}
          </div>
        {:else}
          <p class="note-empty muted">
            {i18n.m.settings.stations.noSharedDevicesYet}
          </p>
        {/each}
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .station-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
  }

  .station-row strong {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
