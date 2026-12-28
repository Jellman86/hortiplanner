<script lang="ts">
  import PageHeader from "../PageHeader.svelte";
  import {
    featureInfo,
    isOn,
    loadFeatures,
    setFeature,
    type Feature,
  } from "../../lib/features.svelte";
  import { onMount } from "svelte";
  import { i18n } from "../../lib/i18n";

  // Parts of Hortiplanner a nursery may not use. Off hides them everywhere for everyone; their records are kept, so
  // turning one back on brings it all back.
  let { onBack }: { onBack: () => void } = $props();

  let busy = $state<Feature | null>(null);
  let problem = $state("");

  onMount(() => void loadFeatures());

  async function toggle(input: HTMLInputElement, feature: Feature) {
    busy = feature;
    problem = "";

    try {
      problem = await setFeature(feature, input.checked);
    } catch {
      problem = i18n.m.common.offline;
    } finally {
      busy = null;
      // Shows what's really saved, whether or not the change went through.
      input.checked = isOn(feature);
    }
  }
</script>

<main>
  <PageHeader title={i18n.m.settings.features.features} />
  <p class="muted">
    {i18n.m.settings.features.turnOffWhatTheNurseryDoesnt}
  </p>
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <ul class="plain-list feature-list">
    {#each featureInfo as item (item.feature)}
      {@const on = isOn(item.feature)}
      <li class="card feature-switch">
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={on}
            aria-describedby="feature-{item.feature}"
            disabled={busy !== null}
            onchange={(event) => toggle(event.currentTarget, item.feature)}
          />
          <span class="stack tight">
            <strong>{item.label}</strong>
            <span class="muted" id="feature-{item.feature}">
              {on ? item.whileOn : item.whileOff}
              {item.note ?? ""}
            </span>
          </span>
        </label>
      </li>
    {/each}
  </ul>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
