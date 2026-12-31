<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import { Trash2 } from "@lucide/svelte";
  import { i18n } from "../../lib/i18n";
  import { cataloguePhotoUrl, shrinkPhoto } from "../../lib/photo";
  import type { AskAbout } from "../../lib/assistant.svelte";
  import AskAboutButton from "../AskAboutButton.svelte";

  let {
    entry,
    id,
    photoIds,
    gallery = false,
    adding = true,
    canRemove,
    onChanged,
    onProblem,
    askAbout,
    askable = [],
    onAsk,
  }: {
    entry: "PotSize" | "Location";
    id: string;
    photoIds: string[];
    /** Large photos in a grid, for a page about the place, rather than small ones in a row. */
    gallery?: boolean;
    /** False where the button for adding one is kept somewhere else, such as under More. */
    adding?: boolean;
    canRemove: boolean;
    onChanged: () => Promise<void>;
    onProblem: (message: string) => void;
    /** What a question about one of the photos is, for a place's photos; pot sizes have none. */
    askAbout?: (photoId: string) => AskAbout;
    /** The photos small enough to hand to Ask Hortiplanner. */
    askable?: string[];
    /** Asks Ask Hortiplanner about a photo, when this person can ask. */
    onAsk?: (about: AskAbout) => void;
  } = $props();

  let busy = $state(false);

  async function add(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    busy = true;

    try {
      const response = await fetch(`/api/catalogue-photos/${entry}/${id}`, {
        method: "POST",
        body: await shrinkPhoto(file),
      });

      input.value = "";

      if (response.ok) {
        await onChanged();
      } else {
        onProblem(i18n.m.production.entryPhotos.saveFailed);
      }
    } catch {
      onProblem(i18n.m.common.offline);
    } finally {
      busy = false;
    }
  }

  async function remove(photoId: string) {
    if (!confirm(i18n.m.production.entryPhotos.confirmRemove)) {
      return;
    }

    try {
      const response = await fetch(`/api/catalogue-photos/${photoId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await onChanged();
      } else {
        onProblem(i18n.m.production.entryPhotos.removeFailed);
      }
    } catch {
      onProblem(i18n.m.common.offline);
    }
  }
</script>

<div class="entry-photos" class:gallery>
  {#each photoIds as photoId, index (photoId)}
    <span class="entry-photo">
      <a href="/api/catalogue-photos/{photoId}" target="_blank" rel="noopener">
        <img
          class="plant-thumb"
          src={cataloguePhotoUrl(photoId, gallery ? "Medium" : "Small")}
          alt={entry === "PotSize"
            ? i18n.m.production.entryPhotos.altPot
            : i18n.m.production.entryPhotos.altPlace}
          loading="lazy"
        />
      </a>
      <!-- Below the photo, not on it, so a tap meant for one never lands on the other. -->
      <span class="entry-photo-actions">
        {#if canRemove}
          <button
            type="button"
            class="link-button danger-link"
            aria-label={i18n.m.production.entryPhotos.removePhoto}
            title={i18n.m.production.entryPhotos.removePhoto}
            onclick={() => remove(photoId)}
          >
            <Trash2 size={16} aria-hidden="true" /><span
              class={gallery ? undefined : "visually-hidden"}
            >
              {i18n.m.common.remove}
            </span>
          </button>
        {/if}
        {#if askAbout}
          <AskAboutButton
            about={askAbout(photoId)}
            askable={askable.includes(photoId)}
            {onAsk}
            compact
            name={photoIds.length > 1
              ? i18n.t(i18n.m.production.entryPhotos.askAboutPhoto, {
                  index: index + 1,
                  total: photoIds.length,
                })
              : undefined}
          />
        {/if}
      </span>
    </span>
  {/each}
  {#if adding}
    <label class="file-link photo-add">
      <Camera size={16} aria-hidden="true" />
      <span>
        {busy ? i18n.m.common.saving : i18n.m.production.entryPhotos.addPhoto}
      </span>
      <input type="file" accept="image/*" disabled={busy} onchange={add} />
    </label>
  {/if}
</div>
