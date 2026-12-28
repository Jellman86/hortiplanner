<script lang="ts">
  import LoaderCircle from "@lucide/svelte/icons/loader-circle";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import { i18n } from "../lib/i18n";
  import {
    barPercent,
    stageSentence,
    type ReadingStage,
  } from "../lib/readingProgress";

  // Shows how reading a document is going: a spinner, a bar that fills when the progress is known and moves when it
  // isn't, a sentence saying what's happening, and a button to stop it.
  let {
    stage,
    percent = null,
    page = null,
    pages = null,
    onCancel,
  }: {
    stage: ReadingStage;
    percent?: number | null;
    page?: number | null;
    pages?: number | null;
    onCancel: () => void;
  } = $props();

  const current = $derived({ stage, percent, page, pages });
  let highest = $state<number | null>(null);
  const value = $derived(barPercent(current, highest));
  const sentence = $derived(stageSentence(current));

  $effect(() => {
    if (value !== null && (highest === null || value > highest)) {
      highest = value;
    }
  });
</script>

<div class="reading-progress">
  <div class="reading-line">
    <span class="reading-spinner" aria-hidden="true">
      <LoaderCircle size={20} />
    </span>
    <p>{sentence}</p>
  </div>
  <div
    class="reading-bar"
    class:unknown={value === null}
    role="progressbar"
    aria-label={i18n.m.nav.readingProgress.progressAria}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={value ?? undefined}
    aria-valuetext={sentence}
  >
    <span style:width={value === null ? undefined : `${value}%`}></span>
  </div>
  <button type="button" class="secondary" onclick={onCancel}>
    <CircleX size={16} aria-hidden="true" />{i18n.m.nav.readingProgress
      .stopButton}
  </button>
</div>

<style>
  .reading-progress {
    display: grid;
    gap: 0.6rem;
    width: 100%;
    padding: 0.9rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
    box-sizing: border-box;
  }

  .reading-line {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
  }

  .reading-line p {
    margin: 0;
  }

  .reading-spinner {
    display: inline-flex;
    flex: none;
    margin-top: 0.1rem;
    color: var(--primary);
    animation: reading-spin 0.9s linear infinite;
  }

  .reading-bar {
    position: relative;
    height: 0.6rem;
    overflow: hidden;
    border-radius: 999px;
    background: var(--line);
  }

  .reading-bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--primary);
    transition: width 0.2s ease-out;
  }

  .reading-bar.unknown span {
    width: 40%;
    animation: reading-stripe 1.3s ease-in-out infinite;
  }

  .reading-progress button {
    justify-self: start;
  }

  @keyframes reading-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes reading-stripe {
    from {
      transform: translateX(-70%);
    }
    to {
      transform: translateX(230%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .reading-spinner {
      animation: none;
    }

    .reading-bar.unknown span {
      width: 100%;
      animation: none;
      background: repeating-linear-gradient(
        -45deg,
        color-mix(in srgb, var(--primary) 35%, var(--line)) 0 0.5rem,
        var(--line) 0.5rem 1rem
      );
    }

    .reading-bar span {
      transition: none;
    }
  }

  @media (max-width: 40rem) {
    .reading-progress button {
      justify-self: stretch;
    }
  }
</style>
