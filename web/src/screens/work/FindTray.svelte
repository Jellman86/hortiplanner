<script lang="ts">
  import { api } from "../../api/client";
  import { findTrays } from "../../lib/findTray";
  import { formatNumber, i18n } from "../../lib/i18n";
  import { pathWords } from "../../lib/places";
  import { rememberContainers, rememberedContainers } from "../../lib/offline";
  import { lookupTimeoutMs, withTimeout } from "../../lib/timeout";
  import { stageLabel } from "../../lib/production";
  import { lineAmount } from "../../lib/sowing";
  import type { Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";

  // For trays with no label yet, or whose code nobody knows: find them by what's in them or where they are.
  let { onOpen }: { onOpen: (label: string) => void } = $props();

  let query = $state("");
  let containers = $state<Schemas["ContainerResponse"][]>(
    rememberedContainers(),
  );
  let fromDevice = $state(false);
  let fetched = false;

  const mostShown = 20;
  const found = $derived(findTrays(containers, query));
  const shown = $derived(found.slice(0, mostShown));

  // Fresh from the server when someone starts looking; what the device remembers otherwise.
  async function refresh() {
    if (fetched) {
      return;
    }

    fetched = true;

    try {
      const { data, response } = await withTimeout(lookupTimeoutMs, (signal) =>
        api.GET("/api/containers/active", { signal }),
      );

      if (response.ok && data) {
        containers = data;
        rememberContainers(data);
        fromDevice = false;
      } else {
        fetched = false;
        fromDevice = true;
      }
    } catch {
      // No signal: the remembered trays will do, and the next look tries again.
      fetched = false;
      fromDevice = true;
    }
  }

  const contents = (container: Schemas["ContainerResponse"]) =>
    container.contents
      .map(
        (line) =>
          `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
      )
      .join(", ") || i18n.m.home.lookup.emptyContainer;
</script>

<div class="find-tray stack tight">
  <label>
    {i18n.m.home.lookup.findTrayLabel}
    <input
      type="search"
      bind:value={query}
      onfocus={(event) => {
        void refresh();
        // On a phone the keyboard covers the lower half, so bring the box and its results up.
        const box = event.currentTarget;
        setTimeout(
          () => box.scrollIntoView({ behavior: "smooth", block: "start" }),
          300,
        );
      }}
      autocomplete="off"
      placeholder={i18n.m.home.lookup.findTrayPlaceholder}
    />
  </label>

  {#if query.trim()}
    {#if fromDevice}
      <p class="muted" role="status">
        {i18n.m.home.lookup.fromDeviceNotice}
      </p>
    {/if}
    {#if found.length === 0}
      <p class="muted">{i18n.m.home.lookup.findTrayEmpty}</p>
    {:else}
      <ul class="place-tree" aria-label={i18n.m.home.lookup.traysFoundAria}>
        {#each shown as container (container.id)}
          <li>
            <button
              class="place-row"
              onclick={() => onOpen(container.labelCode)}
            >
              <span class="plant-names">
                <strong>{contents(container)}</strong>
                <em>
                  {container.labelCode} · {container.locationName
                    ? pathWords(container.locationName)
                    : i18n.m.home.lookup.noPlaceRecorded}{container.stage
                    ? ` · ${stageLabel(container.stage)}`
                    : ""}
                </em>
              </span>
            </button>
          </li>
        {/each}
      </ul>
      {#if found.length > shown.length}
        <p class="muted">
          {i18n.t(i18n.m.home.lookup.showingFirst, {
            shown: formatNumber(shown.length, i18n.locale),
            total: formatNumber(found.length, i18n.locale),
          })}
        </p>
      {/if}
    {/if}
  {/if}
</div>
