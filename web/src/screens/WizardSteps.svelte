<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import { i18n } from "../lib/i18n";

  type StepDef = string | { id?: number; title: string };

  let {
    steps,
    current,
    label,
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

  const navLabel = $derived(label ?? i18n.m.nav.wizardSteps.defaultLabel);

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

<nav class="wizard-stepper" aria-label={navLabel}>
  <ol class="wizard-stepper-list" class:many={items.length > 4}>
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
            aria-label={i18n.t(
              isDone
                ? i18n.m.nav.wizardSteps.stepCompletedAria
                : i18n.m.nav.wizardSteps.stepAria,
              { id: item.id, title: item.title },
            )}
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
      <span>
        {i18n.t(i18n.m.nav.wizardSteps.caption, {
          current,
          total: items.length,
        })}
      </span><span class="wizard-stepper-caption-title">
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
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
    /* Every row as tall as the tallest, so a name that takes two lines doesn't leave its neighbours short. */
    grid-auto-rows: 1fr;
    gap: 0.45rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  /* Six steps in a form's column make two rows of three, rather than four and two. */
  .wizard-stepper-list.many {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
  }

  .wizard-stepper-item {
    display: flex;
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
    box-shadow: var(--shadow);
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

  /* The steps above carry their names wherever there's room for them, so here it's only read out. A phone shows
     numbers alone, and this says which step you're on. */
  @media (min-width: 40rem) {
    .wizard-stepper-caption-title {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  @media (pointer: coarse) {
    .wizard-stepper-chip {
      min-height: max(2.65rem, 44px);
    }
  }

  @media (max-width: 39.99rem) {
    .wizard-stepper-caption-title {
      color: var(--text);
    }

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
      min-height: max(2.6rem, 44px);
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
