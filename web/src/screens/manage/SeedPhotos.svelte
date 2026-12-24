<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import ScanText from "@lucide/svelte/icons/scan-text";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Star from "@lucide/svelte/icons/star";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { assistant, askRefusals } from "../../lib/assistant.svelte";
  import {
    toDataUrl,
    uploadPacket,
    type PendingPhoto,
  } from "../../lib/packetPhoto";
  import { plantPhotoUrl, shrinkPhoto } from "../../lib/photo";
  import { sowByWords } from "../../lib/sowBy";
  import { attempt, type Schemas } from "../../lib/types";
  import type { SeedStockItem } from "../../lib/seedStock";
  import { helpCopy } from "../../lib/helpCopy";
  import HelpTip from "../HelpTip.svelte";

  type Photo = Schemas["PacketPhoto"];
  let {
    item,
    onRefresh,
    initialFile = null,
  }: {
    item: SeedStockItem;
    onRefresh: () => Promise<void>;
    initialFile?: File | null;
  } = $props();
  let photos = $state<Photo[]>([]);
  let selected = $state<Photo | null>(null);
  let pending = $state<PendingPhoto | null>(null);
  let problem = $state("");
  let notice = $state("");
  let busy = $state(false);
  let picker = $state<HTMLInputElement>();
  let dialog = $state<HTMLDialogElement>();
  let read = $state<Schemas["LabelRead"] | null>(null);
  const missing = $derived(
    !item.sowBy ||
      !item.seedsPerPacket ||
      !item.packetSays?.trim() ||
      !item.sourceReference?.trim(),
  );
  const suggestions = $derived(
    [
      {
        key: "sowBy",
        label: "Sow by",
        value: !item.sowBy && read?.sowBy ? read.sowBy : null,
        field: "sowBy",
      },
      {
        key: "seedsPerPacket",
        label: "Seeds per packet",
        value: !item.seedsPerPacket ? read?.seedCount : null,
        field: "seedCount",
      },
      {
        key: "packetSays",
        label: "What the packet says",
        value: !item.packetSays?.trim()
          ? read?.contentsAsPrinted?.trim().slice(0, 200)
          : null,
        field: "contentsAsPrinted",
      },
      {
        key: "sourceReference",
        label: "Lot or reference",
        value: !item.sourceReference?.trim()
          ? read?.lotOrReference?.trim().slice(0, 200)
          : null,
        field: "lotOrReference",
      },
    ].filter((row) => row.value),
  );

  async function run(action: () => Promise<void>) {
    if (busy) return;
    busy = true;
    notice = "";
    try {
      await attempt(action, (text) => (problem = text));
    } finally {
      busy = false;
    }
  }

  async function load() {
    const { data } = await api.GET("/api/seed-stock/{id}/photos", {
      params: { path: { id: item.id } },
    });
    if (!data) throw new Error();
    photos = data;
  }
  onMount(() => {
    if (initialFile) void add(initialFile);
    else void run(load);
  });

  async function refresh() {
    try {
      await Promise.all([load(), onRefresh()]);
    } catch {
      problem = "Your change was saved. Reopen the packet to see it.";
    }
  }

  async function view(photo: Photo) {
    selected = photo;
    read = null;
    problem = "";
    await tick();
    dialog?.showModal();
  }
  function add(file?: File) {
    return run(async () => {
      if (file)
        pending = {
          photoId: crypto.randomUUID(),
          blob: await shrinkPhoto(file),
        };
      if (!pending) return;
      const id = pending.photoId;
      problem = await uploadPacket(item.id, pending);
      if (problem) return;
      pending = null;
      await refresh();
      const saved = photos.find((p) => p.id === id);
      if (saved && !problem) await view(saved);
    });
  }

  function change(photo: Photo, remove: boolean) {
    if (
      remove &&
      !confirm("Remove this packet photo? It can't be brought back.")
    )
      return;
    return run(async () => {
      const params = { path: { id: photo.id } };
      const { response } = remove
        ? await api.DELETE("/api/seed-stock-photos/{id}", { params })
        : await api.PUT("/api/seed-stock-photos/{id}/main", { params });
      if (!response.ok) {
        problem =
          "That photo couldn't be changed. Reopen the packet and try again.";
        return;
      }
      if (remove) dialog?.close();
      else selected = { ...photo, isMain: true };
      await refresh();
    });
  }

  function readPhoto(photo: Photo) {
    return run(async () => {
      const response = await fetch("/api/seed-stock-photos/" + photo.id);
      if (!response.ok) throw new Error();
      // Re-encode even a saved original so the image sent to Ask carries no camera metadata.
      const file = new File([await response.blob()], "packet");
      const image = await shrinkPhoto(file);
      if (image === file) {
        problem =
          "This picture couldn't be prepared for reading. Try a new photo.";
        return;
      }
      const { data, error } = await api.POST("/api/assistant/read-label", {
        body: { kind: "SeedPacket", image: await toDataUrl(image) },
      });
      if (!data) {
        const reason = (error as { problem?: string } | undefined)?.problem;
        problem =
          (reason && askRefusals[reason]) ||
          "The packet couldn't be read. Try again later or enter the details by hand.";
        return;
      }
      assistant.spentThisMonth = Number(data.spentThisMonth ?? 0);
      assistant.spentInAll = Number(data.spentInAll ?? 0);
      if (data.readable) read = data;
      else
        problem =
          "The writing wasn't clear. Try a closer photo of the printed side.";
    });
  }

  function fill() {
    return run(async () => {
      const { data } = await api.POST("/api/seed-stock/{id}/fill-blanks", {
        params: { path: { id: item.id } },
        body: Object.fromEntries(suggestions.map((s) => [s.key, s.value])),
      });
      if (!data) {
        problem =
          "The photo is saved, but the details couldn't be added. Try again or edit the packet by hand.";
        return;
      }
      notice = data.filled.length
        ? "The missing details have been added."
        : "Those details have already been filled in.";
      dialog?.close();
      await refresh();
    });
  }
  export function openPicker() {
    picker?.click();
  }

  export function openMainPhoto() {
    const main = photos.find((p) => p.isMain) ?? photos[0];
    if (main) void view(main);
    else picker?.click();
  }
