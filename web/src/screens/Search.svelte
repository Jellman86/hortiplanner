<script module lang="ts">
  import type { Schemas } from "../lib/types";

  // Kept while the app is open, so opening the search again shows results at once while they're fetched afresh. They
  // belong to whoever is signed in, and are dropped when someone else signs in on the same screen.
  const kept: {
    person: string | null;
    containers: Schemas["ContainerResponse"][] | null;
    plants: Schemas["PlantResponse"][] | null;
    places: Schemas["LocationResponse"][] | null;
    seedStock: Schemas["SeedStockResponse"][] | null;
    suppliers: Schemas["SupplierResponse"][] | null;
    purchases: Schemas["PurchaseResponse"][] | null;
    customers: Schemas["CustomerResponse"][] | null;
    invoices: Schemas["InvoiceSummary"][] | null;
  } = {
    person: null,
    containers: null,
    plants: null,
    places: null,
    seedStock: null,
    suppliers: null,
    purchases: null,
    customers: null,
    invoices: null,
  };
</script>

<script lang="ts">
  import { onMount, tick } from "svelte";
  import { api } from "../api/client";
  import { anyOn, isOn } from "../lib/features.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { i18n } from "../lib/i18n";
  import { narrowNav } from "../lib/screen";
  import { tooltip } from "../lib/tooltip.svelte";
  import {
    rememberContainers,
    rememberedContainers,
    rememberedPlaces,
    rememberPlaces,
  } from "../lib/offline";
  import {
    highlight,
    moreText,
    resultsSaid,
    search,
    wordsIn,
    type GroupName,
    type SearchResult,
    type SearchTarget,
  } from "../lib/search";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import CloudOff from "@lucide/svelte/icons/cloud-off";
  import Contact from "@lucide/svelte/icons/contact";
  import CornerDownLeft from "@lucide/svelte/icons/corner-down-left";
  import FileText from "@lucide/svelte/icons/file-text";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import Grid2x2 from "@lucide/svelte/icons/grid-2x2";
  import MapPin from "@lucide/svelte/icons/map-pin";
  import PackageOpen from "@lucide/svelte/icons/package-open";
  import ReceiptText from "@lucide/svelte/icons/receipt-text";
  import RouteIcon from "@lucide/svelte/icons/route";
  import ScanLine from "@lucide/svelte/icons/scan-line";
  import SearchIcon from "@lucide/svelte/icons/search";
  import Truck from "@lucide/svelte/icons/truck";
  import X from "@lucide/svelte/icons/x";

  // Search in the bar along the top, on a desk: a button that opens a panel just beneath it, also opened with Ctrl+K
  // (or ⌘K on a Mac). It searches what this person can already see in Hortiplanner, so nothing new is shown to anyone.
  let {
    personId,
    isOwner,
    canAsk,
    onGo,
  }: {
    personId: string;
    isOwner: boolean;
    canAsk: boolean;
    onGo: (target: SearchTarget) => void;
  } = $props();

  const icons: Record<GroupName, typeof SearchIcon> = {
    label: ScanLine,
    trays: Grid2x2,
    batches: RouteIcon,
    plants: Flower2,
    seedStock: PackageOpen,
    places: MapPin,
    suppliers: Truck,
    purchases: ReceiptText,
    customers: Contact,
    invoices: FileText,
    pages: ArrowRight,
  };

  const mac = /Mac|iPhone|iPad/u.test(
    navigator.platform || navigator.userAgent,
  );
  const shortcut = mac ? "⌘K" : "Ctrl+K";

  let button = $state<HTMLButtonElement>();
  let panel = $state<HTMLElement>();
  let input = $state<HTMLInputElement>();
  let list = $state<HTMLElement>();
  let open = $state(false);
  let query = $state("");
  let activeKey = $state<string | null>(null);
  let place = $state<{
    top: number;
    left: number;
    width: number;
    maxHeight: number | null;
  }>({ top: 0, left: 0, width: 0, maxHeight: null });
  // Whether a result was chosen, so closing doesn't take focus back to the button: the new screen takes it.
  let chose = false;
  let focusWasInside = false;

  // svelte-ignore state_referenced_locally
  if (kept.person !== personId) {
    Object.assign(kept, {
      person: personId,
      containers: null,
      plants: null,
      places: null,
      seedStock: null,
      suppliers: null,
      purchases: null,
      customers: null,
      invoices: null,
    });
  }

  let containers = $state(kept.containers ?? []);
  let plants = $state(kept.plants ?? []);
  let places = $state(kept.places ?? []);
  let seedStock = $state(kept.seedStock ?? []);
  let suppliers = $state(kept.suppliers ?? []);
  let purchases = $state(kept.purchases ?? []);
  let customers = $state(kept.customers ?? []);
  let invoices = $state(kept.invoices ?? []);
  // "loading" only until the first answer, so results already known aren't hidden while they're fetched afresh.
  let records = $state<"loading" | "ready" | "unavailable">(
    kept.containers && kept.plants && kept.places ? "ready" : "loading",
  );
  let partly = $state(false);

  const groups = $derived(
    search(
      query,
      {
        containers,
        plants,
        places,
        seedStock,
        suppliers: isOwner ? suppliers : [],
        purchases: isOwner && isOn("Purchases") ? purchases : [],
        customers: isOwner && anyOn("Invoices", "Passports") ? customers : [],
        invoices: isOwner && isOn("Invoices") ? invoices : [],
      },
      { isOwner, canAsk, isPhone: narrowNav.current },
    ),
  );
  const results = $derived(groups.flatMap((group) => group.results));
  const typed = $derived(wordsIn(query).length > 0);
  // Nothing is chosen until something is typed or an arrow pressed, so opening Search and pressing Enter goes nowhere.
  const active = $derived(
    results.find((each) => each.key === activeKey) ??
      (typed ? results[0] : null) ??
      null,
  );
  const said = $derived(
    records === "loading" ? "" : resultsSaid(groups, query),
  );

  const optionId = (result: SearchResult) =>
    `search-option-${result.key.replace(/[^\w-]/gu, "-")}`;

  async function load() {
    const canPurchases = isOwner && isOn("Purchases");
    const canCustomers = isOwner && anyOn("Invoices", "Passports");
    const canInvoices = isOwner && isOn("Invoices");

    const [
      trays,
      plantList,
      placeList,
      seedStockList,
      supplierList,
      purchaseList,
      customerList,
      invoiceList,
    ] = await Promise.all([
      api.GET("/api/containers/active").catch(() => null),
      api.GET("/api/plants").catch(() => null),
      api.GET("/api/locations").catch(() => null),
      api.GET("/api/seed-stock").catch(() => null),
      isOwner
        ? api.GET("/api/suppliers").catch(() => null)
        : Promise.resolve(null),
      canPurchases
        ? api.GET("/api/purchases").catch(() => null)
        : Promise.resolve(null),
      canCustomers
        ? api.GET("/api/customers").catch(() => null)
        : Promise.resolve(null),
      canInvoices
        ? api.GET("/api/invoices").catch(() => null)
        : Promise.resolve(null),
    ]);

    const freshTrays = trays?.response.ok ? trays.data : undefined;
    const freshPlants = plantList?.response.ok ? plantList.data : undefined;
    const freshPlaces = placeList?.response.ok ? placeList.data : undefined;
    const freshSeedStock = seedStockList?.response.ok
      ? seedStockList.data
      : undefined;
    const freshSuppliers = supplierList?.response.ok
      ? supplierList.data
      : undefined;
    const freshPurchases = purchaseList?.response.ok
      ? purchaseList.data
      : undefined;
    const freshCustomers = customerList?.response.ok
      ? customerList.data
      : undefined;
    const freshInvoices = invoiceList?.response.ok
      ? invoiceList.data
      : undefined;

    if (freshTrays) {
      containers = kept.containers = freshTrays;
      rememberContainers(freshTrays);
    } else if (!kept.containers) {
      // Without a signal, the trays this device last saw will do, as they do for finding a tray on Record work.
      containers = rememberedContainers();
    }

    if (freshPlaces) {
      places = kept.places = freshPlaces;
      rememberPlaces(freshPlaces);
    } else if (!kept.places) {
      places = rememberedPlaces() as Schemas["LocationResponse"][];
    }

    if (freshPlants) {
      plants = kept.plants = freshPlants;
    }

    if (freshSeedStock) {
      seedStock = kept.seedStock = freshSeedStock;
    }

    if (freshSuppliers) {
      suppliers = kept.suppliers = freshSuppliers;
    }

    if (freshPurchases) {
      purchases = kept.purchases = freshPurchases;
    }

    if (freshCustomers) {
      customers = kept.customers = freshCustomers;
    }

    if (freshInvoices) {
      invoices = kept.invoices = freshInvoices;
    }

    const any =
      containers.length > 0 ||
      places.length > 0 ||
      plants.length > 0 ||
      seedStock.length > 0 ||
      suppliers.length > 0 ||
      purchases.length > 0 ||
      customers.length > 0 ||
      invoices.length > 0;
    partly =
      !freshTrays ||
      !freshPlants ||
      !freshPlaces ||
      !freshSeedStock ||
      (isOwner && !freshSuppliers) ||
      (canPurchases && !freshPurchases) ||
      (canCustomers && !freshCustomers) ||
      (canInvoices && !freshInvoices);
    records =
      !freshTrays && !freshPlants && !freshPlaces && !any
        ? "unavailable"
        : "ready";
  }

  /**
   * On a desk, just under the button, lined up with its right edge, and never past the sidebar or the window's edge.
   * On a phone, a sheet the width of the screen just under the bar along the top, ending above the bar along the
   * bottom, or above the keyboard while it's up, so the results scroll within what can be seen.
   */
  function anchor() {
    if (!button) {
      return;
    }

    if (matchMedia("(max-width: 899px)").matches) {
      const top =
        document.querySelector(".topbar")?.getBoundingClientRect().bottom ??
        button.getBoundingClientRect().bottom;
      const seen = window.visualViewport;
      const keyboardOrWindow = seen
        ? seen.offsetTop + seen.height
        : window.innerHeight;
      const bottomBar =
        document.querySelector(".bottom-nav")?.getBoundingClientRect().top ??
        window.innerHeight;
      place = {
        top,
        left: 0,
        width: window.innerWidth,
        maxHeight: Math.max(
          160,
          Math.min(keyboardOrWindow, bottomBar) - top - 8,
        ),
      };
      return;
    }

    const box = button.getBoundingClientRect();
    const sidebar =
      document.querySelector(".sidebar")?.getBoundingClientRect().right ?? 0;
    const gutter = 16;
    const width = Math.min(640, window.innerWidth - sidebar - gutter * 2);
    const left = Math.min(
      Math.max(box.right - width, sidebar + gutter),
      window.innerWidth - width - gutter,
    );
    place = { top: box.bottom + 6, left, width, maxHeight: null };
  }

  function show() {
    if (!open) {
      panel?.showPopover();
    }
  }

  function hide() {
    if (open) {
      panel?.hidePopover();
    }
  }

  // Set up before it shows, so nothing typed straight after opening is cleared away.
  function opening(event: ToggleEvent) {
    open = event.newState === "open";

    if (open) {
      chose = false;
      query = "";
      activeKey = null;
      anchor();
      void load().catch(() => {
        records = records === "loading" ? "unavailable" : records;
      });
    } else {
      focusWasInside = !!panel?.contains(document.activeElement);
    }
  }

  function toggled(event: ToggleEvent) {
    if (event.newState === "open") {
      input?.focus();
    } else if (!chose) {
      // Back to the button, as with any menu, when focus was in the panel.
      const focused = document.activeElement;
      if (focusWasInside || !focused || focused === document.body) {
        button?.focus();
      }
    }
  }

  function choose(result: SearchResult | null) {
    if (!result) {
      return;
    }

    chose = true;
    hide();
    onGo(result.target);
  }

  function step(by: number) {
    if (results.length === 0) {
      return;
    }

    const at = active ? results.indexOf(active) : by > 0 ? -1 : 0;
    const next = (at + by + results.length) % results.length;
    activeKey = results[next].key;
    reveal(activeKey);
  }

  /** Keeps the chosen row in view as the arrow keys move through a long list; a pointer moving over one doesn't. */
  function reveal(key: string) {
    void tick().then(() =>
      list
        ?.querySelector(`[data-key="${CSS.escape(key)}"]`)
        ?.scrollIntoView({ block: "nearest" }),
    );
  }

  function keydown(event: KeyboardEvent) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        step(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        step(-1);
        break;
      case "PageDown":
        event.preventDefault();
        step(5);
        break;
      case "PageUp":
        event.preventDefault();
        step(-5);
        break;
      case "Enter":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        hide();
        break;
      case "Tab":
        // Tabbing on leaves the panel for the next thing in the bar, then closes it so it isn't left open behind.
        chose = true;
        setTimeout(hide);
        break;
    }
  }

  onMount(() => {
    const shortcutPressed = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === "k" &&
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (open) {
          input?.focus();
          input?.select();
        } else {
          show();
        }
      }
    };
    const resized = () => open && anchor();

    window.addEventListener("keydown", shortcutPressed);
    window.addEventListener("resize", resized);
    // A phone's keyboard coming up or going down changes what can be seen, not the window.
    window.visualViewport?.addEventListener("resize", resized);
    window.visualViewport?.addEventListener("scroll", resized);
    return () => {
      window.removeEventListener("keydown", shortcutPressed);
      window.removeEventListener("resize", resized);
      window.visualViewport?.removeEventListener("resize", resized);
      window.visualViewport?.removeEventListener("scroll", resized);
    };
  });
