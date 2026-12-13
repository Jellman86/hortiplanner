<script lang="ts">
  import Check from "@lucide/svelte/icons/check";

  type StepDef = string | { id?: number; title: string };

  let {
    steps,
    current,
    label = "Steps",
    busy = false,
    canVisit,
    onSelect,
  }: {
    steps: readonly StepDef[];
    current: number;
    label?: string;
    busy?: boolean;
    canVisit?: (stepNumber: number) => boolean;
    onSelect?: (stepNumber: number) => void;
  } = $props();

  const items = $derived(
    steps.map((step, index) =>
      typeof step === "string"
        ? { id: index + 1, title: step }
        : { id: step.id ?? index + 1, title: step.title },
    ),
  );

  const currentItem = $derived(
    items.find((item) => item.id === current) ?? items[0],
  );

  function clickable(stepId: number): boolean {
    if (!onSelect || stepId === current) return false;
    return canVisit ? canVisit(stepId) : stepId < current;
  }
</script>

<nav class="wizard-stepper" aria-label={label}>
  <ol class="wizard-stepper-list">
    {#each items as item (item.id)}
      {@const isCurrent = item.id === current}
      {@const isDone = item.id < current}
      {@const canClick = clickable(item.id)}
      <li
        class="wizard-stepper-item"
        class:done={isDone}
        class:active={isCurrent}
        aria-current={isCurrent ? "step" : undefined}
      >
        {#if canClick}
          <button
            type="button"
            class="secondary wizard-stepper-chip interactive"
            disabled={busy}
            aria-label={`Step ${item.id}: ${item.title}${isDone ? " (completed)" : ""}`}
            onclick={() => onSelect?.(item.id)}
          >
            <span class="wizard-stepper-num" aria-hidden="true">
              {#if isDone}
                <Check size={12} />
                <span class="wizard-stepper-done-digit">{item.id}</span>
              {:else}
                {item.id}
              {/if}
            </span>
            <span class="wizard-stepper-title">{item.title}</span>
          </button>
        {:else}
          <div
            class="wizard-stepper-chip"
            class:upcoming={!isCurrent && !isDone}
          >
            <span class="wizard-stepper-num" aria-hidden="true">
              {#if isDone}
                <Check size={12} />
                <span class="wizard-stepper-done-digit">{item.id}</span>
              {:else}
                {item.id}
              {/if}
            </span>
            <span class="wizard-stepper-title">{item.title}</span>
          </div>
        {/if}
      </li>
    {/each}
  </ol>

  {#if currentItem}
    <p class="wizard-stepper-caption muted" aria-live="polite">
      <span>Step {current} of {items.length}</span><span
        class="visually-hidden"
      >
        : {currentItem.title}
      </span>
    </p>
  {/if}
</nav>

<style>
  .wizard-stepper {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .wizard-stepper-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
    gap: 0.45rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .wizard-stepper-item {
    min-width: 0;
  }

  .wizard-stepper-chip {
    display: flex;
    gap: 0.55rem;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    min-height: 2.65rem;
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--muted);
    font-size: 0.88rem;
    font-weight: 600;
    line-height: 1.25;
    text-align: left;
  }

  button.wizard-stepper-chip.interactive {
    cursor: pointer;
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-sm, 0 1px 2px rgba(24, 34, 24, 0.08));
  }

  .wizard-stepper-done-digit {
    display: none;
  }

  button.wizard-stepper-chip.interactive:hover:not(:disabled) {
    border-color: var(--primary);
    color: var(--text);
  }

  .wizard-stepper-item.done .wizard-stepper-chip {
    color: var(--text);
    border-color: color-mix(in srgb, var(--primary) 35%, var(--line));
    background: color-mix(in srgb, var(--primary) 5%, var(--surface));
  }

  .wizard-stepper-item.active .wizard-stepper-chip {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 12%, var(--surface));
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--primary) 30%, transparent);
    color: var(--primary);
  }

  .wizard-stepper-num {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 1.55rem;
    height: 1.55rem;
    border-radius: 999px;
    background: var(--background);
    border: 1px solid var(--line);
    font-size: 0.8rem;
    font-weight: 700;
  }

  .wizard-stepper-item.done .wizard-stepper-num {
    border-color: var(--primary);
    background: color-mix(in srgb, var(--primary) 16%, var(--surface));
    color: var(--primary);
  }

  .wizard-stepper-item.active .wizard-stepper-num {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary, #fff);
  }

  .wizard-stepper-title {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wizard-stepper-caption {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 600;
  }

  @media (max-width: 39.99rem) {
    .wizard-stepper-list {
      display: flex;
      flex-wrap: nowrap;
      gap: 0.35rem;
    }

    .wizard-stepper-item {
      flex: 1 1 0;
    }

    .wizard-stepper-chip {
      justify-content: center;
      min-height: 2.4rem;
      padding: 0.4rem 0.35rem;
    }

    .wizard-stepper-num {
      width: auto;
      min-width: 1.7rem;
      padding: 0 0.3rem;
      gap: 0.15rem;
    }

    .wizard-stepper-done-digit {
      display: inline;
      font-size: 0.72rem;
    }

    .wizard-stepper-title {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  }
</style>
