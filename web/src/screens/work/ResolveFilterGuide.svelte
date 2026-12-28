<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronUp from "@lucide/svelte/icons/chevron-up";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import type { ResolveCategory } from "../../lib/resolve";
  import { resolveCategoryGuides } from "../../lib/resolveGuides";
  import { i18n } from "../../lib/i18n";

  let { category }: { category: ResolveCategory } = $props();

  let open = $state(false);
  let brokenPhotos = $state<Record<string, boolean>>({});

  const guide = $derived(resolveCategoryGuides[category]);
  const bodyId = $derived(`resolve-guide-${category}`);

  function markBroken(src: string) {
    brokenPhotos = { ...brokenPhotos, [src]: true };
  }
</script>

<section class="card guide-card" aria-label={guide.title}>
  <div class="guide-head">
    <div class="guide-head-copy">
      <h3 class="guide-title">{guide.title}</h3>
      <p class="muted guide-summary">{guide.summary}</p>
    </div>
    <button
      type="button"
      class="secondary guide-toggle"
      aria-expanded={open}
      aria-controls={open ? bodyId : undefined}
      onclick={() => (open = !open)}
    >
      {#if open}
        <ChevronUp size={16} aria-hidden="true" />
        {i18n.m.compliance.resolveFilterGuide.hideGuide}
      {:else}
        <ChevronDown size={16} aria-hidden="true" />
        {i18n.m.compliance.resolveFilterGuide.showFullGuide}
      {/if}
    </button>
  </div>

  {#if open}
    <div id={bodyId} class="guide-body stack tight">
      <div class="guide-section">
        <h4>{i18n.m.compliance.resolveGuideUi.whyThisMatters}</h4>
        <p>{guide.whyItMatters}</p>
      </div>

      <div class="guide-section">
        <h4>{i18n.m.compliance.resolveFilterGuide.whatToDoHere}</h4>
        <ul class="guide-steps">
          {#each guide.howToResolve as step (step)}
            <li>{step}</li>
          {/each}
        </ul>
      </div>

      {#if guide.urgentNote}
        <p class="caution guide-urgent" role="note">{guide.urgentNote}</p>
      {/if}

      {#if guide.photos && guide.photos.length > 0}
        <div class="guide-section">
          <h4>{i18n.m.compliance.resolveGuideUi.whatToLookOutFor}</h4>
          <div class="guide-photos">
            {#each guide.photos as photo (photo.src)}
              <figure class="guide-photo">
                {#if !brokenPhotos[photo.src]}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    onerror={() => markBroken(photo.src)}
                  />
                {:else}
                  <p class="muted guide-photo-fallback">{photo.alt}</p>
                {/if}
                <figcaption class="guide-photo-caption">
                  <p>{photo.caption}</p>
                  <p class="muted guide-photo-credit">{photo.credit}</p>
                  <a
                    class="small-button"
                    href={photo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    {i18n.m.compliance.resolveFilterGuide.imageDetails}
                  </a>
                </figcaption>
              </figure>
            {/each}
          </div>
        </div>
      {/if}

      {#if guide.links && guide.links.length > 0}
        <div class="guide-section">
          <h4>
            {i18n.m.compliance.resolveGuideUi.officialGuidance}
          </h4>
          <div class="guide-links">
            {#each guide.links as link (link.href)}
              <a
                class="small-button"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={16} aria-hidden="true" />
                {link.label}
              </a>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .guide-card {
    border: 1px solid color-mix(in srgb, var(--border) 55%, var(--line));
    background: var(--surface-subtle);
    padding: 0.9rem 1rem;
    display: grid;
    gap: 0.85rem;
  }

  .guide-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .guide-head-copy {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .guide-title {
    margin: 0 0 0.25rem;
    font-size: 1rem;
  }

  .guide-summary {
    margin: 0;
  }

  .guide-toggle {
    flex: 0 0 auto;
  }

  .guide-body {
    border-top: 1px solid var(--line);
    padding-top: 0.85rem;
  }

  .guide-section h4 {
    margin: 0 0 0.35rem;
    font-size: 0.92rem;
  }

  .guide-section p {
    margin: 0;
  }

  .guide-steps {
    margin: 0;
    padding-left: 1.25rem;
    display: grid;
    gap: 0.3rem;
  }

  .guide-urgent {
    margin: 0;
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius);
  }

  .guide-photos {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
    margin-top: 0.45rem;
  }

  @container page (min-width: 42rem) {
    .guide-photos {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .guide-photo {
    margin: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    overflow: hidden;
    display: grid;
    grid-template-rows: auto 1fr;
  }

  .guide-photo img {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    background: var(--track);
  }

  .guide-photo-fallback {
    margin: 0;
    padding: 0.75rem;
    background: var(--track);
    font-size: 0.88rem;
  }

  .guide-photo-caption {
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }

  .guide-photo-caption p {
    margin: 0;
    font-size: 0.9rem;
  }

  .guide-photo-credit {
    font-size: 0.8rem;
  }

  .guide-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.35rem;
  }
</style>