</script>

<button
  bind:this={button}
  class="icon-button topbar-search"
  aria-label={i18n.m.ask.search.buttonLabel}
  use:tooltip={open ? "" : helpCopy.topbar.search}
  aria-keyshortcuts="Control+K Meta+K"
  aria-expanded={open}
  aria-controls="search-panel"
  popovertarget="search-panel"
>
  <SearchIcon size={17} aria-hidden="true" />
  <span class="topbar-words" aria-hidden="true">
    {i18n.m.ask.search.buttonLabel}
  </span>
  <kbd class="topbar-search-kbd" aria-hidden="true" data-shortcut={shortcut}
  ></kbd>
</button>

<div
  id="search-panel"
  class="search-panel"
  popover="auto"
  role="dialog"
  aria-label={i18n.m.ask.search.dialogAria}
  bind:this={panel}
  onbeforetoggle={opening}
  ontoggle={toggled}
  style:top="{place.top}px"
  style:left="{place.left}px"
  style:width="{place.width}px"
  style:max-height={place.maxHeight === null
    ? undefined
    : `${place.maxHeight}px`}
>
  <div class="search-field">
    <SearchIcon size={20} aria-hidden="true" />
    <input
      bind:this={input}
      bind:value={query}
      oninput={() => (activeKey = null)}
      onkeydown={keydown}
      type="text"
      role="combobox"
      aria-label={i18n.m.ask.search.inputPlaceholder}
      aria-autocomplete="list"
      aria-expanded={results.length > 0}
      aria-controls="search-results"
      aria-activedescendant={active ? optionId(active) : undefined}
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      enterkeyhint="go"
      placeholder={i18n.m.ask.search.inputPlaceholder}
    />
    <kbd class="search-key" aria-hidden="true">{i18n.m.ask.search.escKey}</kbd>
    <!-- A phone has no Escape key, so the sheet has a way to close. -->
    <button
      type="button"
      class="icon-button search-close"
      aria-label={i18n.m.ask.search.closeAria}
      onclick={hide}
    >
      <X size={20} aria-hidden="true" />
    </button>
  </div>

  <div class="search-body" bind:this={list}>
    {#if typed && records === "unavailable"}
      <p class="search-state" role="status">
        <CloudOff size={18} aria-hidden="true" />
        <span>
          {i18n.m.ask.search.unavailable}
        </span>
      </p>
    {:else if typed && records === "ready" && partly}
      <p class="search-state" role="status">
        <CloudOff size={18} aria-hidden="true" />
        <span>
          {i18n.m.ask.search.partlyOffline}
        </span>
      </p>
    {/if}

    <div
      id="search-results"
      role="listbox"
      aria-label={typed
        ? i18n.m.ask.search.resultsAria
        : i18n.m.ask.search.suggestionsAria}
    >
      {#each groups as group (group.name)}
        {@const GroupIcon = icons[group.name]}
        <div
          class="search-group"
          role="group"
          aria-labelledby="search-group-{group.name}"
        >
          <div
            class="search-group-heading"
            id="search-group-{group.name}"
            role="presentation"
          >
            {group.heading}
          </div>
          {#each group.results as result (result.key)}
            {@const Icon = result.icon ?? GroupIcon}
            <div
              id={optionId(result)}
              data-key={result.key}
              class="search-option"
              role="option"
              tabindex="-1"
              aria-selected={active?.key === result.key}
              onmousedown={(event) => event.preventDefault()}
              onmousemove={() => (activeKey = result.key)}
              onclick={() => choose(result)}
              onkeydown={keydown}
            >
              <span class="search-option-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span class="search-option-words">
                <span class="search-option-title">
                  {#each highlight(result.title, query) as part, index (index)}{#if part.hit}<mark>
                        {part.text}
                      </mark>{:else}{part.text}{/if}{/each}
                </span>
                <span class="search-option-detail">
                  {result.detail}{#if result.why}<span class="search-why">
                      {` · ${result.why}`}
                    </span>{/if}
                </span>
              </span>
              {#if result.code}
                <span class="search-code">
                  {#each highlight(result.code, query) as part, index (index)}{#if part.hit}<mark>
                        {part.text}
                      </mark>{:else}{part.text}{/if}{/each}
                </span>
              {/if}
              <span class="search-enter" aria-hidden="true">
                <CornerDownLeft size={16} />
              </span>
            </div>
          {/each}
          {#if group.more > 0}
            <p class="search-more">{moreText(group)}</p>
          {/if}
        </div>
      {/each}
    </div>

    {#if typed && records === "loading"}
      <p class="search-state" role="status">
        <span class="search-spinner" aria-hidden="true"></span>
        <span>{i18n.m.ask.search.loading}</span>
      </p>
    {:else if typed && results.length === 0}
      <div class="search-empty">
        <p>{i18n.t(i18n.m.ask.search.emptyTitle, { query: query.trim() })}</p>
        <p class="muted">
          {i18n.m.ask.search.emptyHint}
        </p>
      </div>
    {/if}
  </div>

  <p class="search-hints" aria-hidden="true">
    {#each i18n.parts( i18n.m.ask.search.keyboardHints, { up: "↑", down: "↓", enter: "Enter", shortcut } ) as part, index (index)}{#if part.key}<kbd>
          {part.text}
        </kbd>{:else}{part.text}{/if}{/each}
  </p>
  <p class="visually-hidden" aria-live="polite" aria-atomic="true">{said}</p>
</div>
