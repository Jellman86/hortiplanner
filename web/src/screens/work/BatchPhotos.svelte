<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import RotateCw from "@lucide/svelte/icons/rotate-cw";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api, sessionEnded } from "../../api/client";
  import {
    pendingPhotoHeading,
    photoCaption,
    photoKinds,
    type BatchPhotoKind,
  } from "../../lib/batchPhotos";
  import { i18n } from "../../lib/i18n";
  import {
    addPendingPhoto,
    getPendingPhoto,
    pendingPhotosFor,
    removePendingPhoto,
    updatePendingPhoto,
  } from "../../lib/pendingPhotos.svelte";
  import { batchPhotoUrl, shrinkPhoto } from "../../lib/photo";
  import { activeOwner } from "../../lib/queue";
  import { photoTimeoutMs, withTimeout } from "../../lib/timeout";
  import { aboutPhoto, type AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";
  import type { Schemas } from "../../lib/types";

  // A batch's photos as a strip, oldest first, each with the day of the batch and the stage it had reached.
  // The kinds offered can be added; a wrong photo can be removed by whoever took it, or the owner.
  let {
    batchId,
    containerId = null,
    kinds = [],
    emptyText = null,
    of,
    askWith = {},
    onAsk,
    onAdded,
    onRemoved,
  }: {
    batchId: string;
    containerId?: string | null;
    kinds?: BatchPhotoKind[];
    /** Said when the batch has no photos; without it, nothing is shown. */
    emptyText?: string | null;
    /** What the photos are of, such as the plant's name, for "About a photo of …". */
    of?: string;
    /** What else goes with a question about one of the photos, such as its tray. */
    askWith?: Omit<AskAbout, "title" | "kind">;
    /** Asks Ask Hortiplanner about a photo, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
    /** A photo was just saved, with its id. */
    onAdded?: (photoId: string) => void;
    /** A photo was just removed, with its id. */
    onRemoved?: (photoId: string) => void;
  } = $props();

  type Photo = Schemas["BatchPhotoSummary"];

  let photos = $state<Photo[]>([]);
  let viewing = $state<Photo | null>(null);
  let loaded = $state(false);
  let problem = $state("");
  let dialog = $state<HTMLDialogElement>();

  const owner = activeOwner();
  const subjectOf = $derived(of ?? i18n.m.tray.photos.thisBatch);
  const pendingList = $derived(pendingPhotosFor(batchId, owner, containerId));
  const uploadingAny = $derived(pendingList.some((item) => item.uploading));
  const choices = $derived(
    photoKinds.filter((choice) => kinds.includes(choice.kind)),
  );

  async function load() {
    const { data, response } = await api.GET("/api/batches/{id}/photos", {
      params: { path: { id: batchId } },
    });
    if (!response.ok || !data) {
      problem = i18n.m.tray.photos.loadFailed;
      return;
    }
    photos = data;
    loaded = true;
  }

  onMount(async () => {
    try {
      await load();
    } catch {
      // Photos aren't kept offline. Everything else on the screen still works.
    }
  });

  async function uploadPending(id: string) {
    const current = getPendingPhoto(id);
    if (!current || current.uploading) {
      return;
    }

    updatePendingPhoto(id, { uploading: true, problem: "" });
    problem = "";

    try {
      const at = current.containerId
        ? `&containerId=${current.containerId}`
        : "";
      const response = await withTimeout(photoTimeoutMs, (signal) =>
        fetch(
          `/api/batches/${current.batchId}/photos?kind=${current.kind}${at}`,
          {
            method: "POST",
            headers: current.owner
              ? { "X-Expected-Actor": current.owner }
              : undefined,
            body: current.blob,
            signal,
          },
        ),
      );

      let problemCode: string | null = null;
      if (response.status === 409) {
        try {
          const body = (await response.json()) as { problem?: string };
          problemCode = body.problem ?? null;
        } catch {
          problemCode = null;
        }
      }

      if (response.ok) {
        const saved = (await response.json()) as { id: string };
        removePendingPhoto(id);
        onAdded?.(saved.id);
        await load().catch(() => {});
      } else if (response.status === 401 || problemCode === "actor_mismatch") {
        updatePendingPhoto(id, {
          uploading: false,
          problem: i18n.m.tray.photos.signedOutSave,
        });
        window.dispatchEvent(new Event(sessionEnded));
      } else if (response.status === 413 || response.status === 415) {
        removePendingPhoto(id);
        problem = i18n.m.tray.photos.smallerFile;
      } else if (response.status >= 500 || response.status === 408) {
        updatePendingPhoto(id, {
          uploading: false,
          problem: i18n.m.tray.photos.saveOfflineKeepOpen,
        });
      } else {
        updatePendingPhoto(id, {
          uploading: false,
          problem: i18n.m.tray.photos.saveRetry,
        });
      }
    } catch {
      updatePendingPhoto(id, {
        uploading: false,
        problem: i18n.m.tray.photos.saveOfflineKeepOpen,
      });
    }
  }

  async function add(event: Event, kind: BatchPhotoKind) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    problem = "";
    let addedId: string;
    try {
      const blob = await shrinkPhoto(file);
      addedId = addPendingPhoto({
        owner,
        batchId,
        containerId,
        trayLabel: askWith.trayLabel ?? null,
        kind,
        blob,
      }).id;
    } catch {
      problem = i18n.m.tray.photos.readFailed;
      return;
    } finally {
      input.value = "";
    }

    await uploadPending(addedId);
  }

  function discardPending(id: string) {
    removePendingPhoto(id);
    problem = "";
  }

  function view(photo: Photo) {
    viewing = photo;
    dialog?.showModal();
  }

  function close() {
    dialog?.close();
    viewing = null;
  }

  async function remove(photo: Photo) {
    if (!confirm(i18n.m.tray.photos.removeConfirm)) {
      return;
    }

    try {
      const response = await fetch(`/api/batch-photos/${photo.id}`, {
        method: "DELETE",
      });
      problem = response.ok ? "" : i18n.m.tray.photos.removeFailed;

      if (response.ok) {
        onRemoved?.(photo.id);
      }

      close();
      await load();
    } catch {
      problem = i18n.m.tray.photos.removeOffline;
    }
  }
