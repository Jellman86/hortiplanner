<script module lang="ts">
  import type { DraftLine } from "../../lib/invoices";

  /** An invoice left half written to fill in something it needs, kept until Invoices is opened again. */
  let kept: {
    requestId: string;
    customerId: string;
    suppliedOn: string;
    notes: string;
    lines: DraftLine[];
    standardRate: number;
    reducedRate: number;
  } | null = null;
</script>

<script lang="ts">
  import { focusGroup } from "../../lib/focusGroup";
  import EmptyState from "../EmptyState.svelte";
  import HubNav from "../HubNav.svelte";
  import FileDown from "@lucide/svelte/icons/file-down";
  import FileText from "@lucide/svelte/icons/file-text";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Coins from "@lucide/svelte/icons/coins";
  import Ban from "@lucide/svelte/icons/ban";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isoDay } from "../../lib/days";
  import { onMount, tick, untrack } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { dayLabel, shortDayLabel } from "../../lib/dates";
  import {
    invoiceNumber,
    catalogueNet,
    changeRate,
    creditedSentence,
    rateBreakdown,
    standing,
    standingTone,
    totals,
    plantRate,
    comesOffTrays,
    lineToSend,
    vatChoices,
    missingFromInvoices,
    type InvoiceSummary,
  } from "../../lib/invoices";
  import DayPicker from "../DayPicker.svelte";
  import { isBatchForSale } from "../../lib/batchPurpose";
  import { isOn } from "../../lib/features.svelte";
  import { byContainer } from "../../lib/places";
  import type { Column } from "../../lib/table";
  import { attempt, type Schemas } from "../../lib/types";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { hasFullBotanicalName, money, plantName } from "../../lib/work";
  import DataTable from "../DataTable.svelte";
  import FormFooter from "../FormFooter.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import { capitalFirst, formatList, i18n } from "../../lib/i18n";

  let {
    onBack,
    startNew = false,
    initialUnpaidOnly = false,
    onNewCustomer,
    onOpenNurseryDetails,
    nurseryDetailsSaved = false,
    onClearNurseryDetailsSaved,
    onOpenPlant,
    onMakePassport,
  }: {
    onBack: () => void;
    startNew?: boolean;
    initialUnpaidOnly?: boolean;
    /** Opens Customers, ready to add one. */
    onNewCustomer?: () => void;
    /** Opens Settings, Nursery details, where the VAT number and APHA registration are kept. */
    onOpenNurseryDetails?: () => void;
    nurseryDetailsSaved?: boolean;
    onClearNurseryDetailsSaved?: () => void;
    /** Opens Plants on a plant missing its botanical name. */
    onOpenPlant?: (plantId: string) => void;
    /** Opens Consignments prefilled with this invoice's plants so the passport can be made straight away. */
    onMakePassport?: (invoiceNumber: number) => void;
  } = $props();

  let invoices = $state<InvoiceSummary[]>([]);
  let customers = $state<Schemas["CustomerResponse"][]>([]);
  let plants = $state<Schemas["PlantResponse"][]>([]);
  let potSizes = $state<Schemas["PotSizeResponse"][]>([]);
  let stock = $state<Schemas["ProductionRow"][]>([]);
  let vatRegistered = $state(false);
  let hasRegistrationNumber = $state(false);
  // What an invoice must show that Nursery details doesn't have yet, in words.
  let missing = $state("");
  // The rates set under Settings, Nursery details, for a new line's choices.
  let standardRate = $state(20);
  let reducedRate = $state(5);
  let writing = $state(false);
  // A kept draft waits for nursery details and VAT rates to load before its lines are moved to current rates.
  let pendingDraftRates = $state<{
    standardRate: number;
    reducedRate: number;
  } | null>(null);
  // A new invoice waits for the nursery's VAT details, customers and (when VAT registered) VAT rates.
  let nurseryLoaded = $state(false);
  let nurseryFailed = $state(false);
  let customersLoaded = $state(false);
  let customersFailed = $state(false);
  let vatRatesLoaded = $state(false);
  let vatRatesFailed = $state(false);
  let plantsFailed = $state(false);
  let potSizesFailed = $state(false);
  let stockFailed = $state(false);

  const canWriteInvoice = $derived(
    nurseryLoaded && customersLoaded && (!vatRegistered || vatRatesLoaded),
  );

  const writeBlockedMessage = $derived.by(() => {
    const missingParts: string[] = [];
    if (nurseryFailed) missingParts.push(i18n.m.buying.invoices.nurseryDetails);
    if (customersFailed)
      missingParts.push(i18n.m.buying.invoices.unloaded.customers);
    if (vatRegistered && vatRatesFailed)
      missingParts.push(i18n.m.buying.invoices.vatRates);
    if (missingParts.length === 0) return "";
    if (missingParts.length > 1 && i18n.locale === "en") {
      missingParts.push(missingParts.pop()!.toLowerCase());
    }
    const list = formatList(missingParts, i18n.locale);
    return capitalFirst(
      i18n.t(i18n.m.buying.invoices.couldntBeLoadedJustNowSo, { list }),
    );
  });

  const catalogueWarning = $derived.by(() => {
    const failedParts: string[] = [];
    if (plantsFailed) failedParts.push(i18n.m.buying.invoices.thePlantList);
    if (potSizesFailed)
      failedParts.push(i18n.m.buying.invoices.unloaded.potSizes);
    if (stockFailed)
      failedParts.push(i18n.m.buying.invoices.unloaded.trayStock);
    if (failedParts.length === 0) return "";
    const list = formatList(failedParts, i18n.locale);
    return capitalFirst(
      i18n.t(i18n.m.buying.invoices.couldntBeLoadedJustNowYou, { list }),
    );
  });

  crumbs(() =>
    writing ? [{ label: i18n.m.buying.invoices.newTradeInvoice }] : [],
  );
  let customerId = $state("");
  let suppliedOn = $state("");
  let notes = $state("");
  let lines = $state<DraftLine[]>([]);
  let problem = $state("");
  let returnedNurseryNotice = $state(false);
  let confirmingCancel = $state<{
    id: string;
    surface: "wide" | "narrow";
  } | null>(null);
  let cancellingInvoice = $state(false);
  // The invoice just issued, or the credit note just made and the invoice it cancelled.
  let issued = $state<{
    id: string;
    number: number;
    cancels?: number | string;
    hasTrayPlants?: boolean;
  } | null>(null);
  let requestId: string = crypto.randomUUID();
  let busy = $state(false);
  // What the invoice said when Issue invoice was pressed. Changing anything takes the question away, so nobody agrees
  // to a different invoice.
  let askedAbout = $state("");
  const written = $derived(
    JSON.stringify([customerId, suppliedOn, notes, lines]),
  );
  const asking = $derived(askedAbout === written);
  let questionEl = $state<HTMLElement>();
  let passportNoticeEl = $state<HTMLElement>();
  let writingSessionSeq = 0;
  let activeWritingSession = 0;

  type InvoiceFilter = "all" | "unpaid" | "paid" | "credited";

  const filterOptions: { value: InvoiceFilter; label: string }[] = [
    {
      value: "all",
      get label() {
        return i18n.m.buying.invoices.all;
      },
    },
    {
      value: "unpaid",
      get label() {
        return i18n.m.buying.invoices.notPaid;
      },
    },
    {
      value: "paid",
      get label() {
        return i18n.m.buying.invoices.paid;
      },
    },
    {
      value: "credited",
      get label() {
        return i18n.m.buying.invoices.credited;
      },
    },
  ];

  let search = $state("");
  let statusFilter = $state<InvoiceFilter>(
    untrack(() => (initialUnpaidOnly ? "unpaid" : "all")),
  );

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

  const sums = $derived(totals(lines));
  const breakdown = $derived(rateBreakdown(lines));
  const chosenCustomer = $derived(
    customers.find((customer) => customer.id === customerId) ?? null,
  );
  const sellerBlocked = $derived(Boolean(missing));
  const setProblem = (message: string) => (problem = message);

  const standingOf = (invoice: InvoiceSummary) =>
    standing(
      invoice,
      today(),
      invoices.find((other) => other.id === invoice.creditsInvoiceId)?.number,
    );

  const columns: Column<InvoiceSummary>[] = [
    {
      get label() {
        return i18n.m.buying.invoices.numberColumn;
      },
      value: (row) => Number(row.number),
      text: (row) => invoiceNumber(row.number),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.buying.invoices.date;
      },
      value: (row) => row.issuedOn,
      text: (row) => shortDayLabel(row.issuedOn),
      nowrap: true,
    },
    {
      get label() {
        return i18n.m.buying.invoices.customer;
      },
      value: (row) => row.customerName,
    },
    {
      get label() {
        return i18n.m.buying.invoices.total;
      },
      value: (row) => Number(row.total),
      text: (row) => money(Number(row.total)),
      numeric: true,
    },
    {
      get label() {
        return i18n.m.buying.invoices.standing;
      },
      value: (row) => standingOf(row),
      cell: standingPill,
    },
  ];

  const loader = createLoader(
    i18n.m.buying.invoices.invoicesCouldntBeLoadedJustNow,
  );

  async function loadFormLookups() {
    const [custRes, plantRes, potRes, stockRes, nurseryRes] = await Promise.all(
      [
        api.GET("/api/customers").catch(() => null),
        api.GET("/api/plants").catch(() => null),
        api.GET("/api/pot-sizes").catch(() => null),
        api.GET("/api/production").catch(() => null),
        api.GET("/api/settings/nursery").catch(() => null),
      ],
    );

    if (custRes?.response.ok && custRes.data !== undefined) {
      const hadCustomers = customersLoaded;
      customers = custRes.data;
      customersLoaded = true;
      customersFailed = false;
      if (!hadCustomers && writing && !customerId && customers.length > 0) {
        customerId = customers[0].id;
      }
    } else {
      customersLoaded = false;
      customersFailed = true;
    }

    if (plantRes?.response.ok && plantRes.data !== undefined) {
      plants = plantRes.data;
      plantsFailed = false;
    } else {
      plantsFailed = true;
    }

    if (potRes?.response.ok && potRes.data !== undefined) {
      potSizes = potRes.data;
      potSizesFailed = false;
    } else {
      potSizesFailed = true;
    }

    if (stockRes?.response.ok && stockRes.data !== undefined) {
      stock = stockRes.data;
      stockFailed = false;
    } else {
      stockFailed = true;
    }

    if (nurseryRes?.response.ok && nurseryRes.data) {
      const nursery = nurseryRes.data;
      vatRegistered = nursery.vatRegistered ?? false;
      hasRegistrationNumber = Boolean(nursery.registrationNumber?.trim());
      missing = missingFromInvoices(nursery, vatRegistered);
      nurseryLoaded = true;
      nurseryFailed = false;

      if (vatRegistered) {
        const ratesRes = await api
          .GET("/api/settings/vat-rates")
          .catch(() => null);
        if (ratesRes?.response.ok && ratesRes.data) {
          standardRate = Number(ratesRes.data.standard);
          reducedRate = Number(ratesRes.data.reduced);
          vatRatesLoaded = true;
          vatRatesFailed = false;
        } else {
          vatRatesLoaded = false;
          vatRatesFailed = true;
        }
      } else {
        vatRatesLoaded = true;
        vatRatesFailed = false;
      }
    } else {
      nurseryLoaded = false;
      nurseryFailed = true;
      vatRatesLoaded = false;
      vatRatesFailed = false;
      missing = "";
    }

    if (
      pendingDraftRates &&
      nurseryLoaded &&
      (!vatRegistered || vatRatesLoaded)
    ) {
      const from = pendingDraftRates;
      pendingDraftRates = null;
      moveToNewRates(from.standardRate, from.reducedRate);
    }
  }

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [invRes] = await Promise.all([
          api.GET("/api/invoices"),
          loadFormLookups(),
        ]);
        invoices = expectLoaded(
          invRes,
          i18n.m.buying.invoices.invoicesCouldntBeLoadedJustNow,
        );
      },
      { reset },
    );
    if (loader.loaded && kept) {
      carryOn(kept);
    }
  }

  onMount(() =>
    onStepChange(() => {
      const nextWriting = stepOf<boolean>("invoiceWriting");
      const session = stepOf<number>("invoiceWritingSession");
      if (nextWriting) {
        if (activeWritingSession > 0 && session === activeWritingSession) {
          writing = true;
        } else {
          history.back();
        }
      } else if (writing) {
        writing = false;
        pendingDraftRates = null;
        activeWritingSession = 0;
        returnedNurseryNotice = false;
        void attempt(load, setProblem);
      }
    }),
  );

  onMount(async () => {
    if (nurseryDetailsSaved) {
      returnedNurseryNotice = true;
      onClearNurseryDetailsSaved?.();
    }
    await load();
    if (loader.loaded && !writing && startNew && canWriteInvoice) {
      start(false);
    }
  });

  /**
   * The rates changed, or the nursery stopped being registered for VAT, while this invoice was being written. The
   * rates are fetched again and each line moved to the matching new rate, so what's shown is what would be charged.
   */
  async function ratesChanged(): Promise<string> {
    const oldStandard = standardRate;
    const oldReduced = reducedRate;
    await load();
    if (!canWriteInvoice) {
      return i18n.m.buying.invoices.theVatSettingsCouldntBeReloaded;
    }
    moveToNewRates(oldStandard, oldReduced);

    return vatRegistered
      ? i18n.m.buying.invoices.theVatRatesChangedWhileYou
      : i18n.m.buying.invoices.theNurseryIsNoLongerRegistered;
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
      suppliedOn,
      notes,
      lines: $state.snapshot(lines),
      standardRate: pendingDraftRates?.standardRate ?? standardRate,
      reducedRate: pendingDraftRates?.reducedRate ?? reducedRate,
    };
    go();
  }

  /** Opens the invoice that was left half written. */
  function carryOn(draft: NonNullable<typeof kept>) {
    kept = null;
    requestId = draft.requestId;
    activeWritingSession =
      stepOf<number>("invoiceWritingSession") || ++writingSessionSeq;
    writing = true;
    customerId = draft.customerId;
    suppliedOn = draft.suppliedOn;
    notes = draft.notes;
    lines = draft.lines.map((line) => ({ ...line }));
    if (nurseryLoaded && (!vatRegistered || vatRatesLoaded)) {
      pendingDraftRates = null;
      moveToNewRates(draft.standardRate, draft.reducedRate);
    } else {
      pendingDraftRates = {
        standardRate: draft.standardRate,
        reducedRate: draft.reducedRate,
      };
    }
    replaceSteps({
      invoiceWriting: true,
      invoiceWritingSession: activeWritingSession,
    });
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

  function start(push = true) {
    if (!canWriteInvoice) {
      return;
    }
    requestId = crypto.randomUUID();
    activeWritingSession = ++writingSessionSeq;
    writing = true;
    issued = null;
    problem = "";
    customerId = customers[0]?.id ?? "";
    suppliedOn = "";
    notes = "";
    lines = [emptyLine()];
    if (push) {
      pushSteps({
        invoiceWriting: true,
        invoiceWritingSession: activeWritingSession,
      });
    } else {
      replaceSteps({
        invoiceWriting: true,
        invoiceWritingSession: activeWritingSession,
      });
    }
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
        potSizeId: null,
        vatRate: vatRegistered ? standardRate : 0,
        catalogueGross: null,
        containerId: null,
        batchId: null,
        noTray: false,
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
      potSizeId: potSizeId || null,
      description: `${plantName(plant.commonName, plant.variety)}${size ? ` ${size.name}` : ""}`,
      vatRate,
      unitPrice: price
        ? catalogueNet(Number(price.price), vatRate, vatRegistered)
        : lines[index].unitPrice,
      catalogueGross: price ? Number(price.price) : null,
      containerId: null,
      batchId: null,
      noTray: false,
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

  const noTrayValue = "none";

  function chooseTray(index: number, value: string) {
    const row = stock.find(
      (item) => `${item.containerId}|${item.batchId}` === value,
    );
    lines[index] = {
      ...lines[index],
      containerId: row?.containerId ?? null,
      batchId: row?.batchId ?? null,
      noTray: value === noTrayValue,
    };
  }

  const trayValue = (line: DraftLine) =>
    line.containerId
      ? `${line.containerId}|${line.batchId}`
      : line.noTray
        ? noTrayValue
        : "";

  const issue = (event: SubmitEvent) => {
    event.preventDefault();
    if (!canWriteInvoice || !customerId || sellerBlocked) {
      return;
    }

    problem = "";
    askedAbout = written;
    void tick().then(() => {
      focusGroup(questionEl, { preventScroll: true });
      questionEl?.scrollIntoView({ block: "nearest" });
    });
  };

  const sendInvoice = () =>
    attempt(async () => {
      busy = true;

      try {
        const { data, error, response } = await api.POST("/api/invoices", {
          body: {
            id: requestId,
            customerId,
            // The server dates it, so a wrong clock on this device can't misdate an invoice nobody can change.
            issuedOn: null,
            suppliedOn: suppliedOn || null,
            notes: notes || null,
            lines: lines.map(lineToSend),
          },
        });

        if (response.ok && data) {
          const hasTrayPlants = lines.some((line) =>
            Boolean(line.containerId && line.batchId),
          );
          issued = { id: data.id, number: Number(data.number), hasTrayPlants };
          writing = false;
          returnedNurseryNotice = false;
          pendingDraftRates = null;
          activeWritingSession = 0;
          replaceSteps({
            invoiceWriting: null,
            invoiceWritingSession: null,
          });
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
              i18n.m.buying.invoices.thesePlantsAreOnAPlant;
            return;
          }

          if (refused === "NotForSale") {
            problem =
              (error as { message?: string } | undefined)?.message ??
              i18n.m.buying.invoices.displaySeedSavingAndPersonalUse;
            return;
          }

          if (refused === "SellerDetailsMissing") {
            problem =
              (error as { message?: string } | undefined)?.message ??
              (missing ||
                i18n.m.buying.invoices.addTheNurserysNameAndAddressUnder);
            return;
          }

          problem =
            response.status === 409
              ? i18n.m.buying.invoices.oneOfTheTraysDoesntHave
              : i18n.m.buying.invoices.pleaseCheckEveryLineHasA;
        }
      } finally {
        busy = false;
        askedAbout = "";
      }
    }, setProblem);

  /** The invoice was issued the first time, though the reply never arrived, and has been changed here since. */
  async function showAlreadyIssued() {
    await load();
    const first = invoices.find((invoice) => invoice.id === requestId);

    if (!first) {
      problem = i18n.m.buying.invoices.thisInvoiceMayAlreadyHaveBeen;
      return;
    }

    issued = { id: first.id, number: Number(first.number) };
    writing = false;
    returnedNurseryNotice = false;
    pendingDraftRates = null;
    activeWritingSession = 0;
    replaceSteps({
      invoiceWriting: null,
      invoiceWritingSession: null,
    });
    problem = i18n.t(i18n.m.buying.invoices.invoiceWasAlreadyIssuedTheFirst, {
      number: invoiceNumber(first.number),
    });
  }

  /** Back to the list, read again in case this invoice was issued but the reply never arrived. */
  function stopWriting() {
    writing = false;
    pendingDraftRates = null;
    activeWritingSession = 0;
    returnedNurseryNotice = false;
    if (stepOf<boolean>("invoiceWriting")) {
      replaceSteps({
        invoiceWriting: null,
        invoiceWritingSession: null,
      });
    }
    return attempt(load, setProblem);
  }

  const setPaid = (invoice: InvoiceSummary, paid: boolean) =>
    attempt(async () => {
      const { response } = await api.POST("/api/invoices/{id}/paid", {
        params: { path: { id: invoice.id } },
        body: { paidOn: paid ? today() : null },
      });
      if (!response.ok) {
        problem = paid
          ? i18n.t(i18n.m.buying.invoices.invoiceCouldntBeMarkedPaidJust, {
              number: invoiceNumber(invoice.number),
            })
          : i18n.t(i18n.m.buying.invoices.invoiceCouldntBeMarkedUnpaidJust, {
              number: invoiceNumber(invoice.number),
            });
        return;
      }
      problem = "";
      await load();
    }, setProblem);

  function askCredit(invoice: InvoiceSummary, surface: "wide" | "narrow") {
    problem = "";
    confirmingCancel = { id: invoice.id, surface };
    void tick().then(() => {
      const card = document.querySelector<HTMLElement>(
        ".invoice-cancel-confirm",
      );
      card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      focusGroup(card, { preventScroll: true });
    });
  }

  const confirmCredit = (invoice: InvoiceSummary) =>
    attempt(async () => {
      cancellingInvoice = true;
      try {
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
            ? i18n.m.buying.invoices.thatInvoiceAlreadyHasACredit
            : why === "SeedOnly"
              ? i18n.m.buying.invoices.thePlantsWouldGoBackTo
              : why === "PlantsOnSite"
                ? i18n.m.buying.invoices.itsPlantsWouldGoBackTo
                : i18n.m.buying.invoices.thePlantsCouldntGoBackIn;
        if (response.ok) {
          confirmingCancel = null;
          moreInvoice = null;
        }
        await load();
      } finally {
        cancellingInvoice = false;
      }
    }, setProblem);
  const passportBlockers = $derived.by(() => {
    if (!isOn("Passports"))
      return {
        noReg: false,
        missingBotanical: [] as Schemas["PlantResponse"][],
      };
    const trayLines = lines.filter((line) => line.containerId && line.batchId);
    if (trayLines.length === 0)
      return {
        noReg: false,
        missingBotanical: [] as Schemas["PlantResponse"][],
      };
    const missingBotanical: Schemas["PlantResponse"][] = [];
    for (const line of trayLines) {
      const plantId =
        line.plantId ??
        stock.find((row) => row.batchId === line.batchId)?.plantId;
      if (!plantId || missingBotanical.some((item) => item.id === plantId))
        continue;
      const plant = plants.find((item) => item.id === plantId);
      if (plant && !hasFullBotanicalName(plant.botanicalName)) {
        missingBotanical.push(plant);
      }
    }
    return { noReg: !hasRegistrationNumber, missingBotanical };
  });

  const passportBlocked = $derived(
    passportBlockers.noReg || passportBlockers.missingBotanical.length > 0,
  );

  const offTrays = $derived(
    comesOffTrays(
      lines,
      (id) => stock.find((row) => row.containerId === id)?.labelCode,
    ),
  );

  function showPassportNotice() {
    passportNoticeEl?.scrollIntoView({ block: "center" });
    focusGroup(passportNoticeEl, { preventScroll: true });
  }

  function dontIssueYet() {
    askedAbout = "";
    void tick().then(() =>
      document
        .querySelector<HTMLElement>(".invoice-form .form-footer-primary")
        ?.focus({ preventScroll: true }),
    );
  }

  let shownCount = $state(25);
  let moreInvoice = $state<{ id: string; surface: "wide" | "narrow" } | null>(
    null,
  );
  let writeHeading = $state<HTMLHeadingElement>();

  $effect(() => {
    void search;
    void statusFilter;
    shownCount = 25;
  });

  $effect(() => {
    if (writing) {
      void tick().then(() => writeHeading?.focus({ preventScroll: true }));
    }
  });

  const pagedInvoices = $derived(filteredInvoices.slice(0, shownCount));
  /** Nothing can be issued until Nursery details are filled in, so the bar offers those instead of Issue invoice. */
  const offerNurseryDetails = $derived(
    canWriteInvoice &&
      customers.length > 0 &&
      !busy &&
      sellerBlocked &&
      Boolean(onOpenNurseryDetails),
  );
  const issueBlockedReason = $derived(
    canWriteInvoice && customers.length > 0 && !busy && !customerId
      ? i18n.m.buying.invoices.chooseACustomerBeforeIssuingThis
      : canWriteInvoice && customers.length > 0 && !busy && sellerBlocked
        ? vatRegistered
          ? i18n.m.buying.invoices.addTheNurserysNameAddressAnd
          : i18n.m.buying.invoices.addTheNurserysNameAndAddressUnder
        : "",
  );
</script>

{#snippet issueSummary()}
  <span class="issue-summary">
    <span class="issue-customer">{chosenCustomer?.name}</span>
    <strong>
      {i18n.t(i18n.m.buying.invoices.total2, { total: money(sums.total) })}
    </strong>
  </span>
  {#if passportBlocked}
    <button
      type="button"
      class="link-button issue-warning"
      onclick={showPassportNotice}
    >
      <TriangleAlert size={16} aria-hidden="true" />
      {i18n.m.buying.invoices.seeMissingPassportDetails}
    </button>
  {/if}
{/snippet}

{#snippet issueQuestion()}
  <div
    class="stack tight issue-question"
    role="group"
    aria-labelledby="issue-question"
    aria-describedby="issue-details"
    bind:this={questionEl}
  >
    <strong id="issue-question">
      {i18n.t(i18n.m.buying.invoices.issueThisInvoiceFor, {
        total: money(sums.total),
        customer: chosenCustomer?.name ?? "",
      })}
    </strong>
    <div id="issue-details" class="stack tight">
      {#if offTrays}<p>{offTrays}</p>{/if}
      {#if passportBlocked}
        <p class="issue-cant">
          <TriangleAlert size={16} aria-hidden="true" />
          {i18n.m.buying.invoices.passportCantBeMadeYet}
        </p>
      {/if}
      <p class="muted">{i18n.m.buying.invoices.cantBeChangedOnceIssued}</p>
    </div>
    <div class="row">
      <button type="button" disabled={busy} onclick={sendInvoice}>
        {busy ? i18n.m.common.saving : i18n.m.buying.invoices.issueInvoice}
      </button>
      <button
        type="button"
        class="secondary"
        disabled={busy}
        onclick={dontIssueYet}
      >
        {i18n.m.buying.invoices.goBack}
      </button>
    </div>
  </div>
{/snippet}

{#snippet standingPill(invoice: InvoiceSummary)}
  <span class="status-pill {standingTone(invoice, today())}">
    {standingOf(invoice)}
  </span>
{/snippet}

{#snippet wideRowActions(invoice: InvoiceSummary)}
  {@render rowActions(invoice, "wide")}
{/snippet}

{#snippet rowActions(invoice: InvoiceSummary, surface: "wide" | "narrow")}
  {@const moreOpen =
    moreInvoice?.id === invoice.id && moreInvoice.surface === surface}
  {@const confirmOpen =
    confirmingCancel?.id === invoice.id && confirmingCancel.surface === surface}
  <a
    class="small-button"
    href="/api/invoices/{invoice.id}/pdf"
    target="_blank"
    rel="noopener"
  >
    <FileDown size={16} aria-hidden="true" />
    {i18n.m.buying.invoices.openThePdf}
  </a>
  {#if invoice.kind === "Invoice" && !invoice.credited}
    {#if invoice.paidOn}
      <button class="link-button" onclick={() => setPaid(invoice, false)}>
        <Coins size={16} aria-hidden="true" />{i18n.m.buying.invoices
          .markAsNotPaid}
      </button>
    {:else}
      <button class="link-button" onclick={() => setPaid(invoice, true)}>
        <Coins size={16} aria-hidden="true" />{i18n.m.buying.invoices.markPaid}
      </button>
    {/if}
    <button
      type="button"
      class="link-button"
      aria-expanded={moreOpen}
      aria-label={i18n.t(i18n.m.buying.invoices.moreOptionsForInvoice, {
        number: invoiceNumber(invoice.number),
      })}
      onclick={() => {
        moreInvoice = moreOpen ? null : { id: invoice.id, surface };
        if (moreOpen && confirmOpen) {
          confirmingCancel = null;
        }
      }}
    >
      {i18n.m.common.more}
      <ChevronDown size={16} aria-hidden="true" />
    </button>
    {#if moreOpen}
      <div class="invoice-more-actions">
        {#if confirmOpen}
          <div
            class="card caution stack tight invoice-cancel-confirm"
            role="alert"
          >
            <p>
              {i18n.t(i18n.m.buying.invoices.cancelInvoiceWithACreditNote, {
                number: invoiceNumber(invoice.number),
              })}
            </p>
            <div class="row invoice-cancel-confirm-actions">
              <button
                type="button"
                class="danger"
                disabled={cancellingInvoice}
                onclick={() => void confirmCredit(invoice)}
              >
                <Ban size={16} aria-hidden="true" />
                {cancellingInvoice
                  ? i18n.m.common.saving
                  : i18n.t(i18n.m.buying.invoices.yesCancelInvoice, {
                      number: invoiceNumber(invoice.number),
                    })}
              </button>
              <button
                type="button"
                class="secondary"
                disabled={cancellingInvoice}
                onclick={() => {
                  confirmingCancel = null;
                }}
              >
                {i18n.m.buying.invoices.keepThisInvoice}
              </button>
            </div>
          </div>
        {:else}
          <button
            type="button"
            class="secondary destructive"
            aria-label={i18n.t(i18n.m.buying.invoices.cancelInvoice, {
              number: invoiceNumber(invoice.number),
            })}
            onclick={() => askCredit(invoice, surface)}
          >
            <Ban size={16} aria-hidden="true" />{i18n.m.buying.invoices
              .cancelTheInvoice}
          </button>
        {/if}
      </div>
    {/if}
  {/if}
{/snippet}

<main class:page-form={writing} class:page-wide={!writing}>
  {#if writing}
    <h1 tabindex="-1" bind:this={writeHeading}>
      {i18n.m.buying.invoices.newTradeInvoice}
    </h1>
  {:else}
    <PageHeader
      title={i18n.m.buying.invoices.tradeInvoices}
      actionLabel={!loader.failed ? i18n.m.buying.invoices.newTradeInvoice : ""}
      actionDisabled={!loader.loaded || !canWriteInvoice}
      onAction={() => start()}
    />
    <HubNav page="invoices" />
  {/if}
  {#if !writing && problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if issued}
    <div class="card done" role="status">
      <strong class="done-heading">
        {issued.cancels != null
          ? creditedSentence(issued.number, issued.cancels)
          : i18n.t(i18n.m.buying.invoices.invoiceHasBeenIssued, {
              number: invoiceNumber(issued.number),
            })}
      </strong>
      <a
        class="button"
        href="/api/invoices/{issued.id}/pdf"
        target="_blank"
        rel="noopener"
      >
        <FileDown size={16} aria-hidden="true" />
        {issued.cancels != null
          ? i18n.m.buying.invoices.openTheCreditNote
          : i18n.m.buying.invoices.openThePdf}
      </a>
      {#if issued.cancels == null && issued.hasTrayPlants && isOn("Passports") && onMakePassport}
        <p>{i18n.m.buying.invoices.thesePlantsNeedAPlantPassport}</p>
        <div>
          <button
            type="button"
            onclick={() => onMakePassport?.(issued!.number)}
          >
            {i18n.m.buying.invoices.makeThePassportNow}
          </button>
        </div>
      {/if}
    </div>
  {/if}

  {#if writing}
    <form class="stack invoice-form" onsubmit={issue}>
      {#if !canWriteInvoice}
        <LoadError
          message={writeBlockedMessage ||
            i18n.m.buying.invoices.invoiceDetailsCouldntBeLoadedJust}
          onRetry={() => void loadFormLookups()}
        />
      {:else}
        {#if returnedNurseryNotice && !missing}
          <p class="card done" role="status">
            {i18n.m.settings.nurseryDetails.theNurserysDetailsHaveBeenSaved}
          </p>
        {/if}
        {#if missing}
          <div class="card caution stack tight" role="status">
            <p>{missing}</p>
            {#if onOpenNurseryDetails}
              {#if customers.length > 0}
                <p>
                  {i18n.m.buying.invoices.whatYouveWrittenIsKeptFor}
                </p>
              {/if}
              <div>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => leaveFor(onOpenNurseryDetails)}
                >
                  {i18n.m.buying.invoices.goToNurseryDetails}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            {/if}
          </div>
        {/if}
        <div class="form-card stack">
          {#if customersLoaded && customers.length === 0}
            <p>
              {i18n.m.buying.invoices.youNeedACustomerBeforeYou}
            </p>
            {#if onNewCustomer}
              <div>
                <button type="button" onclick={() => leaveFor(onNewCustomer)}>
                  <Plus size={16} aria-hidden="true" />{i18n.m.buying.invoices
                    .addACustomer}
                </button>
              </div>
            {/if}
          {:else}
            <div class="customer-picker">
              <label>
                {i18n.m.buying.invoices.customer}
                <select
                  value={customerId}
                  onchange={(event) => (customerId = event.currentTarget.value)}
                  required
                >
                  <option value="">
                    {i18n.m.buying.invoices.chooseACustomer}
                  </option>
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
                  <Plus size={16} aria-hidden="true" />{i18n.m.buying.invoices
                    .addACustomer}
                </button>
              {/if}
            </div>
            {#if vatRegistered && chosenCustomer && !chosenCustomer.address?.trim()}
              <div class="card caution stack tight" role="status">
                <p>
                  {i18n.t(i18n.m.buying.invoices.doesntHaveAnAddressSavedYet, {
                    name: chosenCustomer.name,
                  })}
                </p>
                {#if onNewCustomer}
                  <div>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => leaveFor(onNewCustomer)}
                    >
                      {i18n.m.buying.invoices.openCustomersToAddAnAddress}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                {/if}
              </div>
            {/if}
          {/if}
        </div>

        {#if catalogueWarning}
          <LoadError
            message={catalogueWarning}
            onRetry={() => void loadFormLookups()}
          />
        {/if}

        {#if customers.length > 0}
          {#each lines as line, index (index)}
            <fieldset class="form-card invoice-line">
              <legend>
                {i18n.t(i18n.m.buying.invoices.line, { index: index + 1 })}
              </legend>
              <div class="stack">
                <!-- One above the other, so the tray's pot size, count and place all show. -->
                <div class="stack">
                  {#if !plantsFailed}
                    <label class="line-plant">
                      {i18n.m.buying.invoices.fromThePlantListOptional}
                      <select
                        value={line.plantId
                          ? `${line.plantId}|${line.potSizeId ?? ""}`
                          : ""}
                        onchange={(event) =>
                          choosePlant(index, event.currentTarget.value)}
                      >
                        <option value="">
                          {i18n.m.buying.invoices.somethingElse}
                        </option>
                        {#each plantChoices as choice (choice.value)}
                          <option value={choice.value}>{choice.label}</option>
                        {/each}
                      </select>
                    </label>
                  {/if}
                  {#if !stockFailed && traysOf(line.plantId).length > 0}
                    <label>
                      {i18n.m.buying.invoices.whichTrayAreTheseFrom}
                      <select
                        value={trayValue(line)}
                        onchange={(event) =>
                          chooseTray(index, event.currentTarget.value)}
                        required
                      >
                        <option value="">
                          {i18n.m.buying.invoices.chooseATray}
                        </option>
                        {#each traysOf(line.plantId) as tray (tray.containerId)}
                          <option value="{tray.containerId}|{tray.batchId}">
                            {tray.potSizeName
                              ? `${tray.labelCode} · ${tray.potSizeName}`
                              : `${tray.labelCode}`} · {tray.locationName
                              ? i18n.t(i18n.m.buying.invoices.inTheTray, {
                                  quantity: tray.quantity,
                                  locationName: tray.locationName,
                                })
                              : i18n.t(i18n.m.buying.invoices.inTheTray2, {
                                  quantity: tray.quantity,
                                })}
                          </option>
                        {/each}
                        <option value={noTrayValue}>
                          {i18n.m.buying.invoices.dontChangeAnyTraysCount}
                        </option>
                      </select>
                    </label>
                    {#if !trayValue(line)}
                      <p class="muted">
                        {i18n.m.buying.invoices.plantsComeOffThisTray}
                      </p>
                    {/if}
                  {/if}
                </div>
                <label>
                  {i18n.m.buying.invoices.description}
                  <input bind:value={line.description} required />
                </label>
                <div class="field-grid line-amounts">
                  <label>
                    {i18n.m.buying.invoices.quantity}
                    <input
                      type="number"
                      inputmode="numeric"
                      min="1"
                      bind:value={line.quantity}
                      required
                    />
                  </label>
                  <label>
                    {i18n.m.buying.invoices.priceEach}
                    <input
                      type="number"
                      inputmode="decimal"
                      min="0"
                      step="0.01"
                      bind:value={line.unitPrice}
                      oninput={() => (line.catalogueGross = null)}
                      required
                    />
                  </label>
                  {#if vatRegistered}
                    <label class="line-vat">
                      {i18n.m.buying.invoices.vat}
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
                <div class="line-total">
                  <span class="muted">
                    {vatRegistered
                      ? i18n.m.money.batchCosting.beforeVat
                      : i18n.m.buying.invoices.total}
                    <strong>{money(line.quantity * line.unitPrice)}</strong>
                  </span>
                  {#if lines.length > 1}
                    <button
                      type="button"
                      class="link-button"
                      onclick={() =>
                        (lines = lines.filter((_, at) => at !== index))}
                    >
                      <Trash2 size={16} aria-hidden="true" />{i18n.m.buying
                        .invoices.removeThisLine}
                    </button>
                  {/if}
                </div>
              </div>
            </fieldset>
          {/each}

          <button
            type="button"
            class="secondary"
            onclick={() => (lines = [...lines, emptyLine()])}
          >
            {i18n.m.buying.invoices.addAnotherLine}
          </button>
          <div class="form-card stack tight">
            {#if suppliedOn}
              <DayPicker
                bind:value={suppliedOn}
                label={i18n.m.buying.invoices.plantsSuppliedOnIfDifferentFrom}
                max={null}
              />
              <div>
                <button
                  type="button"
                  class="link-button"
                  onclick={() => (suppliedOn = "")}
                >
                  {i18n.m.buying.invoices.sameAsInvoiceDate}
                </button>
              </div>
            {:else}
              <div>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => (suppliedOn = today())}
                >
                  {i18n.m.buying.invoices.setADifferentSupplyDateOptional}
                </button>
              </div>
              <p class="muted">
                {i18n.m.buying.invoices.onlyNeededIfThePlantsWere}
              </p>
            {/if}
          </div>

          <label>
            {i18n.m.buying.invoices.notesOnTheInvoiceOptional}
            <textarea bind:value={notes} rows="2"></textarea>
          </label>

          <div class="card">
            {#if vatRegistered}
              {#each breakdown as rate (rate.rate)}
                <p>
                  {rate.rate === 0
                    ? i18n.t(i18n.m.buying.invoices.goodsAtNoVat, {
                        rate: rate.rate,
                        net: money(rate.net),
                      })
                    : i18n.t(i18n.m.buying.invoices.goodsAtVat, {
                        rate: rate.rate,
                        net: money(rate.net),
                        vat: money(rate.vat),
                      })}
                </p>
              {/each}
              <p>
                {i18n.t(i18n.m.buying.invoices.net, { net: money(sums.net) })}
              </p>
              <p>
                {i18n.t(i18n.m.buying.invoices.totalVat, {
                  vat: money(sums.vat.reduce((sum, item) => sum + item.vat, 0)),
                })}
              </p>
            {:else}
              <p class="muted">
                {i18n.m.buying.invoices.noVatIsChargedBecauseThe}
              </p>
              {#if onOpenNurseryDetails}
                <div>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => leaveFor(onOpenNurseryDetails)}
                  >
                    {i18n.m.buying.invoices.changeVatSettingsInNurseryDetails}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              {/if}
            {/if}
            <strong>
              {i18n.t(i18n.m.buying.invoices.total2, {
                total: money(sums.total),
              })}
            </strong>
          </div>

          {#if passportBlocked}
            <div
              class="card caution stack tight passport-notice"
              role="status"
              bind:this={passportNoticeEl}
            >
              <p>
                <strong>
                  {i18n.m.buying.invoices.thesePlantsNeedAUkPlant}
                </strong>
              </p>
              {#if passportBlockers.noReg}
                <p>
                  {i18n.m.buying.invoices.yourAphaPlantHealthRegistrationNumber}
                </p>
                {#if onOpenNurseryDetails}
                  <div>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => leaveFor(onOpenNurseryDetails)}
                    >
                      {i18n.m.buying.invoices.addRegistrationInNurseryDetails}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                {/if}
              {/if}
              {#each passportBlockers.missingBotanical as plant (plant.id)}
                <p>
                  {i18n.t(i18n.m.buying.invoices.needsAFullBotanicalNameGenus, {
                    commonName: plantName(plant.commonName, plant.variety),
                  })}
                </p>
                {#if onOpenPlant}
                  <div>
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => leaveFor(() => onOpenPlant(plant.id))}
                    >
                      {i18n.t(i18n.m.buying.invoices.addBotanicalNameFor, {
                        commonName: plantName(plant.commonName, plant.variety),
                      })}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                {/if}
              {/each}
            </div>
          {/if}
        {/if}
      {/if}

      <FormFooter
        primaryLabel={canWriteInvoice &&
        customers.length > 0 &&
        !offerNurseryDetails
          ? i18n.m.buying.invoices.issueInvoice
          : ""}
        primaryType="submit"
        saving={busy}
        primaryDisabled={!customerId || sellerBlocked}
        cancelLabel={i18n.m.common.cancel}
        onCancel={stopWriting}
        status={issueBlockedReason}
        {problem}
        quiet={!canWriteInvoice || customers.length === 0}
        summary={canWriteInvoice && chosenCustomer ? issueSummary : undefined}
        confirming={asking ? issueQuestion : undefined}
      >
        {#snippet extra()}
          {#if offerNurseryDetails && onOpenNurseryDetails}
            <button
              type="button"
              class="secondary"
              onclick={() => leaveFor(onOpenNurseryDetails)}
            >
              {i18n.m.buying.invoices.openNurseryDetails}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          {/if}
        {/snippet}
      </FormFooter>
    </form>
  {:else if loader.loading}
    <Loading text={i18n.m.buying.invoices.loadingInvoices} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if writeBlockedMessage}
      <LoadError
        message={writeBlockedMessage}
        onRetry={() => void loadFormLookups()}
      />
    {/if}

    {#if invoices.length > 0}
      <ListToolbar
        bind:query={search}
        searchLabel={i18n.m.buying.invoices.findInvoices}
        searchPlaceholder={i18n.m.buying.invoices.numberOrCustomer}
        activeFilterCount={statusFilter !== "all" ? 1 : 0}
      >
        {#snippet filters()}
          <div
            class="chips"
            role="group"
            aria-label={i18n.m.buying.invoices.invoiceStanding}
          >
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
        {/snippet}
      </ListToolbar>

      {#if filteredInvoices.length > 0}
        <div class="wide-only">
          <DataTable
            rows={filteredInvoices}
            {columns}
            key={(row) => row.id}
            caption={i18n.m.buying.invoices.invoicesAndCreditNotes}
            limit={shownCount}
            actions={wideRowActions}
          />
        </div>
        <div class="narrow-only">
          <div class="card-grid">
            {#each pagedInvoices as invoice (invoice.id)}
              <div class="card">
                <div class="invoice-card-row">
                  <strong>{invoice.customerName}</strong>
                  <strong class="invoice-card-total">
                    {money(Number(invoice.total))}
                  </strong>
                </div>
                <div class="invoice-card-row">
                  <span class="muted">
                    {invoiceNumber(invoice.number)} · {dayLabel(
                      invoice.issuedOn,
                    )}
                  </span>
                  {@render standingPill(invoice)}
                </div>
                <div class="row">{@render rowActions(invoice, "narrow")}</div>
              </div>
            {/each}
          </div>
        </div>
        <ShowMore
          total={filteredInvoices.length}
          shown={pagedInvoices.length}
          noun={i18n.m.buying.invoices.invoices}
          onMore={() => (shownCount += 25)}
        />
      {:else}
        <div class="card stack tight">
          <p class="muted">
            {i18n.m.buying.invoices.noInvoicesMatchWhatYoureLooking}
          </p>
          <div>
            <button
              type="button"
              class="secondary"
              onclick={() => {
                search = "";
                statusFilter = "all";
              }}
            >
              {i18n.m.buying.invoices.showAll}
            </button>
          </div>
        </div>
      {/if}
    {:else}
      <EmptyState
        icon={FileText}
        title={i18n.m.buying.invoices.emptyTitle}
        body={i18n.m.buying.invoices.emptyBody}
        actionLabel={canWriteInvoice
          ? i18n.m.buying.invoices.writeFirstInvoice
          : ""}
        actionIcon={Plus}
        onAction={() => start()}
      />
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  /* Room for three actions beside every column on a laptop, without scrolling sideways. */
  .wide-only :global(.data-table :is(th, td)) {
    padding-inline: 0.6rem;
  }

  .wide-only :global(.data-table td.row-actions > * + *) {
    margin-left: 0.4rem;
  }

  .invoice-card-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.75rem;
    align-items: baseline;
    justify-content: space-between;
  }

  .invoice-card-row > strong:first-child {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .invoice-card-total {
    font-variant-numeric: tabular-nums;
  }

  .line-total strong {
    color: var(--text);
  }

  .issue-summary {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 0.9rem;
  }

  .issue-customer {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .issue-warning {
    color: var(--warning);
  }

  .issue-question {
    flex: 1 1 100%;
  }

  .issue-question:focus,
  .passport-notice:focus {
    outline: none;
  }

  .issue-question p {
    margin: 0;
  }

  .issue-cant {
    color: var(--warning);
  }

  .issue-cant :global(svg) {
    vertical-align: -0.15em;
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

  .invoice-more-actions {
    flex: 1 1 100%;
    padding-top: 0.45rem;
    border-top: 1px solid var(--line);
  }

  .invoice-cancel-confirm {
    white-space: normal;
    text-align: left;
  }

  .invoice-cancel-confirm:focus {
    outline: none;
  }

  .invoice-cancel-confirm p {
    margin: 0;
  }

  .invoice-cancel-confirm-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .wide-only .invoice-cancel-confirm {
    max-width: 24rem;
    margin-left: auto;
  }
</style>
