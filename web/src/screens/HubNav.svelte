<script lang="ts">
  import { helpCopy } from "../lib/helpCopy";
  import { getHubNav } from "../lib/hubNav";
  import { hubOf, listedPages, type HubPage } from "../lib/sections";
  import { tabStrip } from "../lib/tabStrip";
  import { tooltip } from "../lib/tooltip.svelte";

  // The row of buttons under a page's heading for the other pages in its place, such as Invoices and Customers under
  // Selling, or Plant health register and Consignments under Plant passports. Only when the place has more than one page
  // this person is shown, and never at a bench.
  let { page }: { page: HubPage } = $props();

  const nav = getHubNav();
  const hub = $derived(hubOf(page));
  const pages = $derived(nav ? listedPages(hub, nav.isOwner) : []);
</script>

{#if nav && !nav.atBench && pages.length > 1}
  <div class="hub-nav-shell">
    <nav
      class="hub-nav"
      aria-label={hub.label}
      use:tabStrip={{ page, count: pages.length }}
    >
      {#each pages as item (item.page)}
        <button
          aria-current={item.page === page ? "page" : undefined}
          use:tooltip={helpCopy.hubPages[
            item.page as keyof typeof helpCopy.hubPages
          ] ?? ""}
          onclick={() => nav.open(item.page)}
        >
          <item.icon size={16} aria-hidden="true" />
          {item.label}
        </button>
      {/each}
    </nav>
  </div>
{/if}
