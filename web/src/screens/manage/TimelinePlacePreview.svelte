<script lang="ts">
  import { pathWords } from "../../lib/places";
  import { i18n } from "../../lib/i18n";
  import MapPin from "@lucide/svelte/icons/map-pin";
  import X from "@lucide/svelte/icons/x";
  import { cataloguePhotoUrl } from "../../lib/photo";
  import { outlineStyle } from "../../lib/placeMap";
  import type { Schemas } from "../../lib/types";

  let {
    media,
    washOnly = false,
    stripOnly = false,
  }: {
    media: Schemas["TimelineLocationMedia"];
    washOnly?: boolean;
    stripOnly?: boolean;
  } = $props();

  let zoomed = $state(false);
  let lightboxDialog = $state<HTMLDialogElement | undefined>(undefined);

  function openLightbox() {
    zoomed = true;
    if (lightboxDialog && !lightboxDialog.open) {
      lightboxDialog.showModal();
    }
  }

  function closeLightbox() {
    if (lightboxDialog?.open) {
      lightboxDialog.close();
    }
    zoomed = false;
  }

  const hasVisuals = $derived(
    Boolean(media.photoId || media.mapShapes.length > 0),
  );

  const highlightedCenter = $derived.by(() => {
    const target = media.mapShapes.find((shape) => shape.highlighted);
    if (!target || target.points.length === 0) return null;
    const sum = target.points.reduce(
      (acc, point) => ({
        x: acc.x + Number(point[0]),
        y: acc.y + Number(point[1]),
      }),
      { x: 0, y: 0 },
    );
    return {
      x: sum.x / target.points.length,
      y: sum.y / target.points.length,
    };
  });

  function polygonPoints(points: (number | string)[][]): string {
    return points.map((p) => `${Number(p[0])},${Number(p[1])}`).join(" ");
  }
</script>

{#if !stripOnly && media.photoId}
  <!-- A faint background, so a medium-sized copy looks the same as the whole photo. -->
  <img
    class="timeline-place-wash"
    src={cataloguePhotoUrl(media.photoId, "Medium")}
    alt=""
    loading="lazy"
    decoding="async"
    aria-hidden="true"
  />
{/if}

{#if !washOnly && hasVisuals}
  <div class="timeline-place-strip">
    <div class="timeline-place-meta">
      <span class="timeline-place-label">
        <MapPin size={13} aria-hidden="true" />
        <span>{pathWords(media.locationPath)}</span>
      </span>
      {#if media.photoFromParent && media.photoSourceName}
        <small class="muted">
          {i18n.t(i18n.m.production.timelinePlace.photoFrom, {
            name: media.photoSourceName,
          })}
        </small>
      {/if}
    </div>

    <div class="timeline-place-thumbs">
      {#if media.photoId}
        <button
          type="button"
          class="place-inset-btn"
          onclick={openLightbox}
          aria-label={i18n.t(i18n.m.production.timelinePlace.enlargePhoto, {
            path: media.locationPath,
          })}
        >
          <img
            src={cataloguePhotoUrl(media.photoId, "Small")}
            alt={i18n.t(i18n.m.production.timelinePlace.placePhotoAlt, {
              path: media.locationPath,
            })}
            loading="lazy"
            decoding="async"
          />
        </button>
      {/if}

      {#if media.mapShapes.length > 0}
        <div
          class="place-map-chip"
          role="img"
          aria-label={i18n.t(i18n.m.production.timelinePlace.mapPositionAlt, {
            path: media.locationPath,
          })}
        >
          <svg viewBox="0 0 80 60" width="64" height="48">
            {#each media.mapShapes as shape (shape.locationId)}
              {@const style = outlineStyle(shape.kind, shape.highlighted)}
              <polygon
                points={polygonPoints(shape.points)}
                fill={style.fillColor}
                fill-opacity={shape.highlighted ? 0.42 : style.fillOpacity}
                stroke={style.color}
                stroke-width={shape.highlighted ? 2.2 : 1.1}
                stroke-dasharray={shape.kind === "Site" ? "4 3" : undefined}
              />
            {/each}
            {#if highlightedCenter}
              <circle
                cx={highlightedCenter.x}
                cy={highlightedCenter.y}
                r="3.2"
                fill="#ffffff"
                stroke="#182c1e"
                stroke-width="1.3"
              />
            {/if}
          </svg>
        </div>
      {/if}
    </div>
  </div>
{/if}

{#if !washOnly && media.photoId}
  <dialog
    class="place-lightbox-dialog"
    bind:this={lightboxDialog}
    onclose={() => (zoomed = false)}
    onclick={(event) => {
      if (event.target === lightboxDialog) closeLightbox();
    }}
    aria-label={i18n.t(i18n.m.production.timelinePlace.photoDialogLabel, {
      path: media.locationPath,
    })}
  >
    {#if zoomed}
      <div class="card place-lightbox-card">
        <div class="place-lightbox-head">
          <strong>{pathWords(media.locationPath)}</strong>
          <button
            type="button"
            class="secondary compact-btn"
            onclick={closeLightbox}
          >
            <X size={15} aria-hidden="true" />
            {i18n.m.common.close}
          </button>
        </div>
        <img
          src={cataloguePhotoUrl(media.photoId)}
          alt={i18n.t(i18n.m.production.timelinePlace.fullPhotoAlt, {
            path: media.locationPath,
          })}
        />
      </div>
    {/if}
  </dialog>
{/if}

<style>
  .timeline-place-wash {
    position: absolute;
    inset: 0 0 0 auto;
    width: 44%;
    height: 100%;
    object-fit: cover;
    opacity: 0.2;
    pointer-events: none;
    z-index: 0;
    mask-image: linear-gradient(to left, rgb(0 0 0 / 0.9), transparent 90%);
    -webkit-mask-image: linear-gradient(
      to left,
      rgb(0 0 0 / 0.9),
      transparent 90%
    );
  }

  :global(:root[data-theme="dark"]) .timeline-place-wash {
    opacity: 0.16;
  }

  @media (prefers-color-scheme: dark) {
    :global(:root:not([data-theme="light"])) .timeline-place-wash {
      opacity: 0.16;
    }
  }

  .timeline-place-strip {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
    padding-top: 0.35rem;
    border-top: 1px dashed var(--line);
  }

  .timeline-place-meta {
    display: grid;
    gap: 0.1rem;
    min-width: 0;
  }

  .timeline-place-label {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text);
  }

  .timeline-place-thumbs {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .place-inset-btn {
    padding: 0;
    width: 64px;
    min-height: 48px;
    height: 48px;
    border-radius: calc(var(--radius) * 0.65);
    border: 1px solid var(--line);
    background: var(--surface-subtle);
    overflow: hidden;
    flex-shrink: 0;
  }

  .place-inset-btn img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .place-map-chip {
    width: 64px;
    height: 48px;
    border-radius: calc(var(--radius) * 0.65);
    border: 1px solid var(--line);
    background: var(--sidebar);
    overflow: hidden;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .place-map-chip svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .place-lightbox-dialog {
    padding: 0;
    border: 0;
    background: transparent;
    max-width: min(36rem, calc(100vw - 2rem));
    width: 100%;
    overflow: visible;
  }

  .place-lightbox-dialog::backdrop {
    background: rgb(16 25 19 / 0.72);
  }

  .place-lightbox-card {
    width: 100%;
    display: grid;
    gap: 0.75rem;
  }

  .place-lightbox-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .place-lightbox-card img {
    width: 100%;
    max-height: 70vh;
    object-fit: contain;
    border-radius: calc(var(--radius) * 0.65);
  }
</style>
