<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Camera from "@lucide/svelte/icons/camera";
  import Eye from "@lucide/svelte/icons/eye";
  import EyeOff from "@lucide/svelte/icons/eye-off";
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { aboutPlant, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import { isOn } from "../../lib/features.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { bumpPlantPhoto, plantPhotoUrl, shrinkPhoto } from "../../lib/photo";
  import { plantPhotoProblem } from "../../lib/plantPhotos";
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
  let heroVersion = $state(0);
  let stripRefreshKey = $state(0);
  let speciesVersion = $state(0);
  let photoAction = $state<"upload" | "hide" | "show" | null>(null);
  const photoBusy = $derived(photoAction !== null);
  let photoNotice = $state<{ ok: boolean; message: string } | null>(null);
  let linkBusy = $state(false);
  let rematchOpen = $state(false);
  let rematchNotice = $state("");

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

  // Refresh hero + card after an edit inside PlantPhotos (PlantPhotos already reloaded its own list).
  async function stripPhotosChanged() {
    bumpPlantPhoto(plantId);
    heroVersion += 1;
    await load();
  }

  // Refresh hero + card + PlantPhotos strip after an action from the hero bar or species re-match.
  async function heroPhotosChanged() {
    bumpPlantPhoto(plantId);
    heroVersion += 1;
    stripRefreshKey += 1;
    await load();
  }

  /** Uploads a photo straight from the hero bar and sets it as the plant's main picture in one step. */
  async function replaceMainPhoto(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    photoAction = "upload";
    photoNotice = null;
    rematchNotice = "";
    try {
      const response = await fetch(
        `/api/plants/${plantId}/photos?kind=Habit&makeMain=true`,
        { method: "POST", body: await shrinkPhoto(file) },
      );

      if (!response.ok) {
        photoNotice = {
          ok: false,
          message: plantPhotoProblem(response.status),
        };
        return;
      }

      await heroPhotosChanged();
      photoNotice = {
        ok: true,
        message: "Your photo is now this plant's main picture.",
      };
    } catch {
      photoNotice = { ok: false, message: plantPhotoProblem(0) };
    } finally {
      photoAction = null;
      input.value = "";
    }
  }

  /** Hides or brings back the online species photo when no own photo is uploaded yet. */
  async function setSpeciesPhotoHidden(hidden: boolean) {
    photoAction = hidden ? "hide" : "show";
    photoNotice = null;
    rematchNotice = "";
    try {
      const { response } = await api.PUT("/api/plants/{id}/species-photo", {
        params: { path: { id: plantId } },
        body: { hidden },
      });

      if (!response.ok) {
        photoNotice = {
          ok: false,
          message: hidden
            ? "The online photo couldn't be hidden. Please try again."
            : "The online photo couldn't be shown again. Please try again.",
        };
        return;
      }

      await heroPhotosChanged();
      photoNotice = {
        ok: true,
        message: hidden
          ? "The online species photo is hidden. Add your own photo whenever you're ready."
          : "The online species photo is showing again.",
      };
    } catch {
      photoNotice = {
        ok: false,
        message:
          "That change couldn't be saved. Please check the connection and try again.",
      };
    } finally {
      photoAction = null;
    }
  }

  const link = (choice: PickedPlant) => {
    if (choice.kind !== "species" || linkBusy) {
      return;
    }

    return attempt(async () => {
      linkBusy = true;
      rematchNotice = "";
      try {
        const { response } = await api.PUT("/api/plants/{id}/species", {
          params: { path: { id: plantId } },
          body: { speciesId: choice.id },
        });

        if (response.ok) {
          problem = "";
          rematchOpen = false;
          rematchNotice =
            "Online species details updated. Your saved botanical name and care fields were kept.";
          speciesVersion += 1;
          await heroPhotosChanged();
        } else {
          problem = "That plant couldn't be matched. Please try again.";
        }
      } finally {
        linkBusy = false;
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
        <div class="plant-page-hero stack tight">
          {#key heroVersion}
            <PlantHero
              url={card.hasPhoto ? plantPhotoUrl(plantId) : null}
              credit={card.photoCredit}
              usingSpeciesPhoto={card.usingSpeciesPhoto}
            />
          {/key}
          <div class="plant-hero-actions">
            <label class="file-link small-button">
              <Camera size={16} aria-hidden="true" />
              <span>
                {photoAction === "upload"
                  ? "Saving photo…"
                  : card.hasPhoto
                    ? "Change photo"
                    : "Add a photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                disabled={photoBusy}
                onchange={replaceMainPhoto}
              />
            </label>
            {#if card.usingSpeciesPhoto || card.speciesPhotoHidden}
              <button
                type="button"
                class="small-button"
                disabled={photoBusy}
                onclick={() =>
                  setSpeciesPhotoHidden(Boolean(card?.usingSpeciesPhoto))}
              >
                {#if card.usingSpeciesPhoto}
                  <EyeOff size={16} aria-hidden="true" />
                  {photoAction === "hide" ? "Hiding…" : "Hide wrong photo"}
                {:else}
                  <Eye size={16} aria-hidden="true" />
                  {photoAction === "show" ? "Showing…" : "Show online photo"}
                {/if}
              </button>
            {/if}
          </div>
          {#if photoNotice}
            <p
              class={photoNotice.ok ? "muted" : "problem"}
              role={photoNotice.ok ? "status" : "alert"}
              style="margin: 0"
            >
              {photoNotice.message}
            </p>
          {/if}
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
            speciesPhotoHidden={card.speciesPhotoHidden}
            refreshKey={stripRefreshKey}
            {onAsk}
            onChanged={stripPhotosChanged}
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
          <!-- Fetched again once the plant is matched or re-matched to a species from this page. -->
          {#key `${card.linkedToSpecies}-${speciesVersion}`}
            <FamilyTree
              {plantId}
              plantName={plantName(card.commonName, card.variety)}
              photoUrl={card.hasPhoto ? plantPhotoUrl(plantId) : null}
              {canManage}
              {onOpenPlant}
            />
          {/key}

          {#if rematchNotice}
            <p class="card done" role="status">{rematchNotice}</p>
          {/if}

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
          {:else if canManage}
            <details
              class="card plant-rematch"
              open={rematchOpen}
              ontoggle={(event) => {
                rematchOpen = event.currentTarget.open;
                if (rematchOpen) rematchNotice = "";
              }}
            >
              <summary>Wrong online details or species match?</summary>
              {#if rematchOpen}
                <div class="stack tight rematch-body">
                  <p class="muted" style="margin: 0">
                    If the online description, family tree or species photo is
                    for the wrong plant, search for the right species below.
                    Your saved botanical name and care fields stay as they are;
                    edit those under Change this plant's details if needed.
                  </p>
                  {#if linkBusy}
                    <p class="muted" role="status" style="margin: 0">
                      Updating online species details…
                    </p>
                  {:else}
                    <PlantSearch
                      recent={[]}
                      onPick={link}
                      speciesOnly
                      initialQuery={card.botanicalName ?? card.commonName}
                      label="Search for the right species"
                    />
                  {/if}
                </div>
              {/if}
            </details>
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

  .plant-hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  @media (max-width: 440px) {
    .plant-hero-actions {
      gap: 0.45rem;
    }

    .plant-hero-actions > :is(label.file-link, button.small-button) {
      flex: 1 1 auto;
      padding-inline: 0.7rem;
      font-size: 0.94rem;
    }
  }

  .plant-rematch summary {
    min-height: 0;
    padding-block: 0.35rem;
    font-weight: 600;
    cursor: pointer;
  }

  .rematch-body {
    margin-top: 0.75rem;
  }
</style>
