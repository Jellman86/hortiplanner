<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";
  import CircleHelp from "@lucide/svelte/icons/circle-help";
  import { helpCopy, pathwayStep } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";

  let {
    current,
    summary,
    onOpenPurchases,
    onOpenSeedStock,
    onStartBatch,
  }: {
    current: 1 | 2 | 3 | 4;
    summary: string;
    onOpenPurchases?: () => void;
    onOpenSeedStock?: () => void;
    onStartBatch?: () => void;
  } = $props();

  let guideOpen = $state(false);
  const guideId = "nursery-flow-guide";

  const stages = [
    { id: 1, title: "Upload invoice" },
    { id: 2, title: "Check seed stock" },
    { id: 3, title: "Sow and grow" },
    { id: 4, title: "Sell and passport" },
  ] as const;

  function actionFor(id: number): (() => void) | undefined {
    if (id === current) return undefined;
    if (id === 1) return onOpenPurchases;
    if (id === 2) return onOpenSeedStock;
    if (id === 3) return onStartBatch;
    return undefined;
  }
</script>

<section
  class="pathway card stack tight"
  aria-label="How stock moves through the nursery"
>
  <div class="pathway-head">
    <ol class="pathway-list">
      {#each stages as stage, index (stage.id)}
        {@const isCurrent = stage.id === current}
        {@const isDone = stage.id < current}
        {@const action = actionFor(stage.id)}
        {@const stepCopy = pathwayStep(stage.id)}
        <li
          class="pathway-item"
          class:active={isCurrent}
          class:done={isDone}
          aria-current={isCurrent ? "step" : undefined}
        >
          {#if action}
            <button
              type="button"
              class="secondary pathway-pill interactive"
              use:tooltip={stepCopy.tooltip}
              onclick={action}
            >
              <span class="pathway-num" aria-hidden="true">
                {#if isDone}
                  <Check size={13} />
                {:else}
                  {stage.id}
                {/if}
              </span>
              <span>{stage.title}</span>
            </button>
          {:else}
            <div class="pathway-pill" use:tooltip={stepCopy.tooltip}>
              <span class="pathway-num" aria-hidden="true">
                {#if isDone}
                  <Check size={13} />
                {:else}
                  {stage.id}
                {/if}
              </span>
              <span>{stage.title}</span>
            </div>
          {/if}
          {#if index < stages.length - 1}
            <ArrowRight class="pathway-arrow" size={14} aria-hidden="true" />
          {/if}
        </li>
      {/each}
    </ol>

    <button
      type="button"
      class="secondary pathway-guide-toggle no-print"
      aria-expanded={guideOpen}
      aria-controls={guideOpen ? guideId : undefined}
      onclick={() => (guideOpen = !guideOpen)}
    >
      <CircleHelp size={16} aria-hidden="true" />
      {helpCopy.pathway.toggleLabel}
    </button>
  </div>

  <p class="pathway-summary muted">{summary}</p>

  {#if guideOpen}
    <div id={guideId} class="pathway-guide stack tight">
      <p class="pathway-guide-intro">{helpCopy.pathway.intro}</p>
      <ol class="pathway-guide-steps">
        {#each helpCopy.pathway.steps as step (step.id)}
          <li class="pathway-guide-step" class:active={step.id === current}>
            <div class="pathway-guide-step-head">
              <span class="pathway-num" aria-hidden="true">{step.id}</span>
              <strong>{step.title}</strong>
            </div>
            <p class="muted">{step.guide}</p>
          </li>
        {/each}
      </ol>
    </div>
  {/if}
</section>

<style>
  .pathway {
    padding: 0.75rem 0.9rem;
    background: color-mix(in srgb, var(--primary) 4%, var(--surface));
    border-color: color-mix(in srgb, var(--primary) 20%, var(--line));
  }

  .pathway-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
  }

  .pathway-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  button.pathway-guide-toggle {
    width: auto;
    min-width: 0;
    min-height: 2.5rem;
    padding: 0.38rem 0.85rem;
    font-size: 0.84rem;
    align-self: flex-start;
  }

  .pathway-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .pathway-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    width: auto;
    min-height: 2.5rem;
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font-size: 0.84rem;
    font-weight: 600;
  }

  button.pathway-pill.interactive {
    min-height: 2.5rem;
    cursor: pointer;
    background: var(--surface);
    color: var(--text);
  }

  button.pathway-pill.interactive:hover {
    border-color: var(--primary);
    color: var(--text);
  }

  .pathway-item.active .pathway-pill {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 13%, var(--surface));
    color: var(--primary);
  }

  .pathway-item.done .pathway-pill {
    color: var(--text);
  }

  .pathway-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 999px;
    background: var(--background);
    border: 1px solid var(--line);
    font-size: 0.74rem;
    font-weight: 700;
  }

  .pathway-item.active .pathway-num {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary, #fff);
  }

  :global(.pathway-arrow) {
    color: var(--muted);
    flex: none;
  }

  .pathway-summary {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.4;
  }

  .pathway-guide {
    padding-top: 0.65rem;
    border-top: 1px solid color-mix(in srgb, var(--primary) 18%, var(--line));
  }

  .pathway-guide-intro {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.45;
  }

  .pathway-guide-steps {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.6rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  @container page (max-width: 34rem) {
    .pathway-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      width: 100%;
      gap: 0.45rem;
    }

    .pathway-item {
      width: 100%;
      min-width: 0;
    }

    .pathway-pill {
      width: 100%;
      justify-content: flex-start;
      padding: 0.35rem 0.55rem;
      font-size: 0.82rem;
    }

    :global(.pathway-arrow) {
      display: none;
    }
  }

  @container page (min-width: 34rem) {
    .pathway-guide-steps {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .pathway-guide-step {
    display: grid;
    gap: 0.35rem;
    align-content: start;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }

  .pathway-guide-step.active {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 7%, var(--surface));
  }

  .pathway-guide-step-head {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.88rem;
  }

  .pathway-guide-step.active .pathway-num {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary, #fff);
  }

  .pathway-guide-step p {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.42;
  }
</style>
