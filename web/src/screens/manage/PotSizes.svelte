<script lang="ts">
  import Archive from "@lucide/svelte/icons/archive";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Hash from "@lucide/svelte/icons/hash";
  import Pencil from "@lucide/svelte/icons/pencil";
  import FormPanel from "../FormPanel.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import EntryPhotos from "./EntryPhotos.svelte";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { stopUsing } from "../../lib/archive";
  import HubNav from "../HubNav.svelte";
  import ArchivedEntries from "./ArchivedEntries.svelte";
  import PotAllowance from "./PotAllowance.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { attempt, optional, type Schemas } from "../../lib/types";

  let { startNew = false, onBack }: { startNew?: boolean; onBack: () => void } =
    $props();

  const loader = createLoader(() => i18n.m.production.potSizes.loadFailed);
  let sizes = $state<Schemas["PotSizeResponse"][]>([]);
  let addOpen = $state(untrack(() => startNew));
  let addButton = $state<HTMLButtonElement | null>(null);
  let shownCount = $state(25);
  const visibleSizes = $derived(sizes.slice(0, shownCount));
  let quantity = $state("");
  let counting = $state<string | null>(null);
  let moreFor = $state("");
  let newCount = $state("");
  let name = $state("");
  let nameInput = $state<HTMLInputElement>();
  let problem = $state("");
  /** Why a count couldn't be saved, shown in the card being counted. */
  let countProblem = $state("");
  let saved = $state("");
  let renaming = $state<string | null>(null);
  let newName = $state("");
  // What potting into each size costs, while costs are kept.
  let allowances = $state<Record<string, Schemas["PotAllowance"]>>({});
  let standardRate = $state<number | null>(null);
  let costsFailed = $state(false);
  let ratesFailed = $state(false);

  const setProblem = (message: string) => (problem = message);

  function explain(status: number) {
    problem =
      status === 409
        ? i18n.m.production.potSizes.alreadyOnList
        : i18n.m.production.potSizes.enterName;
  }

  async function load(reset = false) {
    await loader.run(
      async () => {
        // All at once; the cost of potting is left unknown, not shown as none, if it can't be fetched.
        const [list, costs, rates] = await Promise.all([
          api.GET("/api/pot-sizes"),
          isOn("Costs") ? api.GET("/api/pot-sizes/allowances") : null,
          isOn("Costs") ? api.GET("/api/settings/vat-rates") : null,
        ]);
        sizes = expectLoaded(list, i18n.m.production.potSizes.loadFailed);
        allowances = Object.fromEntries(
          (costs?.response.ok ? (costs.data ?? []) : []).map((row) => [
            row.potSizeId,
            row,
          ]),
        );
        costsFailed = Boolean(costs && !costs.response.ok);
        ratesFailed = Boolean(rates && !rates.response.ok);
        standardRate =
          rates?.response.ok && rates.data?.standard != null
            ? Number(rates.data.standard)
            : null;
      },
      { reset },
    );
  }

  onMount(async () => {
    await load();
    if (startNew) {
      await tick();
      nameInput?.focus();
    }
  });

  const add = (event: SubmitEvent) => {
    event.preventDefault();
    saved = "";
    problem = "";

    return attempt(async () => {
      const addedName = name.trim();
      const { response } = await api.POST("/api/pot-sizes", {
        body: {
          name,
          quantityInStock:
            optional(quantity) === null ? null : Number(quantity),
        },
      });

      if (response.ok) {
        name = "";
        quantity = "";
        addOpen = false;
        saved = i18n.t(i18n.m.production.potSizes.addedNotice, {
          name: addedName,
        });
        await load();
      } else {
        explain(response.status);
      }
    }, setProblem);
  };

  const rename = (event: SubmitEvent, id: string) => {
    event.preventDefault();
    saved = "";
    problem = "";

    return attempt(async () => {
      const renamedTo = newName.trim();
      const { response } = await api.PUT("/api/pot-sizes/{id}", {
        params: { path: { id } },
        body: { name: newName },
      });

      if (response.ok) {
        renaming = null;
        saved = i18n.t(i18n.m.production.potSizes.savedAsNotice, {
          name: renamedTo,
        });
        await load();
      } else {
        explain(response.status);
      }
    }, setProblem);
  };

  const saveCount = (event: SubmitEvent, id: string) => {
    event.preventDefault();
    saved = "";
    problem = "";
    countProblem = "";

    return attempt(
      async () => {
        const { response } = await api.PUT("/api/pot-sizes/{id}/quantity", {
          params: { path: { id } },
          body: {
            quantity: optional(newCount) === null ? null : Number(newCount),
          },
        });

        if (response.ok) {
          counting = null;
          saved = i18n.m.production.potSizes.savedCountNotice;
          await load();
        } else {
          countProblem = i18n.m.production.potSizes.enterWholeNumber;
        }
      },
      (message) => (countProblem = message),
    );
  };

  const archive = (size: Schemas["PotSizeResponse"]) =>
    attempt(async () => {
      const outcome = await stopUsing("pot-sizes", size.id, size.name);
      if (outcome.status === "cancelled") {
        return;
      }
      if (outcome.status === "refused") {
        problem = outcome.reason;
        return;
      }
      problem = "";
      renaming = null;
      await load();
    }, setProblem);

  function openAdd() {
    if (addOpen) return;
    addOpen = true;
    void tick().then(() => nameInput?.focus());
  }
