<script lang="ts">
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import { phoneBackTarget, trail, type Crumb } from "../lib/crumbs.svelte";
  import { i18n } from "../lib/i18n";

  // Where the person is, from the top level down. On a desk every level sits in the top bar;
  // on a phone a single compact "< Parent" row does the job of both breadcrumbs and Back.
  let {
    compact = false,
    fallbackBack = null,
  }: {
    compact?: boolean;
    fallbackBack?: Crumb | null;
  } = $props();

  const items = $derived(trail());

  // On a phone, step back to the nearest ancestor crumb that actually goes somewhere else.
  const phoneTarget = $derived.by((): Crumb | null =>
    compact ? phoneBackTarget(items, fallbackBack) : null,
  );

  // On a narrow screen with full trail (e.g. bench), scroll to show where the person is and fade at the start.
  let list = $state<HTMLOListElement | null>(null);
  let cut = $state(false);

  $effect(() => {
    void items.map((item) => item.label).join("/");

    if (!list) {
      return;
    }

    const el = list;
    const sync = () => {
      el.scrollLeft = el.scrollWidth;
      cut = el.scrollWidth > el.clientWidth + 1;
    };
    sync();
    const frame = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(frame);
  });
</script>

{#if compact}
  {#if phoneTarget && phoneTarget.go}
    <nav
      class="breadcrumbs phone-crumb-bar no-print"
      aria-label={i18n.m.nav.breadcrumbAria}
    >
      <button
        type="button"
        class="crumb-back"
        aria-label={i18n.t(i18n.m.nav.backToAria, {
          label: phoneTarget.label,
        })}
        onclick={() => phoneTarget.go?.()}
      >
        <ChevronLeft size={18} aria-hidden="true" />
        <span>{phoneTarget.label}</span>
      </button>
    </nav>
  {/if}
{:else if items.length > 1}
  <nav class="breadcrumbs" aria-label={i18n.m.nav.breadcrumbAria}>
    <ol
      bind:this={list}
      class:cut
      onscroll={() => (cut = !!list && list.scrollLeft > 1)}
    >
      {#each items as item, index (index)}
        <li>
          {#if index > 0}<ChevronRight size={14} aria-hidden="true" />{/if}
          {#if index < items.length - 1 && item.go}
            <a
              class="crumb"
              href="/"
              onclick={(event) => {
                event.preventDefault();
                item.go?.();
              }}
            >
              {item.label}
            </a>
          {:else}
            <span
              class="crumb"
              aria-current={index === items.length - 1 ? "page" : undefined}
            >
              {item.label}
            </span>
          {/if}
        </li>
      {/each}
    </ol>
  </nav>
{/if}