</script>

<section
  id="packet-photos"
  class="card stack packet-photos-section"
  aria-label="Packet photos"
>
  <div class="photos-head">
    <div class="heading-with-help">
      <h2>Packet photos</h2>
      <HelpTip topic="packet photos" text={helpCopy.seedStock.photos} />
    </div>
    <div class="photos-head-actions">
      {#if pending}<button type="button" disabled={busy} onclick={() => add()}>
          Retry photo
        </button>{/if}
      {#if photos.length < 30}<button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => picker?.click()}
        >
          <Camera size={16} aria-hidden="true" />{pending
            ? "Choose another photo"
            : "Add a photo"}
        </button>{/if}
    </div>
  </div>
  {#if photos.length}
    <ol class="photo-strip packet-gallery" aria-label="Photos of this packet">
      {#each photos as photo, i (photo.id)}
        <li>
          <button
            type="button"
            class="photo-strip-item packet-gallery-item"
            disabled={busy}
            onclick={() => view(photo)}
          >
            <img src="/api/seed-stock-photos/{photo.id}?size=Small" alt="" />
            <span class="gallery-caption">
              <span>Photo {i + 1}</span>
              {#if photo.isMain}
                <span class="main-badge">· Main picture</span>
              {/if}
            </span>
          </button>
        </li>
      {/each}
    </ol>
  {:else if item.plantId && item.picture && item.picture.source !== "Packet"}
    <div class="fallback-picture">
      <img
        class="fallback-thumb"
        src={plantPhotoUrl(item.plantId, "Medium")}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <div class="fallback-copy">
        <strong>
          {item.picture.source === "Species"
            ? "Showing a species picture"
            : "Showing the nursery's plant photo"}
        </strong>
        <p class="muted">
          {#if item.picture.source === "Species"}
            This photo comes from the species library and may look different
            from your variety. Add a photo of your seed packet to show it here
            and in Seed store.
          {:else}
            Add a photo of the seed packet (front or back) to show it here
            instead, or to read any missing details.
          {/if}
        </p>
      </div>
    </div>
  {:else}
    <div class="fallback-picture empty-fallback">
      <span class="fallback-icon" aria-hidden="true">
        <Camera size={22} />
      </span>
      <div class="fallback-copy">
        <strong>No packet photos yet</strong>
        <p class="muted">
          Add a photo of the front or back of this packet so everyone can spot
          it quickly in Seed store.
        </p>
      </div>
    </div>
  {/if}
  {#if photos.length >= 30}
    <p class="muted">
      Remove a photo before adding another. Each packet can have up to 30
      photos.
    </p>
  {/if}
  {#if problem && !selected}<p class="problem" role="alert">{problem}</p>{/if}
  {#if notice}<p role="status">{notice}</p>{/if}
  <input
    class="visually-hidden"
    type="file"
    accept="image/*"
    tabindex="-1"
    aria-hidden="true"
    bind:this={picker}
    onchange={(e) => {
      const file = e.currentTarget.files?.[0];
      e.currentTarget.value = "";
      if (file) void add(file);
    }}
  />
</section>
<dialog
  class="photo-viewer"
  bind:this={dialog}
  aria-label="Packet photo"
  oncancel={(event) => {
    if (busy) event.preventDefault();
  }}
  onclose={() => {
    selected = null;
    read = null;
  }}
>
  {#if selected}
    {@const photo = selected}
    <div class="stack">
      <img
        src="/api/seed-stock-photos/{photo.id}"
        alt={item.plantName ?? item.description}
      />
      {#if photo.isMain}<p class="muted">This is the main picture.</p>{/if}
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      {#if assistant.canAsk && assistant.readsImages && missing}
        {#if read}
          {#if suggestions.length}
            <p>
              Check these details against the packet. Only empty fields will be
              filled in.
            </p>
            <dl class="facts">
              {#each suggestions as row (row.key)}
                <dt>{row.label}</dt>
                <dd>
                  {row.key === "sowBy"
                    ? sowByWords(String(row.value))
                    : row.value}
                  {#if read.unsure.includes(row.field)}
                    Please check this carefully. The print wasn't clear.{/if}
                </dd>
              {/each}
            </dl>
            <button disabled={busy} onclick={fill}>
              Fill in missing details
            </button>
          {:else}<p>There were no new details to add from this photo.</p>{/if}
        {:else}
          <p>
            Ask Hortiplanner can read this photo and suggest missing details.
            Only the picture is sent. You can check the suggestions before
            saving.
          </p>
          <button disabled={busy} onclick={() => readPhoto(photo)}>
            <ScanText size={16} aria-hidden="true" />Read this photo
          </button>
        {/if}
      {/if}
      <div class="row">
        {#if !photo.isMain}<button
            class="secondary"
            disabled={busy}
            onclick={() => change(photo, false)}
          >
            <Star size={16} aria-hidden="true" />Make main picture
          </button>{/if}
        {#if photo.canRemove}<button
            class="secondary destructive"
            disabled={busy}
            onclick={() => change(photo, true)}
          >
            <Trash2 size={16} aria-hidden="true" />Remove this photo
          </button>{/if}
        <button
          class="secondary"
          disabled={busy}
          onclick={() => dialog?.close()}
        >
          Close photo
        </button>
      </div>
    </div>
  {/if}
</dialog>

<style>
  .photos-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
  }

  .photos-head-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .photos-head-actions button {
    width: auto;
  }

  .fallback-picture {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface-subtle);
  }

  .fallback-thumb {
    width: 4.5rem;
    height: 5.5rem;
    flex: none;
    border-radius: 0.45rem;
    border: 1px solid var(--line);
    object-fit: cover;
    background: var(--surface);
  }

  .fallback-icon {
    width: 3.5rem;
    height: 4.25rem;
    flex: none;
    border-radius: 0.4rem;
    border: 1px dashed var(--packet-crease);
    background: var(--packet-paper);
    color: var(--packet-muted);
    display: grid;
    place-items: center;
  }

  .fallback-copy {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }

  .fallback-copy strong {
    font-size: 0.96rem;
    color: var(--text);
  }

  .fallback-copy p {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.45;
  }

  .packet-gallery {
    gap: 0.75rem;
  }

  .packet-gallery-item {
    width: 7.25rem;
  }

  .packet-gallery-item img {
    width: 7.25rem;
    height: 9rem;
    border-radius: 0.5rem;
    border: 1px solid var(--line);
    object-fit: cover;
    box-shadow: var(--shadow);
  }

  .gallery-caption {
    font-size: 0.82rem;
    line-height: 1.3;
    color: var(--text);
  }

  .main-badge {
    color: var(--primary);
    font-weight: 600;
  }

  @container page (max-width: 30rem) {
    .fallback-picture {
      align-items: flex-start;
    }

    .photos-head-actions {
      width: 100%;
    }

    .photos-head-actions button {
      width: 100%;
    }
  }
</style>
