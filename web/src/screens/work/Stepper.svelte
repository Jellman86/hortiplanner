<script lang="ts">
  // Quantities without a keyboard, for wet hands and gloves.
  let {
    value = $bindable(),
    invalidEntry = $bindable(),
    min = 1,
    max = 1_000_000,
    presets = [],
  }: {
    value: number;
    /** Bind to null to flag an unfinished count instead of rounding or clamping it on blur. */
    invalidEntry?: string | null;
    min?: number;
    max?: number;
    presets?: (number | { label: string; value: number })[];
  } = $props();

  const id = $props.id();
  let typing = $state(false);

  function choose(count: number) {
    if (invalidEntry !== undefined) invalidEntry = null;
    value = count;
  }

  function change(by: number) {
    choose(Math.min(max, Math.max(min, value + by)));
  }

  function typingInput(event: Event) {
    typing = true;
    const raw = (event.currentTarget as HTMLInputElement).value.trim();
    if (invalidEntry !== undefined) {
      const count = Number(raw);
      if (!raw || !Number.isInteger(count) || count < min || count > max) {
        invalidEntry = raw;
      } else {
        choose(count);
      }
      return;
    }
    if (!raw) return;
    const entered = Math.round(Number(raw));

    if (Number.isFinite(entered) && entered >= min && entered <= max) {
      value = entered;
    }
  }

  function typed(event: Event) {
    if (invalidEntry !== undefined) return;
    const entered = Number((event.currentTarget as HTMLInputElement).value);

    if (Number.isFinite(entered)) {
      value = Math.min(max, Math.max(min, Math.round(entered)));
    }
  }
</script>

<div class="stepper">
  <p class="stepper-value" aria-live="polite" data-testid="quantity">
    {invalidEntry != null ? "–" : value}
  </p>
  <div class="stepper-buttons">
    <button type="button" class="secondary" onclick={() => change(-10)}>
      −10
    </button>
    <button type="button" class="secondary" onclick={() => change(-1)}>
      −1
    </button>
    <button type="button" class="secondary" onclick={() => change(1)}>
      +1
    </button>
    <button type="button" class="secondary" onclick={() => change(10)}>
      +10
    </button>
  </div>
  {#if typing || invalidEntry != null}
    <label>
      How many
      <input
        type="number"
        inputmode="numeric"
        {min}
        {max}
        value={invalidEntry ?? value}
        aria-invalid={invalidEntry != null || undefined}
        aria-describedby={invalidEntry != null ? id : undefined}
        oninput={typingInput}
        onchange={typed}
      />
    </label>
    {#if invalidEntry != null}
      <p {id} class="problem">
        Enter a whole number from {min} to {max.toLocaleString("en-GB")}.
      </p>
    {/if}
  {:else}
    <button type="button" class="link-button" onclick={() => (typing = true)}>
      Type a number instead
    </button>
  {/if}
  {#if presets.length > 0}
    <div class="row">
      {#each presets
        .map( (preset) => (typeof preset === "number" ? { label: String(preset), value: preset } : preset) )
        .filter((preset) => preset.value <= max) as preset (preset.value)}
        <button
          type="button"
          class="secondary"
          onclick={() => choose(preset.value)}
        >
          {preset.label}
        </button>
      {/each}
    </div>
  {/if}
</div>
