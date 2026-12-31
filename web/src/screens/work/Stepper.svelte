<script lang="ts">
  import { flushSync } from "svelte";
  import { formatNumber, i18n } from "../../lib/i18n";

  // Quantities without a keyboard, for wet hands and gloves.
  let {
    value = $bindable(),
    invalidEntry = $bindable<string | null>(null),
    min = 1,
    max = 1_000_000,
    presets = [],
    overMaxMessage,
    label,
    labelHidden = false,
  }: {
    value: number;
    /** Holds the raw text while the typed number is empty or outside [min, max], so nothing is quietly clamped. */
    invalidEntry?: string | null;
    min?: number;
    max?: number;
    presets?: (number | { label: string; value: number })[];
    /** Optional plain sentence shown when someone types a number bigger than max. */
    overMaxMessage?: string;
    /** Accessible label for the typed number input. */
    label?: string;
    /** Hide the input label visually when the surrounding question already names the box. */
    labelHidden?: boolean;
  } = $props();

  const id = $props.id();
  let typing = $state(false);
  let input = $state<HTMLInputElement>();
  const inputLabel = $derived(label ?? i18n.m.tray.stepper.howMany);

  const errorText = $derived.by(() => {
    if (invalidEntry == null) {
      return "";
    }
    const raw = invalidEntry.trim();
    const entered = Number(raw);
    if (
      overMaxMessage &&
      raw !== "" &&
      Number.isFinite(entered) &&
      Number.isInteger(entered) &&
      entered > max
    ) {
      return overMaxMessage;
    }
    return i18n.t(i18n.m.tray.stepper.invalidRange, {
      min: formatNumber(min, i18n.locale),
      max: formatNumber(max, i18n.locale),
    });
  });

  function choose(count: number) {
    invalidEntry = null;
    value = count;
  }

  function change(by: number) {
    choose(Math.min(max, Math.max(min, value + by)));
  }

  function typeInstead() {
    typing = true;
    // Drawn and chosen within the tap itself: an iPhone only brings its keyboard up for a box focused there and then,
    // so waiting for the next frame would cost a second tap.
    flushSync();
    input?.focus();
    input?.select();
  }

  function typingInput(event: Event) {
    typing = true;
    const box = event.currentTarget as HTMLInputElement;
    const raw = box.value.trim();
    const count = Number(raw);
    if (
      box.validity?.badInput ||
      !raw ||
      !Number.isInteger(count) ||
      count < min ||
      count > max
    ) {
      invalidEntry = raw;
    } else {
      choose(count);
    }
  }
</script>

<div class="stepper">
  {#if invalidEntry == null}
    <!-- Once the number is in a box to type in, it doesn't need saying twice, but it's still read out as it changes. -->
    <p
      class="stepper-value"
      class:visually-hidden={typing}
      aria-live="polite"
      data-testid="quantity"
    >
      {value}
    </p>
  {/if}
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
  {#if typing || invalidEntry != null}
    <label>
      <span class:visually-hidden={labelHidden}>{inputLabel}</span>
      <input
        bind:this={input}
        type="number"
        inputmode="numeric"
        {min}
        {max}
        value={invalidEntry ?? value}
        aria-invalid={invalidEntry != null || undefined}
        aria-describedby={invalidEntry != null ? id : undefined}
        oninput={typingInput}
      />
    </label>
    {#if invalidEntry != null}
      <p {id} class="problem" role="alert">
        {errorText}
      </p>
    {/if}
  {:else}
    <button type="button" class="link-button" onclick={typeInstead}>
      {i18n.m.tray.stepper.typeInstead}
    </button>
  {/if}
</div>
