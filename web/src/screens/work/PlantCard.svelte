<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { aboutPlant, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import { isOn } from "../../lib/features.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import {
    evaluateSeedPassport,
    promptForSeedPassport,
  } from "../../lib/seedPassport";
  import { formatSeedRemaining, type SeedStockItem } from "../../lib/seedStock";
  import {
    hasFullBotanicalName,
    plantName,
    type PickedPlant,
  } from "../../lib/work";
  import HelpTip from "../HelpTip.svelte";
  import ArticleSection from "./ArticleSection.svelte";
  import Loading from "./Loading.svelte";
  import PlantHero from "./PlantHero.svelte";
  import PlantPhotos from "./PlantPhotos.svelte";
  import FamilyTree from "./FamilyTree.svelte";
  import PlantSearch from "./PlantSearch.svelte";

  let {
    plantId,
    canManage = false,
    embedded = false,
    backLabel = "Back",
    onBack,
    onAsk,
    onOpenPlant,
    actions,
  }: {
    plantId: string;
    canManage?: boolean;
    embedded?: boolean;
    backLabel?: string;
    onBack: () => void;
    /** Asks Ask Hortiplanner about one of the plant's photos, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** Opens another of the nursery's plants, such as a relative in its family tree. */
    onOpenPlant?: (id: string) => void;
    actions?: Snippet;
  } = $props();

  let card = $state<Schemas["PlantCardResponse"] | null>(null);
  let seedInStock = $state<SeedStockItem[]>([]);
  let note = $state("");
  let problem = $state("");
  let busy = $state(false);
  let photoVersion = $state(0);

  const setProblem = (message: string) => (problem = message);

  async function load() {
    const [cardRes, stockRes] = await Promise.all([
      api.GET("/api/plants/{id}/card", {
        params: { path: { id: plantId } },
      }),
      api.GET("/api/seed-stock", {
        params: { query: { plantId } },
      }),
    ]);
    card = cardRes.data ?? null;
    seedInStock = stockRes.data ?? [];
  }

  onMount(() => void attempt(load, setProblem));

  const seedPassportFact = $derived.by(() => {
    if (!card || !isOn("Passports")) {
      return null;
    }

    const requirement = evaluateSeedPassport(
      card.botanicalName,
      card.commonName,
    );
    if (requirement === "Required") {
      return "Live plants and bought seed need a passport";
    }

    if (
      promptForSeedPassport(card.botanicalName, card.commonName) ||
      requirement === "NeedsReview"
    ) {
      return "Live plants need a passport; check whether bought seed needs one";
    }

    return "Live plants need a passport (seed exempt)";
  });

  const facts = $derived(
    card
      ? (
          [
            ["Family", card.family],
            ["Native to the UK", nativeWords(card.nativeToUk)],
            ["Category", card.category],
            ["Position", card.position],
            ["Watering", card.watering],
            ["Hardiness", card.hardiness],
            [
              "Xylella host",
              card.xylellaHost === true
                ? "Yes"
                : card.xylellaHost === false
                  ? "No"
                  : "Not checked yet",
            ],
            ["UK Plant Passport", seedPassportFact],
            ["Protected variety", card.protectedVariety ? "Yes" : null],
          ] as [string, string | null | undefined][]
        ).filter(([, value]) => value)
      : [],
  );

  function nativeWords(native: boolean | null | undefined) {
    return native === true ? "Yes" : native === false ? "No, introduced" : null;
  }

  function when(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const addNote = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      busy = true;

      try {
        const { response } = await api.POST("/api/plants/{id}/notes", {
          params: { path: { id: plantId } },
          body: { text: note },
        });

        if (response.ok) {
          note = "";
          problem = "";
          await load();
        } else {
          problem = "Please write something first.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  // A photo added, removed or made the main one: the hero and its credit are shown afresh.
  async function photosChanged() {
    photoVersion += 1;
    await load();
  }

  const link = (choice: PickedPlant) => {
    if (choice.kind !== "species") {
      return;
    }

    return attempt(async () => {
      const { response } = await api.PUT("/api/plants/{id}/species", {
        params: { path: { id: plantId } },
        body: { speciesId: choice.id },
      });

      if (response.ok) {
        problem = "";
        await load();
      } else {
        problem = "That plant couldn't be matched. Please try again.";
      }
    }, setProblem);
  };
  const subject = $derived(
    card ? aboutPlant(plantId, plantName(card.commonName, card.variety)) : null,
  );
  describePage(() => ({ page: subject?.title, about: subject, showing: null }));
</script>

<svelte:element
  this={embedded ? "div" : "main"}
  class={embedded ? "stack" : undefined}
>
  {#if !embedded}
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        {backLabel}
      </button>
    </div>
  {/if}
  {#if card}
    <header class="plant-title">
      {#if embedded}
        <h2 class="tray-tab-heading">
          {plantName(card.commonName, card.variety)}
        </h2>
      {:else}
        <h1>{plantName(card.commonName, card.variety)}</h1>
      {/if}
      {#if card.botanicalName}<p class="plant-botanical">
          <em>{card.botanicalName}</em>
        </p>{/if}
    </header>

    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if card.lookupUnavailable}
      <p class="muted">
        We can't reach the online plant details just now, so some may be
        missing.
      </p>
    {/if}

    <div class="plant-page" class:unlinked={!card.linkedToSpecies}>
      <div class="plant-page-media">
        <div class="plant-page-hero">
          {#key photoVersion}
            <PlantHero
              url={card.hasPhoto
                ? `/api/plants/${plantId}/photo?v=${photoVersion}`
                : null}
              credit={card.photoCredit}
            />
          {/key}
        </div>

        <div class="plant-page-aside">
          {#if facts.length > 0}
            <dl class="facts card">
              {#each facts as [name, value] (name)}
                {#if name === "Xylella host"}
                  <dt class="fact-with-help">
                    <span>{name}</span>
                    <HelpTip
                      topic="Xylella host"
                      text={helpCopy.terms.xylellaHost}
                    />
                  </dt>
                {:else if name === "UK Plant Passport"}
                  <dt class="fact-with-help">
                    <span>{name}</span>
                    <HelpTip
                      topic="UK Plant Passport"
                      text={helpCopy.terms.seedPassportRule}
                    />
                  </dt>
                {:else if name === "Protected variety"}
                  <dt class="fact-with-help">
                    <span>{name}</span>
                    <HelpTip
                      topic="protected variety"
                      text={helpCopy.terms.protectedVariety}
                    />
                  </dt>
                {:else}
                  <dt>{name}</dt>
                {/if}
                <dd>{value}</dd>
              {/each}
            </dl>
          {/if}

          {#if seedInStock.length > 0}
            <div class="card stack tight">
              <strong>Seed in stock</strong>
              {#each seedInStock as stock (stock.id)}
                <p class="muted" style="margin: 0">
                  {formatSeedRemaining(
                    stock.remainingAmount,
                    stock.unit,
                    stock.remainingUncertain,
                  )}{#if stock.locationName}
                    · {stock.locationName}{/if}{#if stock.supplierName}
                    · {stock.supplierName}{/if}
                </p>
              {/each}
            </div>
          {/if}

          <div class="plant-actions">
            <AskAboutButton about={subject!} {onAsk} />
            {@render actions?.()}
          </div>
        </div>

        <div class="plant-page-photos">
          <PlantPhotos
            {plantId}
            plant={plantName(card.commonName, card.variety)}
            hasPicture={card.hasPhoto}
            {onAsk}
            onChanged={photosChanged}
          />
        </div>
      </div>

      <div class="plant-page-notes">
        <div class="plant-page-read">
          <section class="stack">
            <h2>Growing notes</h2>
            <form class="card note-form" onsubmit={addNote}>
              <label>
                Add a growing note
                <textarea bind:value={note} rows="3" required></textarea>
              </label>
              <button type="submit" disabled={busy}>Add note</button>
            </form>

            {#each card.notes as item (item.id)}
              <article class="card plant-note-card appear">
                <p class="plant-note">{item.text}</p>
                <p class="muted credit">
                  {item.addedBy}, {when(item.createdAt)}
                </p>
              </article>
            {:else}
              <p class="note-empty muted">
                There are no notes yet. Add what you've learned about growing
                it.
              </p>
            {/each}
          </section>

          {#if card.description}
            <ArticleSection
              title="About this plant"
              article={card.description}
            />
          {/if}
          {#if card.growing}
            <ArticleSection title="Growing it" article={card.growing} />
          {/if}
        </div>

        <div class="plant-wide">
          <!-- Fetched again once the plant is matched to a species from this page. -->
          {#key card.linkedToSpecies}
            <FamilyTree
              {plantId}
              plantName={plantName(card.commonName, card.variety)}
              photoUrl={card.hasPhoto
                ? `/api/plants/${plantId}/photo?v=${photoVersion}`
                : null}
              {canManage}
              {onOpenPlant}
            />
          {/key}

          {#if canManage && (!card.linkedToSpecies || card.speciesRank?.toLowerCase() === "genus" || !hasFullBotanicalName(card.botanicalName))}
            {@const needsSpeciesUpgrade = card.linkedToSpecies}
            <section class="stack plant-find">
              <h2>
                {needsSpeciesUpgrade
                  ? "Match to a specific species"
                  : "Find this plant's details"}
              </h2>
              {#if needsSpeciesUpgrade}
                <p class="muted">
                  This plant is linked to a genus or incomplete botanical name.
                  Pick the exact species below to keep UK Plant Passports
                  accurate.
                </p>
              {/if}
              <PlantSearch
                recent={[]}
                onPick={link}
                speciesOnly
                initialQuery={needsSpeciesUpgrade
                  ? (card.botanicalName?.replace(/\s+sp\.?$/i, "") ??
                    card.commonName)
                  : ""}
                label="Search for this plant"
              />
            </section>
          {/if}
        </div>
      </div>
    </div>
  {:else if problem}
    <p class="problem" role="alert">{problem}</p>
  {:else}
    <Loading text="Opening this plant…" />
    <div class="plant-page" aria-hidden="true">
      <div class="plant-page-media">
        <div class="plant-page-hero">
          <span class="skeleton skeleton-hero"></span>
        </div>
      </div>

      <div class="plant-page-read">
        <span class="skeleton-lines">
          <span class="skeleton"></span>
          <span class="skeleton"></span>
          <span class="skeleton short"></span>
        </span>
      </div>
    </div>
  {/if}
</svelte:element>

<style>
  .fact-with-help {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
</style>
