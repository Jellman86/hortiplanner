<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import { i18n } from "../../lib/i18n";
  import { packetLabel } from "../../lib/seedDisplay";
  import type { Schemas } from "../../lib/types";

  let {
    title,
    thumb,
    source = null,
    size = "row",
    ariaLabel,
    onclick,
  }: {
    title: string;
    thumb: string | null;
    source?: Schemas["PictureSource"] | null;
    size?: "row" | "card" | "hero";
    ariaLabel?: string;
    onclick?: () => void;
  } = $props();

  const isOwnPacketPhoto = $derived(Boolean(thumb && source === "Packet"));
  const displayUrl = $derived(
    thumb && size !== "row"
      ? thumb.replace("size=Small", "size=Medium")
      : thumb,
  );
  const printedName = $derived(packetLabel(title));
  const buttonLabel = $derived(
    ariaLabel ??
      (thumb
        ? i18n.t(i18n.m.production.seedPacketVisual.viewDetailsFor, { title })
        : undefined),
  );
</script>

<div
  class="packet-visual"
  class:is-card={size === "card"}
  class:is-hero={size === "hero"}
  class:is-photo-only={isOwnPacketPhoto}
>
  <button
    type="button"
    class="packet-trigger"
    class:is-empty={!thumb}
    aria-label={buttonLabel}
    {onclick}
  >
    {#if isOwnPacketPhoto && displayUrl}
      <span class="packet-photo-frame">
        <img
          class="plant-thumb"
          src={displayUrl}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </span>
    {:else if displayUrl}
      <span class="packet-envelope">
        <span class="packet-flap" aria-hidden="true"></span>
        <span class="packet-window">
          <img
            class="plant-thumb"
            src={displayUrl}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </span>
        <span class="packet-sleeve" aria-hidden="true">
          <!-- In a list the name is already beside the packet, and too small to read here. -->
          {#if size !== "row"}
            <span class="packet-title">{printedName}</span>
          {/if}
          <span class="packet-rule"></span>
        </span>
      </span>
    {:else}
      <span class="packet-envelope empty-envelope">
        <span class="packet-flap" aria-hidden="true"></span>
        <span class="packet-empty-body">
          <Camera size={size === "row" ? 18 : 22} aria-hidden="true" />
          <span>{i18n.m.production.seedPacketVisual.addPhoto}</span>
        </span>
      </span>
    {/if}
  </button>
</div>

<style>
  .packet-visual {
    width: 4.75rem;
    height: 6rem;
    flex: none;
    min-width: 0;
  }

  .packet-visual.is-hero {
    width: 6.5rem;
    height: 8.25rem;
  }

  .packet-visual.is-card {
    width: 100%;
    height: 11.75rem;
    display: grid;
    place-items: center;
    background: var(--packet-mat);
    border-bottom: 1px solid var(--line);
    padding: 0.75rem;
  }

  .packet-visual.is-card.is-photo-only {
    padding: 0;
    background: var(--surface-subtle);
  }

  .packet-trigger {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 0.35rem;
    background: transparent;
    box-shadow: none;
    color: var(--packet-ink);
    text-align: center;
    cursor: pointer;
    transition: transform 0.14s ease;
  }

  .packet-visual.is-card:not(.is-photo-only) .packet-trigger {
    width: 7.75rem;
    height: 10rem;
  }

  .packet-visual.is-card.is-photo-only .packet-trigger {
    border-radius: 0;
  }

  .packet-trigger:hover:not(:disabled) {
    background: transparent;
    border-color: transparent;
    color: var(--packet-ink);
    transform: translateY(-1px);
  }

  .packet-trigger:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }

  /* Uploaded photograph of the actual physical seed packet */
  .packet-photo-frame {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 0.4rem;
    border: 1px solid var(--line);
    overflow: hidden;
    background: var(--surface-subtle);
    box-shadow: var(--packet-shadow);
  }

  .packet-visual.is-card.is-photo-only .packet-photo-frame {
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .packet-photo-frame .plant-thumb {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
    border-radius: 0;
    object-fit: cover;
  }

  /* Tactile kraft-paper seed packet sleeve for plant/species pictures and blank packets */
  .packet-envelope {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: var(--packet-paper);
    border: 1px solid var(--packet-border);
    border-radius: 0.3rem;
    overflow: hidden;
    box-shadow: var(--packet-shadow);
  }

  .packet-flap {
    flex: 0 0 10%;
    min-height: 0.5rem;
    background:
      repeating-linear-gradient(
        90deg,
        transparent 0 3px,
        color-mix(in srgb, var(--packet-crease) 22%, transparent) 3px 4px
      ),
      var(--packet-flap);
    border-bottom: 1px dashed var(--packet-crease);
  }

  .packet-window {
    display: block;
    flex: 0 0 52%;
    min-height: 0;
    margin: 0.2rem 0.22rem 0;
    border-radius: 0.16rem;
    overflow: hidden;
    border: 1px solid color-mix(in srgb, var(--packet-border) 75%, transparent);
    background: var(--surface-subtle);
  }

  .is-hero .packet-window,
  .is-card .packet-window {
    flex-basis: 56%;
    margin: 0.3rem 0.32rem 0;
    border-radius: 0.2rem;
  }

  .packet-window .plant-thumb {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
    border-radius: 0;
    object-fit: cover;
  }

  .packet-sleeve {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.12rem;
    padding: 0.12rem 0.22rem 0.18rem;
    color: var(--packet-ink);
  }

  .is-hero .packet-sleeve,
  .is-card .packet-sleeve {
    padding: 0.2rem 0.35rem 0.3rem;
    gap: 0.22rem;
  }

  .packet-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    max-width: 100%;
    font-family: var(--heading);
    font-size: 0.54rem;
    font-weight: 600;
    line-height: 1.18;
    letter-spacing: -0.01em;
    text-align: center;
    color: var(--packet-ink);
    word-break: break-word;
  }

  .is-hero .packet-title {
    font-size: 0.68rem;
  }

  .is-card .packet-title {
    font-size: 0.74rem;
  }

  .packet-rule {
    display: block;
    width: 44%;
    height: 1.5px;
    border-radius: 99px;
    background: var(--packet-crease);
    flex: none;
  }

  /* Blank kraft-paper seed packet inviting a photo */
  .empty-envelope {
    background: color-mix(in srgb, var(--packet-paper) 75%, var(--surface));
  }

  .packet-empty-body {
    flex: 1 1 auto;
    margin: 0.28rem;
    padding: 0.25rem;
    border: 1px dashed var(--packet-crease);
    border-radius: 0.2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    color: var(--packet-muted);
    font-size: 0.7rem;
    font-weight: 600;
    line-height: 1.15;
    background: color-mix(in srgb, var(--surface) 45%, transparent);
  }

  .is-hero .packet-empty-body,
  .is-card .packet-empty-body {
    margin: 0.38rem;
    gap: 0.35rem;
    font-size: 0.78rem;
  }

  .packet-trigger.is-empty:hover .packet-empty-body {
    border-color: var(--primary);
    color: var(--packet-ink);
    background: color-mix(in srgb, var(--surface) 75%, transparent);
  }

  @media (prefers-reduced-motion: reduce) {
    .packet-trigger {
      transition: none;
    }
    .packet-trigger:hover:not(:disabled) {
      transform: none;
    }
  }
</style>
