<script lang="ts">
  import { describePage } from "../../lib/pageContext.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Camera from "@lucide/svelte/icons/camera";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Eye from "@lucide/svelte/icons/eye";
  import EyeOff from "@lucide/svelte/icons/eye-off";
  import Sprout from "@lucide/svelte/icons/sprout";
  import type { Snippet } from "svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import { aboutPlant, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import { isOn } from "../../lib/features.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { formatDateWithYear, i18n } from "../../lib/i18n";
  import { bumpPlantPhoto, plantPhotoUrl, shrinkPhoto } from "../../lib/photo";
  import { plantPhotoProblem } from "../../lib/plantPhotos";
  import { plantCategoryWord } from "../../lib/plantCreation";
  import { stageLabel, type ProductionRow } from "../../lib/production";
  import { lineAmount } from "../../lib/sowing";
  import {
    evaluateSeedPassport,
    promptForSeedPassport,
  } from "../../lib/seedPassport";
  import { formatSeedRemaining, type SeedStockItem } from "../../lib/seedStock";
  import {
    hardinessWords,
    hasFullBotanicalName,
    plantName,
    type BatchPrefill,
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
    backLabel,
    onBack,
    onAsk,
    onOpenPlant,
    onOpenTray,
    onStartBatch,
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
    /** Opens a tray currently growing this plant. */
    onOpenTray?: (labelCode: string) => void;
    /** Starts a new batch of this plant. */
    onStartBatch?: (prefill?: BatchPrefill) => void;
    actions?: Snippet;
  } = $props();
  const resolvedBackLabel = $derived(backLabel ?? i18n.m.common.back);

  let card = $state<Schemas["PlantCardResponse"] | null>(null);
  let seedInStock = $state<SeedStockItem[]>([]);
  let seedStockFailed = $state(false);
  let growingTrays = $state<ProductionRow[]>([]);
  let productionFailed = $state(false);
  let prodLoadSeq = 0;
  let speciesPhotoBtn = $state<HTMLButtonElement | null>(null);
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

  const loader = createLoader(i18n.m.work.plantCard.loadFailed);

  async function loadProduction() {
    if (embedded) return;
    const seq = ++prodLoadSeq;
    try {
      const prodRes = await api.GET("/api/production");
      if (seq !== prodLoadSeq) return;
      if (prodRes.response.ok && prodRes.data) {
        growingTrays = prodRes.data.filter((row) => row.plantId === plantId);
        productionFailed = false;
      } else {
        growingTrays = [];
        productionFailed = true;
      }
    } catch {
      if (seq !== prodLoadSeq) return;
      growingTrays = [];
      productionFailed = true;
    }
  }

  async function load(reset = false) {
    if (!embedded) {
      void loadProduction();
    }
    await loader.run(
      async () => {
        const [cardRes, stockRes] = await Promise.all([
          api.GET("/api/plants/{id}/card", {
            params: { path: { id: plantId } },
          }),
          api.GET("/api/seed-stock", {
            params: { query: { plantId } },
          }),
        ]);
        card = expectLoaded(cardRes, i18n.m.work.plantCard.loadFailed);
        seedInStock = stockRes.response.ok ? (stockRes.data ?? []) : [];
        seedStockFailed = !stockRes.response.ok;
      },
      { failedMessage: i18n.m.work.plantCard.loadFailed, reset },
    );
  }

  onMount(() => void load());

  const seedPassportFact = $derived.by(() => {
    if (!card || !isOn("Passports")) {
      return null;
    }

    const requirement = evaluateSeedPassport(
      card.botanicalName,
      card.commonName,
    );
    if (requirement === "Required") {
      return i18n.m.work.plantCard.seedPassportRequired;
    }

    if (
      promptForSeedPassport(card.botanicalName, card.commonName) ||
      requirement === "NeedsReview"
    ) {
      return i18n.m.work.plantCard.seedPassportReview;
    }

    return i18n.m.work.plantCard.seedPassportNotSeed;
  });

  type PlantFactKey =
    | "family"
    | "nativeToUk"
    | "category"
    | "position"
    | "watering"
    | "hardiness"
    | "xylellaHost"
    | "ukPlantPassport"
    | "protectedVariety";

  const facts = $derived.by(() => {
    if (!card) return [];
    const m = i18n.m.work.plantCard;
    const rows: {
      key: PlantFactKey;
      name: string;
      value: string | null | undefined;
    }[] = [
      { key: "family", name: m.facts.family, value: card.family },
      {
        key: "nativeToUk",
        name: m.facts.nativeToUk,
        value: nativeWords(card.nativeToUk),
      },
      {
        key: "category",
        name: m.facts.category,
        value: card.category && plantCategoryWord(card.category),
      },
      { key: "position", name: m.facts.position, value: card.position },
      { key: "watering", name: m.facts.watering, value: card.watering },
      {
        key: "hardiness",
        name: m.facts.hardiness,
        value: hardinessWords(card.hardiness),
      },
      {
        key: "xylellaHost",
        name: m.facts.xylellaHost,
        value: !isOn("Passports")
          ? null
          : card.xylellaHost === true
            ? i18n.m.common.yes
            : card.xylellaHost === false
              ? i18n.m.common.no
              : m.xylellaNotMarked,
      },
      {
        key: "ukPlantPassport",
        name: m.facts.ukPlantPassport,
        value: seedPassportFact,
      },
      {
        key: "protectedVariety",
        name: m.facts.protectedVariety,
        value: card.protectedVariety ? i18n.m.common.yes : null,
      },
    ];
    return rows.filter(
      (row): row is { key: PlantFactKey; name: string; value: string } =>
        Boolean(row.value),
    );
  });

  function nativeWords(native: boolean | null | undefined) {
    return native === true
      ? i18n.m.work.plantCard.nativeYes
      : native === false
        ? i18n.m.work.plantCard.nativeNo
        : null;
  }

  function when(date: string) {
    return formatDateWithYear(date, i18n.locale);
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
          problem = i18n.m.work.plantCard.noteEmptyError;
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
        message: i18n.m.work.plantCard.photoNowMain,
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
            ? i18n.m.work.plantCard.hideOnlineFailed
            : i18n.m.work.plantCard.showOnlineFailed,
        };
        return;
      }

      await heroPhotosChanged();
      photoNotice = {
        ok: true,
        message: hidden
          ? i18n.m.work.plantCard.onlinePhotoHidden
          : i18n.m.work.plantCard.onlinePhotoShowing,
      };
      void tick().then(() => speciesPhotoBtn?.focus());
    } catch {
      photoNotice = {
        ok: false,
        message: i18n.m.work.plantCard.photoChangeOffline,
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
          rematchNotice = i18n.m.work.plantCard.speciesUpdated;
          speciesVersion += 1;
          await heroPhotosChanged();
        } else {
          problem = i18n.m.work.plantCard.matchFailed;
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

{#snippet growingTray(tray: ProductionRow)}
  <span class="crop-tray-names">
    <span class="crop-tray-main">
      <strong>{tray.labelCode}</strong>
      <span>{lineAmount(tray)}</span>
      <span class="crop-tray-stage">{stageLabel(tray.stage)}</span>
    </span>
    {#if tray.locationName}
      <span class="crop-tray-about">{tray.locationName}</span>
    {/if}
  </span>
{/snippet}

<svelte:element
  this={embedded ? "div" : "main"}
  class={embedded ? "stack" : undefined}
>
  {#if !embedded}
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        {resolvedBackLabel}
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

    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if card.lookupUnavailable}
      <p class="muted">{i18n.m.work.plantCard.lookupUnavailable}</p>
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
            <!-- With no picture at all, Photos below asks for one and what kind it is, so it isn't asked for twice. -->
            {#if card.hasPhoto || card.speciesPhotoHidden || photoAction === "upload"}
              <label class="file-link small-button">
                <Camera size={16} aria-hidden="true" />
                <span>
                  {photoAction === "upload"
                    ? i18n.m.work.plantCard.savingPhoto
                    : card.hasPhoto
                      ? i18n.m.work.plantCard.changePhoto
                      : i18n.m.work.plantCard.addPhoto}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={photoBusy}
                  onchange={replaceMainPhoto}
                />
              </label>
            {/if}
            {#if card.usingSpeciesPhoto || card.speciesPhotoHidden}
              <button
                bind:this={speciesPhotoBtn}
                type="button"
                class="small-button"
                disabled={photoBusy}
                onclick={() =>
                  setSpeciesPhotoHidden(Boolean(card?.usingSpeciesPhoto))}
              >
                {#if card.usingSpeciesPhoto}
                  <EyeOff size={16} aria-hidden="true" />
                  {photoAction === "hide"
                    ? i18n.m.work.plantCard.hidingPhoto
                    : i18n.m.work.plantCard.hideWrongPhoto}
                {:else}
                  <Eye size={16} aria-hidden="true" />
                  {photoAction === "show"
                    ? i18n.m.work.plantCard.showingPhoto
                    : i18n.m.work.plantCard.showOnlinePhoto}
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
          <!-- What people open a plant to do comes before what it's like, so it's in reach without scrolling. -->
          <div class="row plant-start">
            {#if !embedded && onStartBatch && card.category !== "Sundry"}
              <button
                type="button"
                onclick={() =>
                  onStartBatch({
                    plantId: card!.id,
                    supplierId: "",
                    quantity: 0,
                    description: plantName(card!.commonName, card!.variety),
                    source: "SeedLot",
                  })}
              >
                <Sprout size={16} aria-hidden="true" />
                {i18n.m.work.plantCard.startBatch}
              </button>
            {/if}
            <AskAboutButton about={subject!} {onAsk} />
          </div>

          {#if facts.length > 0}
            <dl class="facts card">
              {#each facts as fact (fact.key)}
                {#if fact.key === "xylellaHost"}
                  <dt class="fact-with-help">
                    <span>{fact.name}</span>
                    <HelpTip
                      topic={i18n.m.work.plantCard.helpTopics.xylellaHost}
                      text={helpCopy.terms.xylellaHost}
                    />
                  </dt>
                {:else if fact.key === "ukPlantPassport"}
                  <dt class="fact-with-help fact-sentence">
                    <span>{fact.name}</span>
                    <HelpTip
                      topic={i18n.m.work.plantCard.helpTopics.ukPlantPassport}
                      text={helpCopy.terms.seedPassportRule}
                    />
                  </dt>
                {:else if fact.key === "protectedVariety"}
                  <dt class="fact-with-help">
                    <span>{fact.name}</span>
                    <HelpTip
                      topic={i18n.m.work.plantCard.helpTopics.protectedVariety}
                      text={helpCopy.terms.protectedVariety}
                    />
                  </dt>
                {:else}
                  <dt>{fact.name}</dt>
                {/if}
                <dd class:fact-sentence={fact.key === "ukPlantPassport"}>
                  {fact.value}
                </dd>
              {/each}
            </dl>
          {/if}

          {#if !embedded}
            {#if productionFailed}
              <LoadError
                message={i18n.m.work.plantCard.productionLoadFailed}
                onRetry={() => void loadProduction()}
              />
            {:else if growingTrays.length > 0}
              <div class="card stack tight">
                <strong>
                  {i18n.plural(
                    i18n.m.work.plantCard.growingNowCount,
                    growingTrays.length,
                  )}
                </strong>
                <ul class="crop-trays">
                  {#each growingTrays.slice(0, 6) as tray (`${tray.containerId}/${tray.batchId}`)}
                    <li>
                      {#if onOpenTray}
                        <button
                          type="button"
                          class="crop-tray"
                          onclick={() => onOpenTray(tray.labelCode)}
                        >
                          {@render growingTray(tray)}
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      {:else}
                        {@render growingTray(tray)}
                      {/if}
                    </li>
                  {/each}
                </ul>
              </div>
            {/if}
          {/if}

          {#if seedStockFailed}
            <LoadError
              message={i18n.m.work.plantCard.seedStockLoadFailed}
              onRetry={() => void load()}
            />
          {:else if seedInStock.length > 0}
            <div class="card stack tight">
              <strong>{i18n.m.work.plantCard.inSeedStore}</strong>
              {#each seedInStock as stock (stock.id)}
                <p class="muted" style="margin: 0">
                  {[
                    formatSeedRemaining(
                      stock.remainingAmount,
                      stock.unit,
                      stock.remainingUncertain,
                    ),
                    stock.locationName,
                    stock.supplierName,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              {/each}
            </div>
          {/if}

          <div class="plant-actions">
            {@render actions?.()}
          </div>
        </div>

        <div class="plant-page-photos">
          <PlantPhotos
            {plantId}
            plant={plantName(card.commonName, card.variety)}
            hasPicture={card.hasPhoto}
            speciesPhotoHidden={card.speciesPhotoHidden}
            offerAdd={card.hasPhoto || !card.speciesPhotoHidden}
            refreshKey={stripRefreshKey}
            {onAsk}
            onChanged={stripPhotosChanged}
          />
        </div>
      </div>

      <div class="plant-page-notes">
        <div class="plant-page-read">
          <section class="stack">
            <h2>{i18n.m.work.plantCard.growingNotesHeading}</h2>
            <form class="card note-form" onsubmit={addNote}>
              <label>
                {i18n.m.work.plantCard.addGrowingNoteLabel}
                <textarea bind:value={note} rows="3" required></textarea>
              </label>
              <button type="submit" disabled={busy}>
                {i18n.m.work.plantCard.addNoteButton}
              </button>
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
                {i18n.m.work.plantCard.noNotesYet}
              </p>
            {/each}
          </section>

          {#if card.description}
            <ArticleSection
              title={i18n.m.work.plantCard.aboutThisPlant}
              article={card.description}
            />
          {/if}
          {#if card.growing}
            <ArticleSection
              title={i18n.m.work.plantCard.growingIt}
              article={card.growing}
            />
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
                  ? i18n.m.work.plantCard.matchSpecificSpecies
                  : i18n.m.work.plantCard.findPlantDetails}
              </h2>
              {#if needsSpeciesUpgrade}
                <p class="muted">
                  {i18n.m.work.plantCard.genusUpgradeHint}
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
                label={i18n.m.work.plantCard.searchForThisPlant}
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
              <summary>{i18n.m.work.plantCard.wrongOnlineDetails}</summary>
              {#if rematchOpen}
                <div class="stack tight rematch-body">
                  <p class="muted" style="margin: 0">
                    {i18n.m.work.plantCard.rematchHint}
                  </p>
                  {#if linkBusy}
                    <p class="muted" role="status" style="margin: 0">
                      {i18n.m.work.plantCard.updatingSpecies}
                    </p>
                  {:else}
                    <PlantSearch
                      recent={[]}
                      onPick={link}
                      speciesOnly
                      initialQuery={card.botanicalName ?? card.commonName}
                      label={i18n.m.work.plantCard.searchRightSpecies}
                    />
                  {/if}
                </div>
              {/if}
            </details>
          {/if}
        </div>
      </div>
    </div>
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else if problem}
    <p class="problem" role="alert">{problem}</p>
  {:else}
    <Loading text={i18n.m.work.plantCard.opening} />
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

  .plant-hero-actions:not(:has(> *)),
  .plant-start:not(:has(> *)) {
    display: none;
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
