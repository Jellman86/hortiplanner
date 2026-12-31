<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Star from "@lucide/svelte/icons/star";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { aboutPhoto, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import { photoCaption } from "../../lib/batchPhotos";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
  import {
    batchPhotoUrl,
    plantOwnPhotoUrl,
    shrinkPhoto,
  } from "../../lib/photo";
  import {
    plantPhotoAlt,
    plantPhotoKindLabel,
    plantPhotoKinds,
    plantPhotoProblem,
    type PlantPhotoKind,
  } from "../../lib/plantPhotos";
  import type { Schemas } from "../../lib/types";

  // A plant's own photos (flower, foliage, the whole plant, its label), one of them its main picture, and beside
  // them the photos taken of its batches as they grew.
  let {
    plantId,
    plant,
    hasPicture,
    speciesPhotoHidden = false,
    offerAdd = true,
    refreshKey = 0,
    onAsk,
    onChanged,
  }: {
    plantId: string;
    /** The plant's name, for describing its photos. */
    plant: string;
    /** Whether the plant shows a picture at all, which with no photos of its own is the species picture. */
    hasPicture: boolean;
    /** Whether the online species fallback picture is currently hidden. */
    speciesPhotoHidden?: boolean;
    /** Whether to ask for a photo here, rather than beside the picture above, so the page never asks twice. */
    offerAdd?: boolean;
    /** Incremented when the hero control uploads a new main photo so this list reloads in step. */
    refreshKey?: number;
    /** Asks Ask Hortiplanner about a photo, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** The main picture may have changed, so the page shows it afresh. */
    onChanged: () => void | Promise<void>;
  } = $props();

  type Photo = Schemas["PlantPhotoSummary"];
  type BatchPhoto = Schemas["PlantBatchPhoto"];

  let photos = $state<Photo[]>([]);
  let fromBatches = $state<BatchPhoto[]>([]);
  let loaded = $state(false);
  let unreachable = $state(false);
  let adding = $state(false);
  let saving = $state(false);
  // Problems adding a photo show by "Add a photo"; problems with the photo open in the viewer show there.
  let addProblem = $state("");
  let viewerProblem = $state("");
  let viewerSaved = $state("");
  let viewing = $state<Photo | null>(null);
  let viewingBatch = $state<BatchPhoto | null>(null);
  let caption = $state("");
  let kind = $state<PlantPhotoKind>("Other");
  let dialog = $state<HTMLDialogElement>();
  let captionBox = $state<HTMLInputElement>();
  let heading = $state<HTMLHeadingElement>();

  let loadSeq = 0;

  /** Both lists, shown only once both have come back, so a half-loaded page never says there are no photos. */
  async function load() {
    const seq = ++loadSeq;
    const own = await api.GET("/api/plants/{id}/photos", {
      params: { path: { id: plantId } },
    });

    if (!own.response.ok) {
      throw new Error(i18n.m.work.plantPhotos.loadError);
    }

    let batches: BatchPhoto[] = [];

    if (isOn("BatchPhotos")) {
      const fromTrays = await api.GET("/api/plants/{id}/batch-photos", {
        params: { path: { id: plantId } },
      });
      batches = fromTrays.response.ok ? (fromTrays.data ?? []) : [];
    }

    if (seq !== loadSeq) {
      return;
    }

    photos = own.data ?? [];
    fromBatches = batches;
    loaded = true;
    unreachable = false;
  }

  async function retry() {
    try {
      await load();
    } catch {
      // Photos aren't kept offline. Everything else on the page still works.
      unreachable = true;
    }
  }

  onMount(retry);

  let seenRefresh = $state(0);
  $effect(() => {
    if (refreshKey > seenRefresh) {
      seenRefresh = refreshKey;
      void retry();
    }
  });

  /** Shows the page afresh after a change that has already been saved, so a slow signal can't make it look unsaved. */
  async function refresh() {
    try {
      await load();
      await onChanged();
    } catch {
      // What was saved stays saved; the page catches up next time it's opened.
    }
  }

  function open() {
    viewerProblem = "";
    viewerSaved = "";
    if (!dialog?.open) dialog?.showModal();
  }

  function view(photo: Photo, forCaption = false) {
    viewingBatch = null;
    viewing = photo;
    caption = photo.caption ?? "";
    kind = photo.kind;
    open();
    // Looking at a photo shouldn't raise the keyboard over it; only a photo just added goes to its caption.
    if (forCaption) setTimeout(() => captionBox?.focus());
  }

  function viewBatch(photo: BatchPhoto) {
    viewing = null;
    viewingBatch = photo;
    open();
  }

  function close() {
    dialog?.close();
  }

  async function add(event: Event, chosen: PlantPhotoKind) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    adding = true;
    addProblem = "";
    let saved: Photo | null = null;

    try {
      const response = await fetch(
        `/api/plants/${plantId}/photos?kind=${chosen}`,
        { method: "POST", body: await shrinkPhoto(file) },
      );

      if (!response.ok) {
        addProblem = plantPhotoProblem(response.status);
        return;
      }

      saved = (await response.json()) as Photo;
    } catch {
      addProblem = plantPhotoProblem(0);
      return;
    } finally {
      adding = false;
      input.value = "";
    }

    await refresh();
    // Straight to the new photo, so a caption can be added while it's in mind.
    view(photos.find((photo) => photo.id === saved.id) ?? saved, true);
  }

  const dirtyCaption = $derived(
    Boolean(
      viewing &&
      ((caption.trim() || null) !== (viewing.caption ?? null) ||
        kind !== viewing.kind),
    ),
  );

  async function saveCaptionAndKind(): Promise<boolean> {
    if (!viewing) {
      return false;
    }

    saving = true;
    viewerSaved = "";

    try {
      const { data, response } = await api.PUT("/api/plant-photos/{id}", {
        params: { path: { id: viewing.id } },
        body: { kind, caption: caption.trim() || null },
      });

      if (!response.ok || !data) {
        viewerProblem = i18n.m.work.plantPhotos.captionSaveFailed;
        return false;
      }

      viewerProblem = "";
      viewing = data;
      viewerSaved = i18n.m.work.plantPhotos.captionSaved;
      await refresh();
      return true;
    } catch {
      viewerProblem = i18n.m.work.plantPhotos.captionSaveOffline;
      return false;
    } finally {
      saving = false;
    }
  }

  async function describe(event: SubmitEvent) {
    event.preventDefault();
    await saveCaptionAndKind();
  }

  async function closeViewer() {
    if (dirtyCaption && !saving) {
      const savedOk = await saveCaptionAndKind();
      if (!savedOk) return;
    }
    close();
  }

  async function makeMain(photo: Photo) {
    try {
      const { response } = await api.PUT("/api/plant-photos/{id}/main", {
        params: { path: { id: photo.id } },
      });

      if (!response.ok) {
        viewerProblem = i18n.m.work.plantPhotos.makeMainFailed;
        return;
      }
    } catch {
      viewerProblem = i18n.m.work.plantPhotos.makeMainOffline;
      return;
    }

    viewerProblem = "";
    viewing = { ...photo, isMain: true };
    await refresh();
  }

  function removeQuestion(photo: Photo) {
    if (photos.length === 1) {
      return i18n.m.work.plantPhotos.removeOnlyConfirm;
    }

    return photo.isMain
      ? i18n.m.work.plantPhotos.removeMainConfirm
      : i18n.m.work.plantPhotos.removeConfirm;
  }

  async function remove(photo: Photo) {
    if (!confirm(removeQuestion(photo))) {
      return;
    }

    try {
      const response = await fetch(`/api/plant-photos/${photo.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        viewerProblem = i18n.m.work.plantPhotos.removeFailed;
        return;
      }
    } catch {
      viewerProblem = i18n.m.work.plantPhotos.removeOffline;
      return;
    }

    close();
    // Its thumbnail has gone, so focus goes back to the top of the photos rather than nowhere.
    heading?.focus();
    await refresh();
  }
</script>

<section class="stack plant-photos">
  <h2 bind:this={heading} tabindex="-1">{i18n.m.work.plantPhotos.heading}</h2>

  {#if unreachable}
    <p class="note-empty muted">{i18n.m.work.plantPhotos.offlineNotice}</p>
    <button class="secondary" onclick={retry}>
      <RefreshCw size={18} aria-hidden="true" />
      {i18n.m.common.tryAgain}
    </button>
  {:else if loaded && photos.length === 0}
    <p class="note-empty muted">
      {#if speciesPhotoHidden}
        {i18n.m.work.plantPhotos.emptyHidden}
      {:else if hasPicture}
        {i18n.m.work.plantPhotos.emptyUsingOnline}
      {:else}
        {i18n.m.work.plantPhotos.emptyNone}
      {/if}
    </p>
  {/if}

  {#if photos.length > 0}
    <ol
      class="photo-strip"
      aria-label={i18n.t(i18n.m.work.plantPhotos.stripAria, { plant })}
    >
      {#each photos as photo (photo.id)}
        <li>
          <button class="photo-strip-item" onclick={() => view(photo)}>
            <img
              src={plantOwnPhotoUrl(photo.id, "Small")}
              alt={plantPhotoAlt(photo, plant)}
              loading="lazy"
            />
            <span>
              {photo.isMain
                ? i18n.t(i18n.m.work.plantPhotos.mainPictureBadge, {
                    kind: plantPhotoKindLabel(photo.kind),
                  })
                : plantPhotoKindLabel(photo.kind)}
            </span>
            {#if photo.caption}<span class="muted photo-caption">
                {photo.caption}
              </span>{/if}
          </button>
        </li>
      {/each}
    </ol>
  {/if}

  {#if !unreachable && offerAdd}
    <fieldset class="stack tight batch-photo-add">
      <legend class="field-label">{i18n.m.work.plantPhotos.addLegend}</legend>
      <!-- Small buttons, one tap each: what kind of photo it is goes with it. -->
      <div class="photo-choices">
        {#each plantPhotoKinds as choice (choice.kind)}
          <label class="photo-choice" aria-disabled={adding}>
            <Camera size={18} aria-hidden="true" />
            <span>{choice.label}</span>
            <input
              type="file"
              accept="image/*"
              disabled={adding}
              onchange={(event) => add(event, choice.kind)}
            />
          </label>
        {/each}
      </div>
      {#if adding}<p class="muted" role="status">
          {i18n.m.work.plantPhotos.saving}
        </p>{/if}
    </fieldset>
  {/if}
  {#if addProblem}<p class="problem" role="alert">{addProblem}</p>{/if}
</section>

<!-- Shown only when there are some: they are added from a tray, so an empty section here would invite nothing. -->
{#if isOn("BatchPhotos") && !unreachable && fromBatches.length > 0}
  <section class="stack plant-photos">
    <h2>{i18n.m.work.plantPhotos.fromBatchesHeading}</h2>
    <ol
      class="photo-strip"
      aria-label={i18n.t(i18n.m.work.plantPhotos.fromBatchesAria, { plant })}
    >
      {#each fromBatches as photo (photo.id)}
        <li>
          <button class="photo-strip-item" onclick={() => viewBatch(photo)}>
            <img
              src={batchPhotoUrl(photo.id, "Small")}
              alt={i18n.t(i18n.m.work.plantPhotos.batchPhotoAlt, {
                plant,
                code: photo.traceabilityCode,
              })}
              loading="lazy"
            />
            <span>
              {photo.stage
                ? i18n.t(i18n.m.work.plantPhotos.batchLabelWithStage, {
                    code: photo.traceabilityCode,
                    stage: photoCaption({
                      kind: "Growing",
                      stage: photo.stage,
                    }),
                  })
                : i18n.t(i18n.m.work.plantPhotos.batchLabel, {
                    code: photo.traceabilityCode,
                  })}
            </span>
          </button>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<dialog
  class="photo-viewer"
  bind:this={dialog}
  onclose={() => {
    viewing = null;
    viewingBatch = null;
    viewerProblem = "";
    viewerSaved = "";
  }}
  aria-label={i18n.t(i18n.m.work.plantPhotos.dialogAria, { plant })}
>
  {#if viewing}
    {@const photo = viewing}
    <img src="/api/plant-photos/{photo.id}" alt={plantPhotoAlt(photo, plant)} />
    <form class="stack tight" onsubmit={describe}>
      <label>
        {i18n.m.work.plantPhotos.captionLabel}
        <input bind:this={captionBox} bind:value={caption} maxlength="200" />
      </label>
      <label>
        {i18n.m.work.plantPhotos.kindLabel}
        <select bind:value={kind}>
          {#each plantPhotoKinds as choice (choice.kind)}
            <option value={choice.kind}>{choice.label}</option>
          {/each}
        </select>
      </label>
      <button type="submit" disabled={saving}>
        {i18n.m.work.plantPhotos.saveCaptionButton}
      </button>
      {#if viewerSaved}<p class="muted" role="status">{viewerSaved}</p>{/if}
    </form>
    {#if photo.isMain}
      <p class="muted">{i18n.m.work.plantPhotos.isMainNotice}</p>
    {/if}
    <div class="row photo-viewer-actions">
      <!-- svelte-ignore a11y_autofocus -->
      <button
        type="button"
        class="secondary"
        disabled={saving}
        onclick={() => void closeViewer()}
        autofocus
      >
        {i18n.m.common.close}
      </button>
      {#if !photo.isMain}
        <button class="secondary" onclick={() => makeMain(photo)}>
          <Star size={18} aria-hidden="true" />
          {i18n.m.work.plantPhotos.useAsMain}
        </button>
      {/if}
      <AskAboutButton
        about={aboutPhoto(plant, {
          plantId,
          plantPhotoId: photo.id,
          photoUrl: `/api/plant-photos/${photo.id}`,
        })}
        askable={photo.canBeAsked}
        {onAsk}
        before={close}
      />
      {#if photo.canRemove}
        <button class="secondary destructive" onclick={() => remove(photo)}>
          <Trash2 size={18} aria-hidden="true" />
          {i18n.m.work.plantPhotos.removeButton}
        </button>
      {/if}
    </div>
    {#if viewerProblem}<p class="problem" role="alert">{viewerProblem}</p>{/if}
  {:else if viewingBatch}
    {@const photo = viewingBatch}
    <img
      src="/api/batch-photos/{photo.id}"
      alt={i18n.t(i18n.m.work.plantPhotos.batchPhotoAlt, {
        plant,
        code: photo.traceabilityCode,
      })}
    />
    <p>
      <strong>
        {i18n.t(i18n.m.work.plantPhotos.batchLabel, {
          code: photo.traceabilityCode,
        })}
      </strong>
    </p>
    <div class="row">
      <!-- svelte-ignore a11y_autofocus -->
      <button class="secondary" onclick={close} autofocus>
        {i18n.m.common.close}
      </button>
      <AskAboutButton
        about={aboutPhoto(plant, {
          plantId,
          photoId: photo.id,
          photoUrl: `/api/batch-photos/${photo.id}`,
        })}
        askable={photo.canBeAsked}
        {onAsk}
        before={close}
      />
    </div>
  {/if}
</dialog>

<style>
  .photo-viewer-actions {
    margin-top: 0.75rem;
  }
</style>