</script>

<main class="page-wide">
  <PageHeader
    title={i18n.m.production.potSizes.title}
    actionLabel={!loader.failed ? i18n.m.production.potSizes.addPotSize : ""}
    actionDisabled={!loader.loaded}
    actionHidden={addOpen}
    actionExpanded={addOpen}
    bind:actionEl={addButton}
    onAction={openAdd}
  />
  <HubNav page="potSizes" />

  {#if loader.loading}
    <Loading text={i18n.m.production.potSizes.loading} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if costsFailed || ratesFailed}
      <LoadError
        message={costsFailed && ratesFailed
          ? i18n.m.production.potSizes.costsAndRatesFailed
          : ratesFailed
            ? i18n.m.production.potSizes.ratesFailed
            : i18n.m.production.potSizes.costsFailed}
        onRetry={() => void load()}
      />
    {/if}
    <FormPanel
      bind:open={addOpen}
      label={i18n.m.production.potSizes.addPotSize}
      hideTrigger
      returnFocusTo={addButton}
    >
      <form class="form-card stack" onsubmit={add}>
        <h2 class="form-heading">{i18n.m.production.potSizes.addPotSize}</h2>
        <label>
          {i18n.m.production.potSizes.newPotSizeLabel}
          <input bind:this={nameInput} bind:value={name} required />
        </label>
        <label>
          {i18n.m.production.potSizes.howManyOptionalLabel}
          <input bind:value={quantity} inputmode="numeric" />
        </label>
        <div class="row form-actions">
          <button type="submit">
            {i18n.m.production.potSizes.addThisPotSize}
          </button>
          <button
            type="button"
            class="secondary"
            onclick={() => (addOpen = false)}
          >
            {i18n.m.common.cancel}
          </button>
        </div>
      </form>
    </FormPanel>

    <section class="stack">
      {#if saved}<p class="card done" role="status">{saved}</p>{/if}
      {#if problem}<p class="problem" role="alert">
          {problem}
        </p>{/if}

      {#if sizes.length === 0}
        <p class="note-empty muted">
          {i18n.m.production.potSizes.emptyNote}
        </p>
      {/if}

      <div class="card-grid record-grid">
        {#each visibleSizes as size (size.id)}
          <article class="card">
            {#if renaming === size.id}
              <form class="stack" onsubmit={(event) => rename(event, size.id)}>
                <label>
                  {i18n.m.production.potSizes.nameLabel}
                  <input bind:value={newName} required />
                </label>
                <div class="row form-actions">
                  <button type="submit">{i18n.m.common.save}</button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => (renaming = null)}
                  >
                    {i18n.m.common.cancel}
                  </button>
                </div>
                <div class="pot-danger-zone">
                  <button
                    type="button"
                    class="secondary destructive"
                    aria-label={i18n.t(
                      i18n.m.production.potSizes.stopUsingLabel,
                      { name: size.name },
                    )}
                    onclick={() => archive(size)}
                  >
                    <Archive size={16} aria-hidden="true" />{i18n.m.production
                      .potSizes.stopUsingBtn}
                  </button>
                </div>
              </form>
            {:else}
              <h2 class="form-heading">{size.name}</h2>
              <strong>
                {size.needsCount
                  ? i18n.m.production.potSizes.needsRecount
                  : size.estimated
                    ? i18n.t(i18n.m.production.potSizes.aboutInStock, {
                        count:
                          i18n.locale === "en"
                            ? String(size.quantityInStock ?? 0)
                            : formatNumber(
                                Number(size.quantityInStock ?? 0),
                                i18n.locale,
                              ),
                      })
                    : size.quantityInStock === null ||
                        size.quantityInStock === undefined
                      ? i18n.m.production.potSizes.notCountedYet
                      : i18n.t(i18n.m.production.potSizes.exactInStock, {
                          count:
                            i18n.locale === "en"
                              ? String(size.quantityInStock)
                              : formatNumber(
                                  Number(size.quantityInStock),
                                  i18n.locale,
                                ),
                        })}
              </strong>
              {#if isOn("Costs")}
                <PotAllowance
                  part="words"
                  {size}
                  allowance={allowances[size.id]}
                  {standardRate}
                  onSaved={load}
                />
              {/if}
              {#if size.photoIds.length > 0}
                <EntryPhotos
                  entry="PotSize"
                  canRemove
                  adding={false}
                  id={size.id}
                  photoIds={size.photoIds as string[]}
                  onChanged={load}
                  onProblem={setProblem}
                />
              {/if}
              {#if counting === size.id}
                <form
                  class="stack"
                  onsubmit={(event) => saveCount(event, size.id)}
                >
                  <label>
                    {i18n.m.production.potSizes.howManyLabel}
                    <input bind:value={newCount} inputmode="numeric" />
                  </label>
                  {#if countProblem}<p class="problem" role="alert">
                      {countProblem}
                    </p>{/if}
                  <div class="row form-actions">
                    <button type="submit">
                      {i18n.m.production.potSizes.saveCount}
                    </button>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => (counting = null)}
                    >
                      {i18n.m.common.cancel}
                    </button>
                  </div>
                </form>
              {:else}
                <div class="row card-actions">
                  <button
                    type="button"
                    class="secondary compact-btn"
                    aria-label={i18n.t(
                      i18n.m.production.potSizes.countAriaLabel,
                      { name: size.name },
                    )}
                    onclick={() => {
                      counting = size.id;
                      moreFor = "";
                      problem = "";
                      countProblem = "";
                      newCount = size.quantityInStock?.toString() ?? "";
                    }}
                  >
                    <Hash size={16} aria-hidden="true" />{i18n.m.production
                      .potSizes.countBtn}
                  </button>
                  <button
                    type="button"
                    class="link-button"
                    aria-expanded={moreFor === size.id}
                    aria-label={i18n.t(
                      i18n.m.production.consumables.moreOptionsAriaLabel,
                      { name: size.name },
                    )}
                    onclick={() =>
                      (moreFor = moreFor === size.id ? "" : size.id)}
                  >
                    {i18n.m.common.more}
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>
              {/if}
              {#if moreFor === size.id}
                <div class="stack pot-more">
                  {#if isOn("Costs")}
                    <PotAllowance
                      part="change"
                      {size}
                      allowance={allowances[size.id]}
                      {standardRate}
                      onSaved={load}
                    />
                  {/if}
                  <div class="row">
                    <EntryPhotos
                      entry="PotSize"
                      canRemove
                      id={size.id}
                      photoIds={[]}
                      onChanged={load}
                      onProblem={setProblem}
                    />
                    <button
                      type="button"
                      class="link-button"
                      aria-label={i18n.t(
                        i18n.m.production.potSizes.renameAriaLabel,
                        { name: size.name },
                      )}
                      onclick={() => {
                        renaming = size.id;
                        newName = size.name;
                      }}
                    >
                      <Pencil size={16} aria-hidden="true" />{i18n.m.production
                        .potSizes.renameBtn}
                    </button>
                  </div>
                </div>
              {/if}
            {/if}
          </article>
        {/each}
      </div>
      <ShowMore
        total={sizes.length}
        shown={visibleSizes.length}
        noun={i18n.m.production.potSizes.potSizesNoun}
        onMore={() => (shownCount += 25)}
      />
      <ArchivedEntries list="pot-sizes" onRestored={load} />
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .pot-more {
    gap: 0.55rem;
  }

  .pot-danger-zone {
    padding-top: 0.65rem;
    border-top: 1px solid var(--line);
  }
</style>