</script>

{#if loaded && photos.length === 0 && emptyText}
  <p class="note-empty muted">{emptyText}</p>
{/if}
{#if photos.length > 0}
  <ol class="photo-strip" aria-label={i18n.m.tray.photos.stripAria}>
    {#each photos as photo (photo.id)}
      <li>
        <button class="photo-strip-item" onclick={() => view(photo)}>
          <img src={batchPhotoUrl(photo.id, "Small")} alt="" loading="lazy" />
          <span>{photoCaption(photo)}</span>
        </button>
      </li>
    {/each}
  </ol>
{/if}

<dialog
  class="photo-viewer"
  bind:this={dialog}
  onclose={() => (viewing = null)}
  aria-label={i18n.m.tray.photos.dialogAria}
>
  {#if viewing}
    <img src="/api/batch-photos/{viewing.id}" alt={photoCaption(viewing)} />
    <p><strong>{photoCaption(viewing)}</strong></p>
    <div class="row">
      <button class="secondary" onclick={close}>{i18n.m.common.close}</button>
      <AskAboutButton
        about={aboutPhoto(subjectOf, {
          ...askWith,
          photoId: viewing.id,
          photoUrl: `/api/batch-photos/${viewing.id}`,
        })}
        askable={viewing.canBeAsked}
        {onAsk}
        before={close}
      />
      {#if viewing.canRemove}
        <button class="secondary danger" onclick={() => remove(viewing!)}>
          {i18n.m.tray.photos.removeButton}
        </button>
      {/if}
    </div>
  {/if}
</dialog>

{#each pendingList as item (item.id)}
  <div class="card pending-photo stack tight">
    <div class="pending-photo-head">
      <img class="pending-photo-thumb" src={item.previewUrl} alt="" />
      <div class="stack tight">
        <strong>{pendingPhotoHeading(item.kind)}</strong>
        {#if item.uploading}
          <p class="muted" role="status">{i18n.m.tray.photos.saving}</p>
        {:else if item.problem}
          <p class="problem" role="alert">{item.problem}</p>
        {/if}
      </div>
    </div>
    <div class="row">
      <button
        type="button"
        disabled={item.uploading}
        onclick={() => void uploadPending(item.id)}
      >
        <RotateCw size={16} aria-hidden="true" />
        {i18n.m.common.tryAgain}
      </button>
      <button
        type="button"
        class="secondary"
        disabled={item.uploading}
        onclick={() => discardPending(item.id)}
      >
        <Trash2 size={16} aria-hidden="true" />
        {i18n.m.tray.photos.discardPhoto}
      </button>
    </div>
  </div>
{/each}

{#if choices.length > 0}
  <fieldset class="stack tight batch-photo-add">
    <legend class="field-label">{i18n.m.tray.photos.addLegend}</legend>
    <div class="card-grid">
      {#each choices as choice (choice.kind)}
        <label class="photo-choice" aria-disabled={uploadingAny}>
          <span class="plant-thumb placeholder"><Camera size={22} /></span>
          <span>{choice.label}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploadingAny}
            onchange={(event) => add(event, choice.kind)}
          />
        </label>
      {/each}
    </div>
  </fieldset>
{/if}
{#if problem}<p class="problem" role="alert">{problem}</p>{/if}

<style>
  .pending-photo-head {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .pending-photo-thumb {
    width: 4rem;
    height: 4rem;
    flex: none;
    object-fit: cover;
    border-radius: 0.4rem;
    border: 1px solid var(--line);
    background: var(--surface);
  }
</style>
