<script lang="ts">
  import Sprout from "@lucide/svelte/icons/sprout";
  import { isoDay, onDay } from "../../lib/days";
  import { i18n } from "../../lib/i18n";
  import { pathWords } from "../../lib/places";
  import type { Snippet } from "svelte";
  import type { Schemas } from "../../lib/types";
  import { lineAmount } from "../../lib/sowing";
  import { plantName } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";

  let {
    title,
    problem,
    onCancel,
    container = null,
    embedded = false,
    hideBack = false,
    busy = false,
    when = undefined,
    workDay = undefined,
    onChangeDay = undefined,
    children,
  }: {
    title: string;
    problem: string;
    onCancel: () => void;
    container?: Schemas["ContainerResponse"] | null;
    embedded?: boolean;
    /** Hide the trailing Back button when the screen renders its own FormFooter. */
    hideBack?: boolean;
    busy?: boolean;
    /** When the work is dated, if it isn't today. */
    when?: string;
    /** Local calendar day (YYYY-MM-DD) for the tray's chosen work day. */
    workDay?: string;
    onChangeDay?: (day: string) => void;
    children: Snippet;
  } = $props();

  let problemEl = $state<HTMLParagraphElement | null>(null);

  $effect(() => {
    if (problem && problemEl) {
      problemEl.scrollIntoView?.({ block: "nearest" });
    }
  });

  let choosingDay = $state(false);
  let showSaving = $state(false);
  const activeDay = $derived(workDay ?? (when ? isoDay(new Date(when)) : null));
  const isEarlier = $derived(Boolean(when));

  // Brief delay avoids flashing Saving… on quick online saves and keeps Transfer's <output> unambiguous.
  $effect(() => {
    if (!busy) {
      showSaving = false;
      return;
    }
    const timer = setTimeout(() => {
      showSaving = true;
    }, 500);
    return () => clearTimeout(timer);
  });
</script>

<svelte:element
  this={embedded ? "div" : "main"}
  class={embedded ? "stack tray-tab-form" : "action-frame"}
  aria-busy={busy ? "true" : undefined}
>
  {#if embedded}
    <h2 class="tray-tab-heading">{title}</h2>
  {:else}
    <h1>{title}</h1>
  {/if}
  {#if container}
    <!-- After an interruption, this says which tray the action is for. -->
    <p class="action-for">
      <strong>{container.labelCode}</strong>
      {container.contents
        .map(
          (line) =>
            `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
        )
        .join(", ")}{container.locationName
        ? ` · ${pathWords(container.locationName)}`
        : ""}
    </p>
  {/if}
  {#if problem}
    <p class="problem action-problem" role="alert" bind:this={problemEl}>
      {problem}
    </p>
  {/if}
  {#if (isEarlier || choosingDay) && activeDay}
    <div class="work-day" class:earlier={isEarlier}>
      <span>
        {#each i18n.parts( i18n.m.tray.view.recordingFor, { day: onDay(activeDay).replace(/^on /, "") } ) as part, index (index)}{#if part.key}<strong>
              {part.text}
            </strong>{:else}{part.text}{/if}{/each}
      </span>
      {#if onChangeDay}
        <button
          type="button"
          class="link-button"
          aria-expanded={choosingDay}
          onclick={() => (choosingDay = !choosingDay)}
        >
          {choosingDay ? i18n.m.common.done : i18n.m.common.change}
        </button>
      {/if}
    </div>
    {#if choosingDay && onChangeDay}
      <DayPicker
        bind:value={() => activeDay, (next) => onChangeDay(next)}
        label={i18n.m.tray.view.whenDoneLabel}
        min={container?.startedAt
          ? isoDay(new Date(container.startedAt))
          : null}
      />
    {/if}
  {/if}
  {@render children()}
  {#if showSaving}
    <p class="card notice loading-line saving-status" role="status">
      <Sprout size={18} aria-hidden="true" />
      {i18n.m.common.saving}
    </p>
  {/if}
  {#if !embedded && !hideBack}
    <button class="back" onclick={onCancel}>{i18n.m.common.back}</button>
  {/if}
</svelte:element>

<style>
  .action-problem {
    margin: 0;
    scroll-margin-block: 5rem;
  }

  .saving-status {
    position: sticky;
    /* Clear of the phone's bottom bar and the iPhone's home bar beneath it. */
    bottom: calc(var(--bottom-nav-height) + 1rem + env(safe-area-inset-bottom));
    z-index: 2;
    flex-direction: row;
    align-items: center;
    padding: 0.65rem 0.95rem;
    margin: 0;
    color: var(--text);
  }
</style>
