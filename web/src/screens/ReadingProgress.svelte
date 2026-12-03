<script lang="ts">
  import LoaderCircle from "@lucide/svelte/icons/loader-circle";
  import CircleX from "@lucide/svelte/icons/circle-x";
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

  const state = $derived({ stage, percent, page, pages });
  const value = $derived(barPercent(state));
  const sentence = $derived(stageSentence(state));
</script>

<div class="reading-progress">
  <div class="reading-line">
    <span class="reading-spinner" aria-hidden="true"
      ><LoaderCircle size={20} /></span
    >
    <p role="status" aria-live="polite">{sentence}</p>
  </div>
  <div
    class="reading-bar"
    class:unknown={value === null}
    role="progressbar"
    aria-label="Reading the invoice"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={value ?? undefined}
  >
    <span style:width={value === null ? undefined : `${value}%`}></span>
  </div>
  <button type="button" class="secondary" onclick={onCancel}
    ><CircleX size={16} aria-hidden="true" />Stop reading the invoice</button
  >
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
    align-items: center;
    gap: 0.6rem;
  }

  .reading-line p {
    margin: 0;
  }

  .reading-spinner {
    display: inline-flex;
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
    width: 35%;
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
      transform: translateX(-100%);
    }
    to {
      transform: translateX(300%);
    }
  }

  @keyframes reading-pulse {
    50% {
      opacity: 0.45;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .reading-spinner {
      animation: reading-pulse 2s ease-in-out infinite;
    }

    .reading-bar.unknown span {
      width: 100%;
      animation: reading-pulse 2s ease-in-out infinite;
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
