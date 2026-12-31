<script lang="ts">
  import Archive from "@lucide/svelte/icons/archive";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Route from "@lucide/svelte/icons/route";
  import Scissors from "@lucide/svelte/icons/scissors";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isoDay } from "../../lib/days";
  import { showForm } from "../../lib/showForm";
  import type { Column } from "../../lib/table";
  import DataTable from "../DataTable.svelte";
  import EmptyState from "../EmptyState.svelte";
  import FormFooter from "../FormFooter.svelte";
  import FormPanel from "../FormPanel.svelte";
  import HubNav from "../HubNav.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel } from "../../lib/dates";
  import { i18n } from "../../lib/i18n";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { plantName, workPlaces } from "../../lib/work";

  // Plants kept for taking cuttings from, each with every batch taken from it, in order.
  let {
    onBack,
    onTrace,
  }: { onBack: () => void; onTrace: (batchId: string) => void } = $props();

  type Mother = Schemas["MotherSummary"];

  const loader = createLoader(() => i18n.m.production.mothers.loadFailed);
  let mothers = $state<Mother[]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let places = $state<{ id: string; label: string }[]>([]);
  let plantsFailed = $state(false);
  let placesFailed = $state(false);
  let opened = $state<Schemas["MotherDetails"] | null>(null);
  let openedSection = $state<HTMLElement | null>(null);
  let openedHeading = $state<HTMLHeadingElement | null>(null);
  let openedTrigger: HTMLElement | null = null;

  crumbs(() =>
    opened ? [{ label: `${opened.name}, ${opened.plantName}` }] : [],
  );
  let form = $state({ plantId: "", name: "", locationId: "", notes: "" });
  let editing = $state<string | null>(null);
  let formOpen = $state(false);
  let addButton = $state<HTMLButtonElement | null>(null);
  let shownCount = $state(25);
  let problem = $state("");

  const editingMother = $derived(
    editing ? (mothers.find((m) => m.id === editing) ?? null) : null,
  );
  const visibleMothers = $derived(mothers.slice(0, shownCount));

  function cuttingsSummary(mother: Mother): string {
    const m = i18n.m.production.mothers;
    const count = Number(mother.cuttingsTaken);
    if (count === 0) return m.noCuttingsYet;
    return mother.lastTakenAt
      ? i18n.plural(m.cuttingsSummaryWithLast, count, {
          day: dayLabel(isoDay(new Date(mother.lastTakenAt))),
        })
      : i18n.plural(m.cuttingsSummaryBare, count);
  }

  const columns: Column<Mother>[] = $derived([
    {
      label: i18n.m.production.mothers.columns.name,
      value: (m) => m.name,
      strong: true,
    },
    {
      label: i18n.m.production.mothers.columns.plant,
      value: (m) => m.plantName,
    },
    {
      label: i18n.m.production.mothers.columns.where,
      value: (m) => m.locationName ?? i18n.m.production.timeline.notSet,
    },
    {
      label: i18n.m.production.mothers.columns.cuttings,
      value: (m) => Number(m.cuttingsTaken),
      text: (m) => cuttingsSummary(m),
    },
  ]);

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [mothersRes, plantsRes, locRes] = await Promise.all([
          api.GET("/api/mother-plants"),
          api.GET("/api/plants"),
          api.GET("/api/locations"),
        ]);
        mothers = expectLoaded(
          mothersRes,
          i18n.m.production.mothers.loadFailed,
        );
        plantsFailed = !plantsRes.response.ok;
        placesFailed = !locRes.response.ok;
        plants = (plantsRes.response.ok ? (plantsRes.data ?? []) : []).filter(
          (plant) => !plant.archived,
        );
        places = workPlaces(locRes.response.ok ? (locRes.data ?? []) : []);
      },
      { reset },
    );
  }

  onMount(() => void load());

  const open = (mother: Mother) => {
    openedTrigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    return attempt(async () => {
      problem = "";
      const { data, response } = await api.GET("/api/mother-plants/{id}", {
        params: { path: { id: mother.id } },
      });
      if (!response.ok || !data) {
        problem =
          response.status === 404
            ? i18n.m.production.mothers.notFound
            : i18n.m.production.mothers.detailLoadFailed;
        opened = null;
        return;
      }
      opened = data;
      await tick();
      openedSection?.scrollIntoView?.({ block: "start" });
      openedHeading?.focus?.({ preventScroll: true });
    }, setProblem);
  };

  function closeOpened() {
    opened = null;
    const trigger = openedTrigger;
    openedTrigger = null;
    if (trigger) {
      void tick().then(() => {
        if (trigger.isConnected) {
          trigger.focus();
        }
      });
    }
  }

  function edit(mother: Mother) {
    editing = mother.id;
    formOpen = true;
    void showForm();
    form = {
      plantId: mother.plantId,
      name: mother.name,
      locationId: mother.locationId ?? "",
      notes: mother.notes ?? "",
    };
  }

  function openAdd() {
    if (formOpen) return;
    editing = null;
    form = { plantId: "", name: "", locationId: "", notes: "" };
    formOpen = true;
    problem = "";
  }

  function reset() {
    editing = null;
    formOpen = false;
    form = { plantId: "", name: "", locationId: "", notes: "" };
  }

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const body = {
        plantId: form.plantId,
        name: form.name,
        locationId: form.locationId || null,
        notes: optional(form.notes),
      };
      const { response } = editing
        ? await api.PUT("/api/mother-plants/{id}", {
            params: { path: { id: editing } },
            body,
          })
        : await api.POST("/api/mother-plants", { body });

      if (response.ok) {
        problem = "";
        reset();
        await load();
      } else {
        problem =
          response.status === 409
            ? i18n.m.production.mothers.duplicateOrConflictError
            : i18n.m.production.mothers.choosePlantAndNameError;
      }
    }, setProblem);
  };

  const archive = (mother: Mother) => {
    if (
      !confirm(
        i18n.t(i18n.m.production.mothers.confirmStopUsing, {
          name: mother.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      const { response } = await api.POST("/api/mother-plants/{id}/archive", {
        params: { path: { id: mother.id } },
      });
      if (!response.ok) {
        problem = i18n.t(i18n.m.production.mothers.archiveFailed, {
          name: mother.name,
        });
        return;
      }
      if (editing === mother.id) {
        reset();
      }
      opened = null;
      await load();
    }, setProblem);
  };
</script>

{#snippet rowActions(mother: Mother)}
  <div class="row table-row-actions">
    <button
      type="button"
      class="link-button"
      aria-label={i18n.t(i18n.m.production.mothers.cuttingsTakenAria, {
        name: mother.name,
      })}
      onclick={() => open(mother)}
    >
      {i18n.m.production.mothers.cuttingsTakenBtn}
    </button>
    <button
      type="button"
      class="link-button"
      aria-label={i18n.t(i18n.m.production.mothers.changeAria, {
        name: mother.name,
      })}
      onclick={() => edit(mother)}
    >
      <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
    </button>
  </div>
{/snippet}

<main class="page-wide">
  <PageHeader
    title={i18n.m.production.mothers.title}
    helpTopic={i18n.m.production.mothers.helpTopic}
    helpText={i18n.m.production.mothers.helpText}
    actionLabel={!loader.failed ? i18n.m.production.mothers.addMotherPlant : ""}
    actionDisabled={!loader.loaded}
    actionHidden={formOpen}
    actionExpanded={formOpen && !editing}
    bind:actionEl={addButton}
    onAction={openAdd}
  />
  <HubNav page="mothers" />
  {#if loader.loading}
    <Loading text={i18n.m.production.mothers.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if plantsFailed || placesFailed}
      <LoadError
        message={plantsFailed && placesFailed
          ? i18n.m.production.mothers.plantsAndPlacesFailed
          : plantsFailed
            ? i18n.m.production.mothers.plantsFailed
            : i18n.m.production.mothers.placesFailed}
        onRetry={() => void load()}
      />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    <FormPanel
      bind:open={formOpen}
      label={editing
        ? i18n.m.production.mothers.changeMotherPlant
        : i18n.m.production.mothers.addMotherPlant}
      hideTrigger
      returnFocusTo={addButton}
    >
      <form class="form-card stack" onsubmit={save} data-edit-form>
        <h2 class="form-heading">
          {editing
            ? i18n.m.production.mothers.changeMotherPlant
            : i18n.m.production.mothers.addMotherPlant}
        </h2>
        <label>
          {i18n.m.production.mothers.columns.plant}
          <select bind:value={form.plantId} required>
            <option value="">{i18n.m.production.mothers.chooseOption}</option>
            {#each plants as plant (plant.id)}
              <option value={plant.id}>
                {plantName(plant.commonName, plant.variety)}
              </option>
            {/each}
          </select>
        </label>
        <label>
          {i18n.m.production.mothers.columns.name}
          <input
            bind:value={form.name}
            required
            maxlength="100"
            placeholder={i18n.m.production.mothers.namePlaceholder}
          />
        </label>
        <label>
          {i18n.m.production.mothers.whereOptionalLabel}
          <select bind:value={form.locationId}>
            <option value="">{i18n.m.production.timeline.notSet}</option>
            {#each places as place (place.id)}
              <option value={place.id}>{place.label}</option>
            {/each}
          </select>
        </label>
        <label>
          {i18n.m.production.seedStock.notesOptional}
          <textarea bind:value={form.notes} rows="2"></textarea>
        </label>
        <FormFooter
          cancelLabel={i18n.m.common.cancel}
          onCancel={reset}
          primaryLabel={editing
            ? i18n.m.common.save
            : i18n.m.production.mothers.addThisMotherPlant}
          primaryType="submit"
        />
        {#if editingMother}
          <div class="mother-danger-zone">
            <button
              type="button"
              class="secondary destructive"
              aria-label={i18n.t(i18n.m.production.potSizes.stopUsingLabel, {
                name: editingMother.name,
              })}
              onclick={() => archive(editingMother)}
            >
              <Archive size={16} aria-hidden="true" />{i18n.m.production
                .potSizes.stopUsingBtn}
            </button>
          </div>
        {/if}
      </form>
    </FormPanel>

    {#if opened}
      <section
        class="card stack tight"
        aria-label={i18n.m.production.mothers.cuttingsTakenBtn}
        bind:this={openedSection}
      >
        <div class="row opened-head">
          <h2 tabindex="-1" bind:this={openedHeading}>
            {i18n.t(i18n.m.production.mothers.cuttingsTakenAria, {
              name: opened.name,
            })}
          </h2>
          <button type="button" class="secondary" onclick={closeOpened}>
            {i18n.m.common.close}
          </button>
        </div>
        <ol class="timeline">
          {#each opened.batches as batch (batch.batchId)}
            <li>
              <span class="timeline-what">
                {i18n.t(i18n.m.production.mothers.cuttingsRoundBatch, {
                  round: batch.round,
                  code: batch.traceabilityCode,
                })}
              </span>
              <span class="muted credit">
                {batch.startedAt
                  ? dayLabel(isoDay(new Date(batch.startedAt)))
                  : i18n.m.production.mothers.startDateNotKnown}
              </span>
              <button
                class="link-button"
                onclick={() => onTrace(batch.batchId)}
              >
                <Route size={16} aria-hidden="true" />{i18n.m.production.mothers
                  .traceBtn}
              </button>
            </li>
          {:else}
            <li>
              <span class="muted">
                {i18n.m.production.mothers.noCuttingsRecorded}
              </span>
            </li>
          {/each}
        </ol>
      </section>
    {/if}

    <section class="stack">
      {#if mothers.length === 0}
        <EmptyState
          icon={Scissors}
          title={i18n.m.production.mothers.emptyNone}
          body={i18n.m.production.mothers.emptyBody}
          actionLabel={!formOpen
            ? i18n.m.production.mothers.addFirstMotherPlant
            : ""}
          actionIcon={Plus}
          onAction={openAdd}
        />
      {:else}
        <div class="wide-only">
          <DataTable
            rows={mothers}
            {columns}
            key={(m) => m.id}
            caption={i18n.m.production.mothers.title}
            limit={shownCount}
            actions={rowActions}
          />
        </div>
        <div class="narrow-only">
          <div class="card-grid">
            {#each visibleMothers as mother (mother.id)}
              <div class="card stack tight">
                <strong>{mother.name}</strong>
                <span class="muted">
                  {mother.plantName}{mother.locationName
                    ? ` · ${mother.locationName}`
                    : ""}
                </span>
                <span>{cuttingsSummary(mother)}</span>
                <div class="row">
                  <button
                    type="button"
                    class="secondary compact-btn"
                    onclick={() => open(mother)}
                  >
                    {i18n.m.production.mothers.cuttingsTakenBtn}
                  </button>
                  <button
                    type="button"
                    class="secondary compact-btn"
                    onclick={() => edit(mother)}
                  >
                    {i18n.m.common.change}
                  </button>
                </div>
              </div>
            {/each}
          </div>
        </div>
        <ShowMore
          total={mothers.length}
          shown={visibleMothers.length}
          noun={i18n.m.production.mothers.motherPlantsNoun}
          onMore={() => (shownCount += 25)}
        />
      {/if}
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .table-row-actions {
    gap: 0.35rem;
    justify-content: flex-end;
    flex-wrap: nowrap;
  }

  .mother-danger-zone {
    padding-top: 0.65rem;
    border-top: 1px solid var(--line);
  }

  .opened-head {
    align-items: center;
    justify-content: space-between;
  }

  .opened-head h2 {
    margin: 0;
  }
</style>
