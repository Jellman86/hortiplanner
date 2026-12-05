<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Check from "@lucide/svelte/icons/check";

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
  <ol class="pathway-list">
    {#each stages as stage, index (stage.id)}
      {@const isCurrent = stage.id === current}
      {@const isDone = stage.id < current}
      {@const action = actionFor(stage.id)}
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
          <div class="pathway-pill">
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
  <p class="pathway-summary muted">{summary}</p>
</section>

<style>
  .pathway {
    padding: 0.75rem 0.9rem;
    background: color-mix(in srgb, var(--primary) 4%, var(--surface));
    border-color: color-mix(in srgb, var(--primary) 20%, var(--line));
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
    min-height: 2rem;
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font-size: 0.84rem;
    font-weight: 600;
  }

  button.pathway-pill.interactive {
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
</style>
