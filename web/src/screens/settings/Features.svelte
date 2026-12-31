<script lang="ts">
  import CalendarCheck from "@lucide/svelte/icons/calendar-check";
  import Camera from "@lucide/svelte/icons/camera";
  import FileText from "@lucide/svelte/icons/file-text";
  import HandCoins from "@lucide/svelte/icons/hand-coins";
  import MapIcon from "@lucide/svelte/icons/map";
  import PoundSterling from "@lucide/svelte/icons/pound-sterling";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import Scissors from "@lucide/svelte/icons/scissors";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Tablet from "@lucide/svelte/icons/tablet";
  import Thermometer from "@lucide/svelte/icons/thermometer";
  import PageHeader from "../PageHeader.svelte";
  import {
    featureGroups,
    isOn,
    loadFeatures,
    setFeature,
    type Feature,
  } from "../../lib/features.svelte";
  import SaveResult from "./SaveResult.svelte";
  import { onMount } from "svelte";
  import { i18n } from "../../lib/i18n";

  // Parts of Hortiplanner a nursery may not use. Off hides them everywhere for everyone; their records are kept, so
  // turning one back on brings it all back.
  let { onBack }: { onBack: () => void } = $props();

  const icons: Record<Feature, typeof MapIcon> = {
    Assistant: Sparkles,
    BatchPhotos: Camera,
    BenchStations: Tablet,
    Climate: Thermometer,
    Costs: PoundSterling,
    Invoices: ReceiptText,
    Jobs: CalendarCheck,
    MotherPlants: Scissors,
    Passports: ShieldCheck,
    PlacesMap: MapIcon,
    Purchases: FileText,
    TraySales: HandCoins,
  };

  let busy = $state<Feature | null>(null);
  /** Why a switch flipped back, said under that switch. */
  let problem = $state<{ feature: Feature; text: string } | null>(null);

  onMount(() => void loadFeatures());

  async function toggle(input: HTMLInputElement, feature: Feature) {
    busy = feature;
    problem = null;

    try {
      const text = await setFeature(feature, input.checked);
      if (text) problem = { feature, text };
    } catch {
      problem = { feature, text: i18n.m.common.offline };
    } finally {
      busy = null;
      // Shows what's really saved, whether or not the change went through.
      input.checked = isOn(feature);
    }
  }
</script>

<main>
  <PageHeader
    title={i18n.m.settings.features.features}
    subtitle={i18n.m.settings.features.switchOffWhatTheNurseryDoesnt}
  />

  {#each featureGroups as group (group.features[0].feature)}
    <section class="stack tight feature-group">
      <h2 class="form-heading">{group.heading}</h2>
      <ul class="plain-list feature-list">
        {#each group.features as item (item.feature)}
          {@const on = isOn(item.feature)}
          {@const Icon = icons[item.feature]}
          <li>
            <label class="card feature-switch" class:off={!on}>
              <span class="feature-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <strong id="feature-{item.feature}-name">{item.label}</strong>
              <span class="switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={on}
                  aria-labelledby="feature-{item.feature}-name"
                  aria-describedby="feature-{item.feature}"
                  disabled={busy !== null}
                  onchange={(event) =>
                    toggle(event.currentTarget, item.feature)}
                />
                <!-- Both words take up room, so the switch is the same size either way in every language. -->
                <span class="switch-words" aria-hidden="true">
                  <span class="switch-on">{i18n.m.settings.features.on}</span>
                  <span class="switch-off">{i18n.m.settings.features.off}</span>
                </span>
              </span>
              <span class="muted feature-about" id="feature-{item.feature}">
                {item.about}
                {#if !on && item.whileOff}
                  <span class="feature-while-off">{item.whileOff}</span>
                {/if}
              </span>
            </label>
            {#if problem?.feature === item.feature}
              <SaveResult problem={problem.text} />
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
