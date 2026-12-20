<script module lang="ts">
  import type { DraftLine } from "../../lib/invoices";

  /** An invoice left half written to fill in something it needs, kept until Invoices is opened again. */
  let kept: {
    requestId: string;
    customerId: string;
    notes: string;
    lines: DraftLine[];
    standardRate: number;
    reducedRate: number;
  } | null = null;
</script>

<script lang="ts">
  import HubNav from "../HubNav.svelte";
  import FileDown from "@lucide/svelte/icons/file-down";
  import Coins from "@lucide/svelte/icons/coins";
  import Ban from "@lucide/svelte/icons/ban";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isoDay } from "../../lib/days";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dayLabel, shortDayLabel } from "../../lib/dates";
  import {
    invoiceNumber,
    catalogueNet,
    changeRate,
    creditedSentence,
    standing,
    totals,
    plantRate,
    vatChoices,
    missingFromInvoices,
    type InvoiceSummary,
  } from "../../lib/invoices";
  import { isBatchForSale } from "../../lib/batchPurpose";
  import { byContainer } from "../../lib/places";
  import type { Column } from "../../lib/table";
  import { attempt, type Schemas } from "../../lib/types";
  import { money, plantName } from "../../lib/work";
  import DataTable from "../DataTable.svelte";

  let {
    onBack,
    startNew = false,
    onNewCustomer,
    onOpenNurseryDetails,
  }: {
    onBack: () => void;
    startNew?: boolean;
    /** Opens Customers, ready to add one. */
    onNewCustomer?: () => void;
    /** Opens Settings, Nursery details, where the VAT number is kept. */
    onOpenNurseryDetails?: () => void;
  } = $props();

  let invoices = $state<InvoiceSummary[]>([]);
  let customers = $state<Schemas["CustomerResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let stock = $state<Schemas["ProductionRow"][]>([]);
  let vatRegistered = $state(false);
  // What an invoice must show that Nursery details doesn't have yet, in words.
  let missing = $state("");
  // The rates set under Settings, Nursery details, for a new line's choices.
  let standardRate = $state(20);
  let reducedRate = $state(5);
  let writing = $state(false);
  // A new invoice waits for the nursery's VAT details, so its first line starts at the right rate.
  let loaded = $state(false);

  crumbs(() => (writing ? [{ label: "New invoice" }] : []));
  let customerId = $state("");
  let notes = $state("");
  let lines = $state<DraftLine[]>([]);
  let problem = $state("");
  // The invoice just issued, or the credit note just made and the invoice it cancelled.
  let issued = $state<{
    id: string;
    number: number;
    cancels?: number | string;
  } | null>(null);
  let requestId: string = crypto.randomUUID();
  let busy = $state(false);

  type InvoiceFilter = "all" | "unpaid" | "paid" | "credited";

  const filterOptions: { value: InvoiceFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "unpaid", label: "Unpaid" },
    { value: "paid", label: "Paid" },
    { value: "credited", label: "Credited" },
  ];

  let search = $state("");
  let statusFilter = $state<InvoiceFilter>("all");

  function invoiceBucket(
    invoice: InvoiceSummary,
  ): Exclude<InvoiceFilter, "all"> {
    if (invoice.kind === "CreditNote" || invoice.credited) {
      return "credited";
    }
    if (invoice.paidOn) {
      return "paid";
    }
    return "unpaid";
  }

  const searchedInvoices = $derived.by(() => {
    const query = search.trim().toLowerCase();
    if (!query) return invoices;
    const numberQuery = query.replace(/^#+/u, "");
    return invoices.filter(
      (invoice) =>
        invoice.customerName.toLowerCase().includes(query) ||
        (numberQuery !== "" &&
          (invoiceNumber(invoice.number).toLowerCase().includes(numberQuery) ||
            String(invoice.number).toLowerCase().includes(numberQuery))),
    );
  });

  const filterCounts = $derived.by(() => {
    const counts: Record<InvoiceFilter, number> = {
      all: searchedInvoices.length,
      unpaid: 0,
      paid: 0,
      credited: 0,
    };
    for (const invoice of searchedInvoices) {
      counts[invoiceBucket(invoice)] += 1;
    }
    return counts;
  });

  const filteredInvoices = $derived(
    statusFilter === "all"
      ? searchedInvoices
      : searchedInvoices.filter(
          (invoice) => invoiceBucket(invoice) === statusFilter,
        ),
  );

  // Worked out when it's asked for, as this screen can be left open past midnight.
  const today = () => isoDay(new Date());

  // The form can open before the customers have loaded; choose the first once they have.
  $effect(() => {
    if (writing && !customerId && customers.length > 0) {
      customerId = customers[0].id;
    }
  });
  const sums = $derived(totals(lines));
  const setProblem = (message: string) => (problem = message);

  const standingOf = (invoice: InvoiceSummary) =>
    standing(
      invoice,
      today(),
      invoices.find((other) => other.id === invoice.creditsInvoiceId)?.number,
    );

  const columns: Column<InvoiceSummary>[] = [
    {
      label: "No.",
      value: (row) => Number(row.number),
      text: (row) => invoiceNumber(row.number),
      numeric: true,
    },
    {
      label: "Date",
      value: (row) => row.issuedOn,
      text: (row) => shortDayLabel(row.issuedOn),
      nowrap: true,
    },
    { label: "Customer", value: (row) => row.customerName },
    {
      label: "Total",
      value: (row) => Number(row.total),
      text: (row) => money(Number(row.total)),
      numeric: true,
    },
    { label: "Standing", value: (row) => standingOf(row) },
  ];

  async function load() {
    invoices = (await api.GET("/api/invoices")).data ?? [];
    customers = (await api.GET("/api/customers")).data ?? [];
    plants = (await api.GET("/api/plants")).data ?? [];
    potSizes = (await api.GET("/api/pot-sizes")).data ?? [];
    stock = (await api.GET("/api/production")).data ?? [];
    const nursery = (await api.GET("/api/settings/nursery")).data;
    vatRegistered = nursery?.vatRegistered ?? false;
    missing = nursery ? missingFromInvoices(nursery, vatRegistered) : "";

    if (vatRegistered) {
      const rates = (await api.GET("/api/settings/vat-rates")).data;
      standardRate = Number(rates?.standard ?? 20);
      reducedRate = Number(rates?.reduced ?? 5);
    }

    loaded = true;
  }

  onMount(
    () =>
      void attempt(async () => {
        await load();
        if (kept) carryOn(kept);
        else if (startNew) start();
      }, setProblem),
  );

  /**
   * The rates changed, or the nursery stopped being registered for VAT, while this invoice was being written. The
   * rates are fetched again and each line moved to the matching new rate, so what's shown is what would be charged.
   */
  async function ratesChanged(): Promise<string> {
    const oldStandard = standardRate;
    const oldReduced = reducedRate;
    await load();
    moveToNewRates(oldStandard, oldReduced);

    return vatRegistered
      ? "The VAT rates changed while you were writing this invoice. Please check the VAT on each line and issue it again."
      : "The nursery is no longer registered for VAT, so the VAT has been taken off each line. Please check the invoice and issue it again.";
  }

  function moveToNewRates(oldStandard: number, oldReduced: number) {
    lines = lines.map((line) =>
      !vatRegistered
        ? changeRate(line, 0, false)
        : line.vatRate === oldStandard
          ? changeRate(line, standardRate, true)
          : line.vatRate === oldReduced
            ? changeRate(line, reducedRate, true)
            : line,
    );
  }

  /** Goes to fill in something this invoice needs, keeping what's been written. */
  function leaveFor(go: () => void) {
    kept = {
      requestId,
      customerId,
      notes,
      lines: $state.snapshot(lines),
      standardRate,
      reducedRate,
    };
    go();
  }

  /** Opens the invoice that was left half written. */
  function carryOn(draft: NonNullable<typeof kept>) {
    kept = null;
    requestId = draft.requestId;
    writing = true;
    customerId = draft.customerId;
    notes = draft.notes;
    lines = draft.lines;
    moveToNewRates(draft.standardRate, draft.reducedRate);
  }

  const emptyLine = (): DraftLine => ({
    description: "",
    quantity: 1,
    unitPrice: 0,
    vatRate: vatRegistered ? standardRate : 0,
    plantId: null,
    containerId: null,
    batchId: null,
  });

  function start() {
    requestId = crypto.randomUUID();
    writing = true;
    issued = null;
    problem = "";
    customerId = customers[0]?.id ?? "";
    notes = "";
    lines = [emptyLine()];
  }

  /** Choosing a plant and pot size fills in the description and price from the catalogue. */
  function choosePlant(index: number, value: string) {
    const [plantId, potSizeId] = value.split("|");
    const plant = plants.find((item) => item.id === plantId);

    if (!plant) {
      // Back to something that isn't on the plant list: the line goes back to the rate a new line starts at, and
      // keeps what was typed.
      lines[index] = {
        ...lines[index],
        plantId: null,
        vatRate: vatRegistered ? standardRate : 0,
        catalogueGross: null,
        containerId: null,
        batchId: null,
      };
      return;
    }

    const size = potSizes.find((item) => item.id === potSizeId);
    const price = plant.prices.find((item) => item.potSizeId === potSizeId);
    // The line starts at the plant's own VAT rate, and its catalogue price is worked back from that rate.
    const vatRate = plantRate(
      plant.vatBand,
      standardRate,
      reducedRate,
      vatRegistered,
    );
    lines[index] = {
      ...lines[index],
      plantId: plant.id,
      description: `${plantName(plant.commonName, plant.variety)}${size ? ` ${size.name}` : ""}`,
      vatRate,
      unitPrice: price
        ? catalogueNet(Number(price.price), vatRate, vatRegistered)
        : lines[index].unitPrice,
      catalogueGross: price ? Number(price.price) : null,
      containerId: null,
      batchId: null,
    };
  }

  const plantChoices = $derived(
    plants.flatMap((plant) =>
      plant.prices.length > 0
        ? plant.prices.map((price) => ({
            value: `${plant.id}|${price.potSizeId}`,
            label: `${plantName(plant.commonName, plant.variety)}, ${potSizes.find((size) => size.id === price.potSizeId)?.name ?? ""}`,
          }))
        : [
            {
              value: `${plant.id}|`,
              label: plantName(plant.commonName, plant.variety),
            },
          ],
    ),
  );

  const traysOf = (plantId: string | null) =>
    plantId
      ? byContainer(
          // A tray nobody has counted has nothing to take from yet, and non-sale stock cannot be invoiced.
          stock.filter(
            (row) =>
              row.plantId === plantId &&
              !row.notCounted &&
              isBatchForSale(row.purpose),
          ),
        ).map((rows) => rows[0])
      : [];

  function chooseTray(index: number, value: string) {
    const row = stock.find(
      (item) => `${item.containerId}|${item.batchId}` === value,
    );
    lines[index] = {
      ...lines[index],
      containerId: row?.containerId ?? null,
      batchId: row?.batchId ?? null,
    };
  }

  const issue = (event: SubmitEvent) => {
    event.preventDefault();

    if (
      !confirm(
        "Issue this invoice? Once issued it can't be changed, only cancelled with a credit note.",
      )
    ) {
      return;
    }

    return attempt(async () => {
      busy = true;

      try {
        const { data, error, response } = await api.POST("/api/invoices", {
          body: {
            id: requestId,
            customerId,
            // The server dates it, so a wrong clock on this device can't misdate an invoice nobody can change.
            issuedOn: null,
            notes: notes || null,
            lines: lines.map((line) => {
              const sent = { ...line };
              delete sent.catalogueGross;
              return sent;
            }),
          },
        });

        if (response.ok && data) {
          issued = { id: data.id, number: Number(data.number) };
          writing = false;
          problem = "";
          await load();
        } else {
          const refused = (error as { problem?: string } | undefined)?.problem;

          if (refused === "VatRate") {
            problem = await ratesChanged();
            return;
          }

          if (refused === "IdInUse") {
            await showAlreadyIssued();
            return;
          }

          if (refused === "PlantHealthHold") {
            problem =
              (error as { message?: string } | undefined)?.message ??
              "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.";
            return;
          }

          if (refused === "NotForSale") {
            problem =
              (error as { message?: string } | undefined)?.message ??
              "Display, seed saving and personal use batches cannot be added to a trade invoice.";
            return;
          }

          problem =
            response.status === 409
              ? "One of the trays doesn't have that many plants. Please check how many you are taking from each tray."
              : "Please check every line has a description, a quantity and a price.";
        }
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  /** The invoice was issued the first time, though the reply never arrived, and has been changed here since. */
  async function showAlreadyIssued() {
    await load();
    const first = invoices.find((invoice) => invoice.id === requestId);

    if (!first) {
      problem =
        "This invoice may already have been issued. Please cancel, and look for it in the list of invoices before writing it again.";
      return;
    }

    issued = { id: first.id, number: Number(first.number) };
    writing = false;
    problem = `Invoice ${invoiceNumber(first.number)} was already issued the first time, before your latest changes, so they aren't on it. Please open it and check it. If it's wrong, cancel it and write a new one.`;
  }

  /** Back to the list, read again in case this invoice was issued but the reply never arrived. */
  function stopWriting() {
    writing = false;
    return attempt(load, setProblem);
  }

  const setPaid = (invoice: InvoiceSummary, paid: boolean) =>
    attempt(async () => {
      await api.POST("/api/invoices/{id}/paid", {
        params: { path: { id: invoice.id } },
        body: { paidOn: paid ? today() : null },
      });
      await load();
    }, setProblem);

  const credit = (invoice: InvoiceSummary) => {
    if (
      !confirm(
        `Cancel invoice ${invoiceNumber(invoice.number)} with a credit note? Any plants it took go back in their trays.`,
      )
    ) {
      return;
    }

    return attempt(async () => {
      const { data, response, error } = await api.POST(
        "/api/invoices/{id}/credit",
        { params: { path: { id: invoice.id } } },
      );
      const why = (error as { problem?: string } | undefined)?.problem;

      // Whatever was said about the last invoice issued is out of date now.
      issued =
        response.ok && data
          ? {
              id: data.id,
              number: Number(data.number),
              cancels: invoice.number,
            }
          : null;
      problem = response.ok
        ? ""
        : why === "AlreadyCredited"
          ? "That invoice already has a credit note."
          : why === "SeedOnly"
            ? "The plants would go back to a tray in a seed store or box. Move the tray to a greenhouse, bench or bed first."
            : why === "PlantsOnSite"
              ? "Its plants would go back to a tray on a site, and trays can't stand on a site. Move that tray to a greenhouse, bench or bed first."
              : "The plants couldn't go back in their trays, so no credit note was made.";
      await load();
    }, setProblem);
  };
</script>

{#snippet rowActions(invoice: InvoiceSummary)}
  <a
    class="small-button"
    href="/api/invoices/{invoice.id}/pdf"
    target="_blank"
    rel="noopener"
  >
    <FileDown size={16} aria-hidden="true" /> Open the PDF
  </a>
  {#if invoice.kind === "Invoice" && !invoice.credited}
    {#if invoice.paidOn}
      <button class="link-button" onclick={() => setPaid(invoice, false)}>
        <Coins size={16} aria-hidden="true" />Mark as not paid
      </button>
    {:else}
      <button class="link-button" onclick={() => setPaid(invoice, true)}>
        <Coins size={16} aria-hidden="true" />Mark paid
      </button>
    {/if}
    <button class="link-button danger-link" onclick={() => credit(invoice)}>
      <Ban size={16} aria-hidden="true" />Cancel the invoice
    </button>
  {/if}
{/snippet}

<main class:page-form={writing} class:page-wide={!writing}>
  <h1>{writing ? "New invoice" : "Invoices"}</h1>
  {#if !writing}<HubNav page="invoices" />{/if}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if issued}
    <div class="card done" role="status">
      <strong class="done-heading">
        {issued.cancels != null
          ? creditedSentence(issued.number, issued.cancels)
          : `Invoice ${invoiceNumber(issued.number)} has been issued.`}
      </strong>
      <a
        class="button"
        href="/api/invoices/{issued.id}/pdf"
        target="_blank"
        rel="noopener"
      >
        <FileDown size={16} aria-hidden="true" />
        {issued.cancels != null ? "Open the credit note" : "Open the PDF"}
      </a>
    </div>
  {/if}

  {#if writing}
    <form class="stack" onsubmit={issue}>
      {#if missing}
        <div class="card caution stack tight" role="status">
          <p>{missing}</p>
          {#if onOpenNurseryDetails}
            {#if customers.length > 0}
              <p>
                What you've written is kept for when you come back to Invoices.
              </p>
            {/if}
            <div>
              <button
                type="button"
                class="secondary"
                onclick={() => leaveFor(onOpenNurseryDetails)}
              >
                Go to Nursery details <ArrowRight
                  size={16}
                  aria-hidden="true"
                />
              </button>
            </div>
          {/if}
        </div>
      {/if}
      <div class="form-card stack">
        {#if loaded && customers.length === 0}
          <p>
            You need a customer before you can write an invoice, and there are
            none yet. Add one, then come back to Invoices to write it.
          </p>
          {#if onNewCustomer}
            <div>
              <button type="button" onclick={() => leaveFor(onNewCustomer)}>
                <Plus size={16} aria-hidden="true" />Add a customer
              </button>
            </div>
          {/if}
        {:else}
          <div class="customer-picker">
            <label>
              Customer
              <select bind:value={customerId} required>
                {#each customers as customer (customer.id)}
                  <option value={customer.id}>{customer.name}</option>
                {/each}
              </select>
            </label>
            {#if onNewCustomer}
              <button
                type="button"
                class="secondary customer-add"
                onclick={() => leaveFor(onNewCustomer)}
              >
                <Plus size={16} aria-hidden="true" />Add a customer
              </button>
            {/if}
          </div>
        {/if}
      </div>

      {#if !loaded || customers.length > 0}
        {#each lines as line, index (index)}
          <fieldset class="form-card invoice-line">
            <legend>Line {index + 1}</legend>
            <div class="stack">
              <!-- One above the other, so the tray's pot size, count and place all show. -->
              <div class="stack">
                <label class="line-plant">
                  From the plant list (optional)
                  <select
                    onchange={(event) =>
                      choosePlant(index, event.currentTarget.value)}
                  >
                    <option value="">Something else</option>
                    {#each plantChoices as choice (choice.value)}
                      <option value={choice.value}>{choice.label}</option>
                    {/each}
                  </select>
                </label>
                {#if traysOf(line.plantId).length > 0}
                  <label>
                    Take from a tray (optional)
                    <select
                      onchange={(event) =>
                        chooseTray(index, event.currentTarget.value)}
                    >
                      <option value="">Not from a tray</option>
                      {#each traysOf(line.plantId) as tray (tray.containerId)}
                        <option value="{tray.containerId}|{tray.batchId}">
                          {tray.labelCode}{tray.potSizeName
                            ? ` · ${tray.potSizeName}`
                            : ""} · {tray.quantity} in the tray{tray.locationName
                            ? ` · ${tray.locationName}`
                            : ""}
                        </option>
                      {/each}
                    </select>
                  </label>
                {/if}
              </div>
              <label>
                Description <input bind:value={line.description} required />
              </label>
              <div class="field-grid line-amounts">
                <label>
                  Quantity <input
                    type="number"
                    min="1"
                    bind:value={line.quantity}
                    required
                  />
                </label>
                <label>
                  Price each (£) <input
                    type="number"
                    min="0"
                    step="0.01"
                    bind:value={line.unitPrice}
                    oninput={() => (line.catalogueGross = null)}
                    required
                  />
                </label>
                {#if vatRegistered}
                  <label class="line-vat">
                    VAT
                    <select
                      value={line.vatRate}
                      onchange={(event) =>
                        (lines[index] = changeRate(
                          line,
                          Number(event.currentTarget.value),
                          vatRegistered,
                        ))}
                    >
                      {#each vatChoices(standardRate, reducedRate) as choice (choice.label)}<option
                          value={choice.rate}
                        >
                          {choice.label}
                        </option>{/each}
                    </select>
                  </label>
                {/if}
              </div>
              <p class="muted line-total">
                <span>{money(line.quantity * line.unitPrice)}</span>
                {#if lines.length > 1}
                  <button
                    type="button"
                    class="link-button"
                    onclick={() =>
                      (lines = lines.filter((_, at) => at !== index))}
                  >
                    <Trash2 size={16} aria-hidden="true" />Remove this line
                  </button>
                {/if}
              </p>
            </div>
          </fieldset>
        {/each}

        <button
          type="button"
          class="secondary"
          onclick={() => (lines = [...lines, emptyLine()])}
        >
          Add another line
        </button>
        <label>
          Notes on the invoice (optional) <textarea bind:value={notes} rows="2"
          ></textarea>
        </label>

        <div class="card">
          {#if vatRegistered}
            <p>Net {money(sums.net)}</p>
            {#each sums.vat as rate (rate.rate)}<p>
                VAT at {rate.rate}%: {money(rate.vat)}
              </p>{/each}
          {:else}
            <p class="muted">
              No VAT is charged, because the nursery isn't registered for VAT.
              You can change this under Settings, Nursery details.
            </p>
          {/if}
          <strong>Total {money(sums.total)}</strong>
        </div>
      {/if}

      <div class="form-actions">
        {#if !loaded || customers.length > 0}
          <button type="submit" disabled={busy || !customerId}>
            Issue invoice
          </button>
        {/if}
        <button type="button" class="secondary" onclick={stopWriting}>
          Cancel
        </button>
      </div>
    </form>
  {:else}
    <button onclick={start} disabled={!loaded}>New invoice</button>

    {#if invoices.length > 0}
      <div class="invoice-toolbar stack tight">
        <div class="chips" role="group" aria-label="Invoice standing">
          {#each filterOptions as option (option.value)}
            <button
              type="button"
              aria-pressed={statusFilter === option.value}
              onclick={() => (statusFilter = option.value)}
            >
              {option.label}
              <span class="chip-count">{filterCounts[option.value]}</span>
            </button>
          {/each}
        </div>
        <label class="invoice-search">
          Find
          <input
            type="search"
            bind:value={search}
            autocomplete="off"
            placeholder="Invoice number or customer name"
          />
        </label>
      </div>

      {#if filteredInvoices.length > 0}
        <div class="wide-only">
          <DataTable
            rows={filteredInvoices}
            {columns}
            key={(row) => row.id}
            caption="Invoices and credit notes"
            actions={rowActions}
          />
        </div>
        <div class="narrow-only">
          <div class="card-grid">
            {#each filteredInvoices as invoice (invoice.id)}
              <div class="card">
                <strong>
                  {invoice.kind === "CreditNote" ? "Credit note" : "Invoice"}
                  {invoiceNumber(invoice.number)}: {money(
                    Number(invoice.total),
                  )}
                </strong>
                <span class="muted">
                  {invoice.customerName} · {dayLabel(invoice.issuedOn)} · {standingOf(
                    invoice,
                  )}
                </span>
                <div class="row">{@render rowActions(invoice)}</div>
              </div>
            {/each}
          </div>
        </div>
      {:else}
        <div class="card stack tight">
          <p class="muted">No invoices match what you're looking for.</p>
          <div>
            <button
              type="button"
              class="secondary"
              onclick={() => {
                search = "";
                statusFilter = "all";
              }}
            >
              Show all
            </button>
          </div>
        </div>
      {/if}
    {:else}
      <p class="note-empty muted">There are no invoices yet.</p>
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>Back</button>
</main>

<style>
  /* Room for three actions beside every column on a laptop, without scrolling sideways. */
  .wide-only :global(.data-table :is(th, td)) {
    padding-inline: 0.6rem;
  }

  .wide-only :global(.data-table td.row-actions > * + *) {
    margin-left: 0.4rem;
  }

  .customer-picker {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.6rem;
  }

  .customer-picker label {
    flex: 1 1 14rem;
    min-width: 0;
  }

  .customer-add {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .invoice-search {
    width: 100%;
    max-width: 24rem;
  }
</style>
