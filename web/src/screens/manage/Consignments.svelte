<script lang="ts">
  import EmptyState from "../EmptyState.svelte";
  import HubNav from "../HubNav.svelte";
  import FormFooter from "../FormFooter.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Package from "@lucide/svelte/icons/package";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { focusGroup } from "../../lib/focusGroup";
  import { crumbs } from "../../lib/crumbs.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import {
    consignmentProblem,
    dateChangeWords,
    kindChoices,
    kindLabel,
    latePassportNotice,
    overdrawn,
    packagesReady,
    passportsLeft,
    recipientMismatchWarning,
    type ConsignmentKind,
    type DraftLine,
  } from "../../lib/consignments";
  import { dayLabel, momentLabel } from "../../lib/dates";
  import { addDays, isoDay } from "../../lib/days";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import {
    onStepChange,
    pushSteps,
    replaceSteps,
    stepOf,
  } from "../../lib/steps";
  import { plantName } from "../../lib/work";
  import DayPicker from "../DayPicker.svelte";
  import PrintButton from "../PrintButton.svelte";
  import PackagePassportCard from "../work/PackagePassportCard.svelte";
  import { i18n } from "../../lib/i18n";

  // Plants going out together: who to, how, and in which packages. Each package that needs a passport gets
  // one, covering every batch packed in it.
  let {
    onBack,
    startNew = false,
    prefillInvoiceNumber = null,
    onPrefillUsed,
    initialConsignmentId = null,
    onConsignmentOpened,
    onOpenNurseryDetails,
  }: {
    onBack: () => void;
    startNew?: boolean;
    /** Opens New consignment prefilled from this invoice's customer, trays and quantities. */
    prefillInvoiceNumber?: number | null;
    onPrefillUsed?: () => void;
    /** Opens an existing consignment straight away, such as from Where we stand. */
    initialConsignmentId?: string | null;
    onConsignmentOpened?: () => void;
    /** Opens Settings, Nursery details, where the registration number for part B is kept. */
    onOpenNurseryDetails?: () => void;
  } = $props();

  const loader = createLoader(i18n.m.compliance.consignments.loadError);
  let list = $state<Schemas["ConsignmentSummary"][]>([]);
  let customers = $state<Schemas["CustomerResponse"][]>([]);
  let customersFailed = $state(false);
  let stock = $state<Schemas["ProductionRow"][]>([]);
  let stockFailed = $state(false);
  // Plants already invoiced, gone from their trays, that can still go in a consignment.
  let invoiced = $state<Schemas["InvoicedPlants"][]>([]);
  let invoicedFailed = $state(false);
  let opened = $state<Schemas["ConsignmentDetails"] | null>(null);
  let writing = $state(false);
  let search = $state("");
  let shownCount = $state(25);
  let writeHeading = $state<HTMLHeadingElement>();
  let detailHeading = $state<HTMLHeadingElement>();

  $effect(() => {
    void search;
    shownCount = 25;
  });

  $effect(() => {
    if (writing) {
      void tick().then(() => writeHeading?.focus({ preventScroll: true }));
    } else if (opened) {
      void tick().then(() => detailHeading?.focus({ preventScroll: true }));
    }
  });

  crumbs(() =>
    opened
      ? [
          {
            label: i18n.t(i18n.m.compliance.consignments.crumbDetail, {
              number: opened.number,
            }),
          },
        ]
      : writing
        ? [{ label: i18n.m.compliance.consignments.crumbNew }]
        : [],
  );
  let kind = $state<ConsignmentKind>("TradeSale");
  let ownSiteOverTenMiles = $state<boolean | null>(null);
  let customerId = $state("");
  let sentTo = $state("");
  let sentOn = $state(isoDay(new Date()));
  let notes = $state("");
  let packages = $state<DraftLine[][]>([]);
  // Made here, so sending again after a lost reply finds the same consignment rather than making a second.
  let draftId = $state("");
  let examined = $state<Record<string, boolean>>({});
  let activeGrowthConfirmed = $state<Record<string, boolean>>({});
  let authorisationConfirmed = $state<Record<string, boolean>>({});
  let missingReceivedPassportConfirmed = $state<Record<string, boolean>>({});
  let findings = $state<Record<string, string>>({});
  let voidingPackageId = $state<string | null>(null);
  let voidPackageReason = $state("");
  let voidPackageDate = $state(isoDay(new Date()));
  let previews = $state<
    Record<string, { growth: boolean; draft: Schemas["PackagePassportDraft"] }>
  >({});
  let busy = $state(false);
  let problem = $state("");
  let sentOnProblem = $state("");
  let lateActionProblem = $state("");
  let notSentProblem = $state("");
  let removeProblem = $state("");
  let packageProblem = $state<Record<string, string>>({});
  let homeGardenerConfirmed = $state(false);
  let editingSentOn = $state(false);
  let editedSentOn = $state("");
  let sentOnReason = $state("");
  let recordingLateAction = $state(false);
  let lateActionDate = $state(isoDay(new Date()));
  let lateActionNote = $state("");
  let markingNotSent = $state(false);
  let notSentReason = $state("");
  let writeSessionSeq = 0;
  let activeWriteSession = 0;

  const now = new Date();
  const todayIso = () => isoDay(new Date());
  const setProblem = (message: string) => (problem = message);
  const trayKey = (row: { containerId: string; batchId: string }) =>
    `${row.containerId}|${row.batchId}`;

  // Only counted trays have plants to send.
  const trays = $derived(
    stock.filter((row) => !row.notCounted && Number(row.quantity) > 0),
  );
  const invoicedKey = (row: { invoiceLineId: string }) =>
    `invoice:${row.invoiceLineId}`;
  const holds = (tray: string) =>
    tray.startsWith("invoice:")
      ? Number(invoiced.find((row) => invoicedKey(row) === tray)?.left ?? 0)
      : Number(trays.find((row) => trayKey(row) === tray)?.quantity ?? 0);
  const choice = $derived(kindChoices.find((item) => item.kind === kind)!);
  const ownSiteNeedsPassport = $derived(
    kind === "OwnSite" && ownSiteOverTenMiles === true,
  );
  const effectiveNeeded = $derived(
    kind === "OwnSite" ? ownSiteNeedsPassport : choice.needed,
  );
  const effectiveWhy = $derived(
    kind === "OwnSite"
      ? ownSiteOverTenMiles === true
        ? i18n.m.compliance.consignments.kinds.OwnSite.whyOver
        : ownSiteOverTenMiles === false
          ? i18n.m.compliance.consignments.kinds.OwnSite.whyWithin
          : i18n.m.compliance.consignments.kinds.OwnSite.whyChoose
      : choice.why,
  );
  const tooMany = $derived(overdrawn(packages, holds));
  const chosenCustomer = $derived(
    customerId
      ? (customers.find((customer) => customer.id === customerId) ?? null)
      : null,
  );
  const needsHomeGardenerConfirm = $derived(
    kind === "InPerson" && Boolean(chosenCustomer?.vatNumber?.trim()),
  );
  const recipientName = $derived(chosenCustomer?.name ?? sentTo);
  const looksLikeNorthernIreland = $derived(
    /\bBT\d{1,2}\s*\d?[A-Z]{0,2}\b/i.test(
      `${chosenCustomer?.address ?? ""} ${notes}`,
    ),
  );
  const recipientWarning = $derived(
    recipientMismatchWarning(packages, invoiced, {
      customerId,
      name: recipientName,
    }),
  );
  const ready = $derived(
    packagesReady(packages) &&
      tooMany.length === 0 &&
      (kind !== "OwnSite" || ownSiteOverTenMiles !== null) &&
      (!needsHomeGardenerConfirm || homeGardenerConfirmed) &&
      (customerId !== "" || sentTo.trim() !== ""),
  );
  const recordBlockedReason = $derived.by(() => {
    if (busy || ready) return "";
    if (kind === "OwnSite" && ownSiteOverTenMiles === null) {
      return i18n.m.compliance.consignments.blocked.ownSiteDistance;
    }
    if (needsHomeGardenerConfirm && !homeGardenerConfirmed) {
      return i18n.m.compliance.consignments.blocked.homeGardener;
    }
    if (!customerId && !sentTo.trim()) {
      return i18n.m.compliance.consignments.blocked.recipient;
    }
    if (tooMany.length > 0) {
      return i18n.m.compliance.consignments.blocked.overdrawn;
    }
    return i18n.m.compliance.consignments.blocked.packages;
  });
  function matchesConsignmentSearch(item: (typeof list)[number], q: string) {
    return (
      item.sentTo.toLowerCase().includes(q) ||
      String(item.number).includes(q) ||
      kindLabel(item.kind).toLowerCase().includes(q)
    );
  }

  const activeList = $derived(
    list.filter(
      (item) =>
        !item.notSentAt &&
        !(item.sentOn < todayIso() && Boolean(item.latePassportActionDate)),
    ),
  );
  const filteredActive = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeList;
    return activeList.filter((item) => matchesConsignmentSearch(item, q));
  });
  const pagedActive = $derived(filteredActive.slice(0, shownCount));
  const pastGapList = $derived(
    list.filter(
      (item) =>
        !item.notSentAt &&
        item.sentOn < todayIso() &&
        Boolean(item.latePassportActionDate),
    ),
  );
  const filteredPastGaps = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pastGapList;
    return pastGapList.filter((item) => matchesConsignmentSearch(item, q));
  });
  const notSentList = $derived(list.filter((item) => Boolean(item.notSentAt)));
  const filteredNotSent = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notSentList;
    return notSentList.filter((item) => matchesConsignmentSearch(item, q));
  });
  const totalMatches = $derived(
    filteredActive.length + filteredPastGaps.length + filteredNotSent.length,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [listRes, custRes] = await Promise.all([
          api.GET("/api/consignments"),
          api.GET("/api/customers"),
        ]);
        list = expectLoaded(listRes, i18n.m.compliance.consignments.loadError);
        customersFailed = !custRes.response.ok;
        customers = custRes.response.ok ? (custRes.data ?? []) : [];
      },
      { reset },
    );
  }

  async function retryCustomers() {
    try {
      const custRes = await api.GET("/api/customers");
      customersFailed = !custRes.response.ok;
      if (custRes.response.ok) {
        customers = custRes.data ?? [];
      }
    } catch {
      customersFailed = true;
    }
  }

  async function loadStockChoices() {
    try {
      const [prodRes, invRes] = await Promise.all([
        api.GET("/api/production"),
        isOn("Invoices") ? api.GET("/api/consignments/invoiced") : null,
      ]);
      stockFailed = !prodRes.response.ok;
      stock = prodRes.response.ok ? (prodRes.data ?? []) : [];
      invoicedFailed = Boolean(invRes && !invRes.response.ok);
      invoiced = invRes && invRes.response.ok ? (invRes.data ?? []) : [];
    } catch {
      stockFailed = true;
      invoicedFailed = isOn("Invoices");
    }
  }

  onMount(() =>
    onStepChange(() => {
      const nextView = stepOf<"detail" | "write">("consignmentView");
      const nextId = stepOf<string>("consignmentId");
      const session = stepOf<number>("consignmentWriteSession");

      if (nextView === "write") {
        if (activeWriteSession > 0 && session === activeWriteSession) {
          opened = null;
          writing = true;
        } else {
          history.back();
        }
        return;
      }

      if (nextView === "detail" && nextId) {
        writing = false;
        activeWriteSession = 0;
        if (opened?.id !== nextId) {
          void open(nextId, false);
        }
        return;
      }

      if (opened || writing) {
        opened = null;
        writing = false;
        activeWriteSession = 0;
        problem = "";
      }
    }),
  );

  onMount(async () => {
    await load();
    if (loader.loaded && initialConsignmentId) {
      await open(initialConsignmentId, false);
      onConsignmentOpened?.();
    } else if (loader.loaded && (startNew || prefillInvoiceNumber != null)) {
      await start(false, prefillInvoiceNumber);
      if (prefillInvoiceNumber != null) {
        onPrefillUsed?.();
      }
    }
  });

  function closeToList() {
    const hasStep = stepOf<string>("consignmentView") !== null;
    opened = null;
    writing = false;
    activeWriteSession = 0;
    problem = "";
    if (hasStep) {
      replaceSteps({
        consignmentView: null,
        consignmentId: null,
        consignmentWriteSession: null,
      });
    }
  }

  const open = (id: string, push = true) =>
    attempt(async () => {
      problem = "";
      const { data, response } = await api.GET("/api/consignments/{id}", {
        params: { path: { id } },
      });
      if (!response.ok || !data) {
        problem =
          response.status === 404
            ? i18n.m.compliance.consignments.notFound
            : i18n.m.compliance.consignments.detailLoadError;
        return;
      }
      opened = data;
      sentOnProblem = "";
      lateActionProblem = "";
      notSentProblem = "";
      removeProblem = "";
      packageProblem = {};
      editingSentOn = false;
      editedSentOn = data.sentOn;
      recordingLateAction = false;
      lateActionDate = data.latePassportActionDate ?? todayIso();
      lateActionNote = data.latePassportActionNote ?? "";
      markingNotSent = false;
      notSentReason = "";
      if (push) {
        activeWriteSession = 0;
        pushSteps({
          consignmentView: "detail",
          consignmentId: id,
          consignmentWriteSession: null,
        });
      }
      if (!data.notSentAt && data.passportNeeded && data.sentOn >= todayIso()) {
        for (const pack of data.packages) {
          if (!pack.passport) {
            void preview(pack.id);
          }
        }
      }
    }, setProblem);

  const start = (push = true, fromInvoiceNumber: number | null = null) =>
    attempt(async () => {
      await loadStockChoices();
      activeWriteSession = ++writeSessionSeq;
      writing = true;
      problem = "";
      kind = "TradeSale";
      ownSiteOverTenMiles = null;
      homeGardenerConfirmed = false;
      customerId = "";
      sentTo = "";
      sentOn = isoDay(new Date());
      notes = "";
      const matching =
        fromInvoiceNumber != null
          ? invoiced.filter(
              (row) => Number(row.invoiceNumber) === fromInvoiceNumber,
            )
          : [];
      if (matching.length > 0) {
        customerId = matching[0].customerId;
        packages = [
          matching.map((row) => ({
            tray: invoicedKey(row),
            quantity: Math.max(1, Number(row.left)),
          })),
        ];
      } else {
        packages = [[{ tray: "", quantity: 1 }]];
      }
      draftId = crypto.randomUUID();
      if (push) {
        pushSteps({
          consignmentView: "write",
          consignmentId: null,
          consignmentWriteSession: activeWriteSession,
        });
      } else {
        replaceSteps({
          consignmentView: "write",
          consignmentId: null,
          consignmentWriteSession: activeWriteSession,
        });
      }
    }, setProblem);

  const record = (event: SubmitEvent) => {
    event.preventDefault();
    busy = true;

    return attempt(
      async () => {
        const { data, error, response } = await api.POST("/api/consignments", {
          body: {
            id: draftId,
            kind,
            overTenMiles: kind === "OwnSite" && ownSiteOverTenMiles === true,
            customerId: customerId || null,
            sentTo: customerId ? null : sentTo.trim(),
            sentOn,
            notes: optional(notes),
            packages: packages.map((lines) => ({
              lines: lines.map((line) => {
                const sold = invoiced.find(
                  (row) => invoicedKey(row) === line.tray,
                );

                if (sold) {
                  return {
                    containerId: sold.containerId,
                    batchId: sold.batchId,
                    quantity: line.quantity,
                    invoiceLineId: sold.invoiceLineId,
                  };
                }

                const [containerId, batchId] = line.tray.split("|");
                return {
                  containerId,
                  batchId,
                  quantity: line.quantity,
                  invoiceLineId: null,
                };
              }),
            })),
          },
        });

        if (data) {
          activeWriteSession = 0;
          problem = "";
          // The form stays, saying Saving…, until there's a consignment to show instead.
          await load();
          await open(data.id, false);
          writing = false;
          busy = false;
          replaceSteps({
            consignmentView: "detail",
            consignmentId: data.id,
            consignmentWriteSession: null,
          });
        } else {
          busy = false;
          problem = consignmentProblem(
            response.status,
            (error as { problem?: string } | undefined)?.problem,
          );
        }
      },
      (message) => {
        if (message) busy = false;
        setProblem(message);
      },
    );
  };

  /** The day the last passport still in use was issued, or null when none is. */
  const standingSince = $derived(
    (opened?.packages ?? [])
      .flatMap((pack) => (pack.passport ? [pack.passport.issuedOn] : []))
      .sort()
      .at(-1) ?? null,
  );

  function toggleDateSent(sentOn: string) {
    editingSentOn = !editingSentOn;
    editedSentOn = standingSince && sentOn > todayIso() ? todayIso() : sentOn;
    sentOnReason = "";
    sentOnProblem = "";
  }

  const previewFor = (packageId: string) =>
    previews[packageId]?.growth === (activeGrowthConfirmed[packageId] ?? false)
      ? previews[packageId]?.draft
      : undefined;

  async function preview(packageId: string) {
    if (!opened) return;
    const id = opened.id;
    const growth = activeGrowthConfirmed[packageId] ?? false;
    problem = "";
    try {
      const { data, response } = await api.GET(
        "/api/consignments/{id}/packages/{packageId}/passport-draft",
        {
          params: {
            path: { id, packageId },
            query: { activeGrowthConfirmed: growth },
          },
        },
      );
      if (opened?.id !== id) return;
      if (response.ok && data) {
        previews[packageId] = { growth, draft: data };
      } else {
        problem = i18n.m.compliance.consignments.previewLoadError;
      }
    } catch {
      problem = i18n.m.compliance.consignments.previewLoadError;
    }
  }

  async function saveSentOn(event: SubmitEvent) {
    event.preventDefault();
    if (!opened || busy) return;
    const id = opened.id;
    busy = true;
    sentOnProblem = "";
    try {
      const { error, response } = await api.PUT(
        "/api/consignments/{id}/sent-on",
        {
          params: { path: { id } },
          body: { sentOn: editedSentOn, reason: optional(sentOnReason) },
        },
      );
      busy = false;
      if (response.ok) {
        editingSentOn = false;
        previews = {};
        await load();
        await open(id, false);
      } else {
        const code = (error as { problem?: string } | undefined)?.problem;
        sentOnProblem =
          code === "Issued"
            ? i18n.m.compliance.consignments.problems.dateWithPassport
            : consignmentProblem(response.status, code);
      }
    } catch {
      busy = false;
      sentOnProblem = i18n.m.compliance.consignments.sentOnSaveError;
    }
  }

  async function saveNotSent(event: SubmitEvent) {
    event.preventDefault();
    if (!opened || busy) return;
    if (standingSince && !notSentReason.trim()) {
      notSentProblem = i18n.m.compliance.consignments.problems.reasonNeeded;
      return;
    }
    const id = opened.id;
    busy = true;
    notSentProblem = "";
    try {
      const res = await fetch(`/api/consignments/${id}/not-sent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: optional(notSentReason) }),
      });
      busy = false;
      if (res.ok) {
        markingNotSent = false;
        notSentReason = "";
        await load();
        await open(id, false);
      } else {
        let code: string | undefined;
        try {
          code = ((await res.json()) as { problem?: string }).problem;
        } catch {
          code = undefined;
        }
        notSentProblem = consignmentProblem(res.status, code);
      }
    } catch {
      busy = false;
      notSentProblem = i18n.m.compliance.consignments.notSentSaveError;
    }
  }

  async function saveLateAction(event: SubmitEvent) {
    event.preventDefault();
    if (!opened || busy) return;
    const note = lateActionNote.trim();
    if (!note) {
      lateActionProblem = i18n.m.compliance.consignments.lateActionRequired;
      return;
    }
    const id = opened.id;
    busy = true;
    lateActionProblem = "";
    try {
      const { error, response } = await api.POST(
        "/api/consignments/{id}/late-passport-action",
        {
          params: { path: { id } },
          body: { actionDate: lateActionDate, note },
        },
      );
      busy = false;
      if (response.ok) {
        recordingLateAction = false;
        await load();
        await open(id, false);
      } else {
        lateActionProblem = consignmentProblem(
          response.status,
          (error as { problem?: string } | undefined)?.problem,
        );
      }
    } catch {
      busy = false;
      lateActionProblem = i18n.m.compliance.consignments.lateActionSaveError;
    }
  }

  const issue = (packageId: string) => {
    const fingerprint = previewFor(packageId)?.fingerprint;
    if (!opened || !fingerprint || busy) {
      return;
    }

    const id = opened.id;
    busy = true;
    packageProblem = { ...packageProblem, [packageId]: "" };

    return attempt(
      async () => {
        const { error, response } = await api.POST(
          "/api/consignments/{id}/packages/{packageId}/passport",
          {
            params: { path: { id, packageId } },
            body: {
              examined: examined[packageId] ?? false,
              previewFingerprint: fingerprint,
              activeGrowthConfirmed: activeGrowthConfirmed[packageId] ?? false,
              findings: optional(findings[packageId] ?? ""),
              authorisationConfirmed:
                authorisationConfirmed[packageId] ?? false,
              missingReceivedPassportConfirmed:
                missingReceivedPassportConfirmed[packageId] ?? false,
            },
          },
        );
        busy = false;
        const refused = (error as { problem?: string } | undefined)?.problem;
        const nextErr = response.ok
          ? ""
          : consignmentProblem(response.status, refused);
        if (
          response.ok ||
          refused === "PassportPreviewChanged" ||
          refused === "AuthorisationUnconfirmed" ||
          refused === "MissingReceivedPassportUnconfirmed"
        ) {
          delete previews[packageId];
        }
        await open(id, false);
        await load();
        if (nextErr) {
          packageProblem = { ...packageProblem, [packageId]: nextErr };
        }
        if (
          refused === "AuthorisationUnconfirmed" ||
          refused === "MissingReceivedPassportUnconfirmed"
        ) {
          await preview(packageId);
        }
      },
      (message) => {
        if (message) busy = false;
        packageProblem = { ...packageProblem, [packageId]: message };
      },
    );
  };

  async function markPackageNotUsed(event: SubmitEvent, packageId: string) {
    event.preventDefault();
    if (!opened || busy || !voidPackageReason.trim()) return;
    const id = opened.id;
    busy = true;
    packageProblem = { ...packageProblem, [packageId]: "" };
    try {
      const { error, response } = await api.POST(
        "/api/consignments/{id}/packages/{packageId}/passport/not-used",
        {
          params: { path: { id, packageId } },
          body: {
            reason: voidPackageReason.trim(),
            date: voidPackageDate,
          },
        },
      );
      busy = false;
      if (response.ok) {
        voidingPackageId = null;
        voidPackageReason = "";
        delete previews[packageId];
        await load();
        await open(id, false);
      } else {
        packageProblem = {
          ...packageProblem,
          [packageId]: consignmentProblem(
            response.status,
            (error as { problem?: string } | undefined)?.problem,
          ),
        };
      }
    } catch {
      busy = false;
      packageProblem = {
        ...packageProblem,
        [packageId]: i18n.m.compliance.whereWeStand.declSaveError,
      };
    }
  }

  const remove = () => {
    if (
      !opened ||
      !confirm(
        i18n.t(i18n.m.compliance.consignments.confirmRemove, {
          number: opened.number,
        }),
      )
    ) {
      return;
    }

    const id = opened.id;
    removeProblem = "";

    return attempt(
      async () => {
        const { error, response } = await api.DELETE("/api/consignments/{id}", {
          params: { path: { id } },
        });

        if (response.ok) {
          closeToList();
          await load();
        } else {
          removeProblem = consignmentProblem(
            response.status,
            (error as { problem?: string } | undefined)?.problem,
          );
        }
      },
      (message) => (removeProblem = message),
    );
  };

  // Plants from an invoice usually go to that customer, with the invoiced quantity carried over.
  function fromInvoice(line: DraftLine) {
    const sold = invoiced.find((row) => invoicedKey(row) === line.tray);

    if (sold) {
      line.quantity = Math.max(1, Number(sold.left));
      if (!customerId && !sentTo.trim()) {
        customerId = sold.customerId;
      }
    }
  }

  const trayWords = (row: Schemas["ProductionRow"]) =>
    row.locationName
      ? i18n.t(i18n.m.compliance.consignments.trayWordsWithPlace, {
          code: row.labelCode,
          plant: plantName(row.commonName, row.variety),
          qty: row.quantity,
          place: row.locationName,
        })
      : i18n.t(i18n.m.compliance.consignments.trayWords, {
          code: row.labelCode,
          plant: plantName(row.commonName, row.variety),
          qty: row.quantity,
        });

  const packagesCount = (packages: number | string) =>
    i18n.plural(i18n.m.compliance.consignments.packagesCount, Number(packages));
</script>

{#snippet consignmentWords(item: Schemas["ConsignmentSummary"], last: string)}
  <span class="consignment-words">
    <strong>{item.number} · {item.sentTo}</strong>
    <span class="muted">
      {`${kindLabel(item.kind)}, ${dayLabel(item.sentOn, now)}`} · {last}
    </span>
  </span>
{/snippet}

{#snippet dateSentForm(style: string)}
  <!-- The button that opened the form has gone, so the keyboard and screen reader carry on from the form. -->
  <form
    class={style}
    onsubmit={saveSentOn}
    {@attach (form) => focusGroup(form)}
  >
    <DayPicker
      bind:value={editedSentOn}
      label={i18n.m.compliance.consignments.dateSentLabel}
      min={standingSince}
      max={standingSince ? todayIso() : addDays(todayIso(), 14)}
    />
    <p class="muted">
      {standingSince
        ? i18n.t(i18n.m.compliance.consignments.dateWithPassportHint, {
            day: dayLabel(standingSince, now),
          })
        : i18n.m.compliance.consignments.correctDateSentHint}
    </p>
    <label>
      {i18n.m.compliance.consignments.dateReasonLabel}
      <input
        bind:value={sentOnReason}
        maxlength="500"
        placeholder={i18n.m.compliance.consignments.dateReasonPlaceholder}
      />
    </label>
    {#if sentOnProblem}
      <p class="problem" role="alert">{sentOnProblem}</p>
    {/if}
    <div class="row">
      <button type="submit" disabled={busy}>
        {i18n.m.compliance.consignments.saveDateSent}
      </button>
      <button
        type="button"
        class="secondary"
        onclick={() => (editingSentOn = false)}
      >
        {i18n.m.common.cancel}
      </button>
    </div>
  </form>
{/snippet}

{#if opened}
  {@const consignment = opened}
  {@const neverSent = Boolean(consignment.notSentAt)}
  {@const sentInPast = consignment.sentOn < todayIso()}
  {@const hasActivePassports = consignment.packages.some((pack) =>
    Boolean(pack.passport),
  )}
  {@const hasVoidedPassports = consignment.packages.some(
    (pack) => (pack.voidedPassports?.length ?? 0) > 0,
  )}
  {@const hasUnpassported =
    !neverSent &&
    consignment.passportNeeded &&
    consignment.packages.some((pack) => !pack.passport)}
  {@const noneIssued = !hasActivePassports}
  {@const offersDateAbove = sentInPast && hasUnpassported && noneIssued}
  <main class="page-form">
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={closeToList}>
        <ArrowLeft size={16} aria-hidden="true" />
        {i18n.m.compliance.consignments.backToConsignments}
      </button>
    </div>
    <h1 tabindex="-1" bind:this={detailHeading}>
      {i18n.t(i18n.m.compliance.consignments.crumbDetail, {
        number: consignment.number,
      })}
    </h1>
    <p>
      {#each i18n.parts( i18n.m.compliance.consignments.detailSummary, { kind: kindLabel(consignment.kind), sentTo: consignment.sentTo, day: dayLabel(consignment.sentOn, now) } ) as part, index (index)}{#if part.key === "kind"}<strong>
            {part.text}
          </strong>{:else}{part.text}{/if}{/each}
    </p>
    {#if neverSent}
      <section
        class="card stack tight"
        aria-label={i18n.m.compliance.consignments.neverSentAria}
      >
        <strong>{i18n.m.compliance.consignments.neverSentHeading}</strong>
        <p class="muted">
          {consignment.notSentBy
            ? consignment.notSentReason
              ? i18n.t(
                  i18n.m.compliance.consignments.recordedOnByThisConsignmentNo,
                  {
                    notSentAt: dayLabel(
                      consignment.notSentAt!.slice(0, 10),
                      now,
                    ),
                    notSentBy: consignment.notSentBy,
                    notSentReason: consignment.notSentReason,
                  },
                )
              : i18n.t(
                  i18n.m.compliance.consignments.recordedOnByThisConsignmentNo2,
                  {
                    notSentAt: dayLabel(
                      consignment.notSentAt!.slice(0, 10),
                      now,
                    ),
                    notSentBy: consignment.notSentBy,
                  },
                )
            : consignment.notSentReason
              ? i18n.t(
                  i18n.m.compliance.consignments
                    .recordedOnThisConsignmentNoLonger,
                  {
                    notSentAt: dayLabel(
                      consignment.notSentAt!.slice(0, 10),
                      now,
                    ),
                    notSentReason: consignment.notSentReason,
                  },
                )
              : i18n.t(
                  i18n.m.compliance.consignments
                    .recordedOnThisConsignmentNoLonger2,
                  {
                    notSentAt: dayLabel(
                      consignment.notSentAt!.slice(0, 10),
                      now,
                    ),
                  },
                )}
          {i18n.m.compliance.consignments.anyPassportsMarkedNotUsedStay}
        </p>
      </section>
    {:else}
      <p class="card {consignment.passportNeeded ? '' : 'muted'}">
        {consignment.why}
      </p>
    {/if}
    {#if consignment.recipientWarning}
      <p class="caution" role="status">{consignment.recipientWarning}</p>
    {/if}
    {#if consignment.notes}<p class="muted">{consignment.notes}</p>{/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

    {#if consignment.latePassportActionDate && !(!neverSent && sentInPast && hasUnpassported)}
      <section
        class="card stack tight"
        aria-label={i18n.m.compliance.consignments.lateNoteAria}
      >
        <strong>
          {i18n.t(i18n.m.compliance.consignments.lateNoteHeading, {
            day: dayLabel(consignment.latePassportActionDate, now),
          })}
        </strong>
        <p>{consignment.latePassportActionNote}</p>
        {#if consignment.latePassportRecordedBy || consignment.latePassportRecordedAt}
          <span class="muted">
            {consignment.latePassportRecordedBy
              ? consignment.latePassportRecordedAt
                ? i18n.t(i18n.m.compliance.consignments.recordedByAt, {
                    by: consignment.latePassportRecordedBy,
                    at: momentLabel(consignment.latePassportRecordedAt),
                  })
                : i18n.t(i18n.m.compliance.consignments.recordedByOnly, {
                    by: consignment.latePassportRecordedBy,
                  })
              : consignment.latePassportRecordedAt
                ? i18n.t(i18n.m.compliance.consignments.recordedAtOnly, {
                    at: momentLabel(consignment.latePassportRecordedAt),
                  })
                : i18n.m.compliance.consignments.recorded}
          </span>
        {/if}
      </section>
    {/if}

    {#if !neverSent && sentInPast && hasUnpassported}
      <section
        class="card notice stack"
        aria-label={i18n.m.compliance.consignments.pastGapAria}
      >
        <p>{latePassportNotice(consignment.sentOn, now)}</p>
        {#if consignment.latePassportActionDate}
          <div class="card stack tight">
            <strong>
              {i18n.t(i18n.m.compliance.consignments.pastGapRecordedOn, {
                day: dayLabel(consignment.latePassportActionDate, now),
              })}
            </strong>
            <p>{consignment.latePassportActionNote}</p>
            {#if consignment.latePassportRecordedBy || consignment.latePassportRecordedAt}
              <span class="muted">
                {consignment.latePassportRecordedBy
                  ? consignment.latePassportRecordedAt
                    ? i18n.t(i18n.m.compliance.consignments.recordedByAt, {
                        by: consignment.latePassportRecordedBy,
                        at: momentLabel(consignment.latePassportRecordedAt),
                      })
                    : i18n.t(i18n.m.compliance.consignments.recordedByOnly, {
                        by: consignment.latePassportRecordedBy,
                      })
                  : consignment.latePassportRecordedAt
                    ? i18n.t(i18n.m.compliance.consignments.recordedAtOnly, {
                        at: momentLabel(consignment.latePassportRecordedAt),
                      })
                    : i18n.m.compliance.consignments.recorded}
              </span>
            {/if}
          </div>
        {/if}
        <div class="row">
          {#if noneIssued}
            <button
              type="button"
              class="secondary"
              onclick={() => toggleDateSent(consignment.sentOn)}
            >
              {editingSentOn
                ? i18n.m.compliance.consignments.hideDateChange
                : i18n.m.compliance.consignments.correctDateSent}
            </button>
          {/if}
          <button
            type="button"
            class={consignment.latePassportActionDate ? "secondary" : ""}
            onclick={() => {
              recordingLateAction = !recordingLateAction;
              lateActionProblem = "";
            }}
          >
            {recordingLateAction
              ? i18n.m.common.cancel
              : consignment.latePassportActionDate
                ? i18n.m.compliance.consignments.updateWhatWasDone
                : i18n.m.compliance.consignments.recordWhatWasDone}
          </button>
        </div>

        {#if editingSentOn && noneIssued}
          {@render dateSentForm("stack")}
        {/if}

        {#if recordingLateAction}
          <form class="stack" onsubmit={saveLateAction}>
            <DayPicker
              bind:value={lateActionDate}
              label={i18n.m.compliance.consignments.actionDateLabel}
              max={todayIso()}
            />
            <label>
              {i18n.m.compliance.consignments.whatWasDoneLabel}
              <textarea
                bind:value={lateActionNote}
                rows="3"
                maxlength="1000"
                required
                placeholder={i18n.m.compliance.consignments
                  .whatWasDonePlaceholder}></textarea>
            </label>
            {#if lateActionProblem}
              <p class="problem" role="alert">{lateActionProblem}</p>
            {/if}
            <div class="row">
              <button type="submit" disabled={busy}>
                {i18n.m.compliance.consignments.saveWhatWasDone}
              </button>
              <button
                type="button"
                class="secondary"
                onclick={() => (recordingLateAction = false)}
              >
                {i18n.m.common.cancel}
              </button>
            </div>
          </form>
        {/if}
      </section>
    {/if}

    {#each consignment.packages as pack (pack.id)}
      <section
        class="form-card stack"
        aria-label={i18n.t(i18n.m.compliance.consignments.packageHeading, {
          number: pack.number,
        })}
      >
        <h2 class="form-heading">
          {i18n.t(i18n.m.compliance.consignments.packageHeading, {
            number: pack.number,
          })}
        </h2>
        <ul class="plain-list">
          {#each pack.lines as line, index (index)}
            <li>
              <strong>{line.quantity} {line.plantName}</strong>
              <span class="muted">
                · {line.invoiceNumber
                  ? line.invoicedCustomerName
                    ? i18n.t(
                        i18n.m.compliance.consignments
                          .lineDetailInvoiceCustomer,
                        {
                          code: line.traceabilityCode,
                          tray: line.labelCode,
                          invoice: line.invoiceNumber,
                          customer: line.invoicedCustomerName,
                        },
                      )
                    : i18n.t(i18n.m.compliance.consignments.lineDetailInvoice, {
                        code: line.traceabilityCode,
                        tray: line.labelCode,
                        invoice: line.invoiceNumber,
                      })
                  : i18n.t(i18n.m.compliance.consignments.lineDetailPlain, {
                      code: line.traceabilityCode,
                      tray: line.labelCode,
                    })}
              </span>
            </li>
          {/each}
        </ul>

        {#if consignment.kind !== "InPerson" && pack.lines.some((line) => line.propagatingMaterial)}
          <p class="caution">
            {i18n.m.compliance.consignments.propagatingWarningDetail}
          </p>
        {/if}
        {#if pack.voidedPassports && pack.voidedPassports.length > 0}
          <div class="card stack tight">
            {#each pack.voidedPassports as oldPassport, idx (idx)}
              <p class="muted">
                {#if oldPassport.voidedOn}{#if oldPassport.voidReason}{#each i18n.parts( i18n.m.compliance.consignments.passportIssuedMarkedNotUsedOn, { notUsed: i18n.m.compliance.consignments.notUsed, issuedOn: dayLabel(oldPassport.issuedOn, now), voidedOn: dayLabel(oldPassport.voidedOn, now), voidReason: oldPassport.voidReason } ) as part, index (index)}{#if part.key === "notUsed"}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}{:else}{#each i18n.parts( i18n.m.compliance.consignments.passportIssuedMarkedNotUsedOn2, { notUsed: i18n.m.compliance.consignments.notUsed, issuedOn: dayLabel(oldPassport.issuedOn, now), voidedOn: dayLabel(oldPassport.voidedOn, now) } ) as part, index (index)}{#if part.key === "notUsed"}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}{/if}{:else}{#if oldPassport.voidReason}{#each i18n.parts( i18n.m.compliance.consignments.passportIssued, { notUsed: i18n.m.compliance.consignments.notUsed, issuedOn: dayLabel(oldPassport.issuedOn, now), voidReason: oldPassport.voidReason } ) as part, index (index)}{#if part.key === "notUsed"}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}{:else}{#each i18n.parts( i18n.m.compliance.consignments.passportIssued2, { notUsed: i18n.m.compliance.consignments.notUsed, issuedOn: dayLabel(oldPassport.issuedOn, now) } ) as part, index (index)}{#if part.key === "notUsed"}<strong>
                          {part.text}
                        </strong>{:else}{part.text}{/if}{/each}{/if}{/if}
              </p>
            {/each}
          </div>
        {/if}
        {#if pack.passport}
          <PackagePassportCard
            caption={i18n.t(i18n.m.compliance.consignments.passportCaption, {
              number: pack.number,
            })}
            partB={pack.passport.partB}
            lines={pack.passport.lines}
          >
            <span>
              {i18n.t(i18n.m.compliance.consignments.issuedOn, {
                day: dayLabel(pack.passport.issuedOn, now),
              })}
            </span>
            {#each pack.passport.lines as line (line.partC + line.partD)}
              <span class="muted">{line.partC}, D: {line.rule}</span>
            {/each}
          </PackagePassportCard>
          <div class="row">
            <PrintButton
              href="/api/labels/passports/{pack.id}"
              kind="PackagePassport"
              label={i18n.m.compliance.consignments.printPassport}
            />
            {#if !sentInPast}
              <button
                type="button"
                class="secondary"
                onclick={() => {
                  voidingPackageId =
                    voidingPackageId === pack.id ? null : pack.id;
                  voidPackageReason = "";
                  voidPackageDate = todayIso();
                }}
              >
                {voidingPackageId === pack.id
                  ? i18n.m.common.cancel
                  : i18n.m.compliance.consignments.markNotUsed}
              </button>
            {/if}
          </div>
          {#if voidingPackageId === pack.id}
            <form
              class="card stack tight"
              onsubmit={(event) => void markPackageNotUsed(event, pack.id)}
            >
              <label>
                {i18n.m.compliance.consignments.voidReasonLabel}
                <input
                  bind:value={voidPackageReason}
                  maxlength="500"
                  required
                  placeholder={i18n.m.compliance.consignments
                    .voidReasonPlaceholder}
                />
              </label>
              <DayPicker
                bind:value={voidPackageDate}
                label={i18n.m.compliance.consignments.voidDateLabel}
                min={pack.passport.issuedOn}
                max={todayIso()}
              />
              <p class="muted">
                {i18n.m.compliance.consignments.voidKeepNote}
              </p>
              <div class="row">
                <button
                  type="submit"
                  disabled={busy || !voidPackageReason.trim()}
                >
                  {i18n.m.compliance.consignments.saveAsNotUsed}
                </button>
              </div>
              {#if !busy && !voidPackageReason.trim()}
                <p class="muted">
                  {i18n.m.compliance.consignments.voidReasonRequired}
                </p>
              {/if}
              {#if packageProblem[pack.id]}
                <p class="problem" role="alert">{packageProblem[pack.id]}</p>
              {/if}
            </form>
          {/if}
        {:else if !neverSent && consignment.passportNeeded && !sentInPast}
          {@const draft = previewFor(pack.id)}
          <label class="tick">
            <input
              type="checkbox"
              bind:checked={activeGrowthConfirmed[pack.id]}
              onchange={() => void preview(pack.id)}
            />
            {i18n.m.compliance.consignments.activeGrowthCheck}
          </label>
          <div aria-live="polite">
            {#if draft?.passport}
              <PackagePassportCard
                caption={i18n.t(
                  i18n.m.compliance.consignments.passportPreviewCaption,
                  { number: pack.number },
                )}
                partB={draft.passport.partB}
                lines={draft.passport.lines}
              >
                {#each draft.passport.lines as line (line.partC + line.partD + line.partA)}
                  <span class="muted">{line.partC}, D: {line.rule}</span>
                {/each}
              </PackagePassportCard>
            {:else if draft?.problems.length}
              <div class="card caution stack tight">
                {#each draft.problems as message (message)}
                  <p>{message}</p>
                {/each}
                {#if draft.needsNurseryDetails && onOpenNurseryDetails}
                  <div>
                    <button
                      type="button"
                      class="secondary"
                      onclick={onOpenNurseryDetails}
                    >
                      {i18n.m.buying.invoices.goToNurseryDetails}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                {/if}
              </div>
            {:else}
              <p class="muted">
                {i18n.m.compliance.consignments.loadingPreview}
              </p>
            {/if}
          </div>
          <button
            class="secondary"
            disabled={busy}
            onclick={() => preview(pack.id)}
          >
            {draft
              ? i18n.m.compliance.consignments.refreshPreview
              : i18n.m.compliance.consignments.previewPassport}
          </button>
          {#if draft?.recipientWarning && draft.recipientWarning !== consignment.recipientWarning}
            <p class="caution">{draft.recipientWarning}</p>
          {/if}
          {#if draft?.pestFreeAreaWarning}
            <p class="card caution" role="status">
              {draft.pestFreeAreaWarning}
            </p>
          {/if}
          {#if draft?.missingReceivedPassportWarning}
            <div class="card caution stack tight" role="status">
              <p>{draft.missingReceivedPassportWarning}</p>
              <label class="tick">
                <input
                  type="checkbox"
                  bind:checked={missingReceivedPassportConfirmed[pack.id]}
                />
                {i18n.m.compliance.consignments.confirmMissingReceivedPassport}
              </label>
            </div>
          {/if}
          {#if draft?.authorisationWarning}
            <p class="caution">{draft.authorisationWarning}</p>
          {/if}
          {#if draft?.authorisationNeedsConfirmation}
            <label class="tick">
              <input
                type="checkbox"
                bind:checked={authorisationConfirmed[pack.id]}
              />
              {i18n.m.compliance.consignments.confirmAuthorisation}
            </label>
          {/if}
          <label class="tick">
            <input type="checkbox" bind:checked={examined[pack.id]} />
            {i18n.m.compliance.consignments.confirmExamined}
          </label>
          <label>
            {i18n.m.compliance.consignments.findingsLabel}
            <input
              bind:value={findings[pack.id]}
              maxlength="200"
              enterkeyhint="done"
              placeholder={i18n.m.compliance.consignments.findingsPlaceholder}
            />
          </label>
          <p class="muted">
            {i18n.m.compliance.consignments.checkPreviewFirst}
          </p>
          {@const issueBlockedReason = busy
            ? ""
            : !draft?.fingerprint
              ? i18n.m.compliance.consignments.issueBlockedPreview
              : draft.authorisationNeedsConfirmation &&
                  !authorisationConfirmed[pack.id]
                ? i18n.m.compliance.consignments.issueBlockedAuth
                : draft.missingReceivedPassportNeedsConfirmation &&
                    !missingReceivedPassportConfirmed[pack.id]
                  ? i18n.m.compliance.consignments.issueBlockedMissingReceived
                  : !examined[pack.id]
                    ? i18n.m.compliance.consignments.issueBlockedExamined
                    : ""}
          <button
            disabled={busy ||
              !examined[pack.id] ||
              !draft?.fingerprint ||
              (draft.authorisationNeedsConfirmation &&
                !authorisationConfirmed[pack.id]) ||
              (draft.missingReceivedPassportNeedsConfirmation &&
                !missingReceivedPassportConfirmed[pack.id])}
            onclick={() => issue(pack.id)}
          >
            {i18n.m.compliance.consignments.issuePassportButton}
          </button>
          {#if issueBlockedReason}
            <p class="muted">{issueBlockedReason}</p>
          {/if}
          {#if packageProblem[pack.id]}
            <p class="problem" role="alert">{packageProblem[pack.id]}</p>
          {/if}
        {/if}
      </section>
    {/each}
    {#if !neverSent && consignment.passportNeeded}
      <p class="muted">
        {i18n.m.compliance.consignments.onePassportFootnote}
      </p>
    {/if}
    {#if consignment.sentOnChanges?.length}
      <section class="card stack tight" aria-labelledby="date-sent-changes">
        <h2 id="date-sent-changes" class="form-heading">
          {i18n.m.compliance.consignments.dateChangesHeading}
        </h2>
        <ul class="plain-list">
          {#each consignment.sentOnChanges as change (change.changedAt)}
            <li>{dateChangeWords(change, now)}</li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if !neverSent}
      <div class="stack">
        {#if !offersDateAbove && editingSentOn}
          {@render dateSentForm("card stack")}
        {:else if markingNotSent}
          <form
            class="card stack"
            onsubmit={saveNotSent}
            {@attach (form) => focusGroup(form)}
          >
            <p>
              {hasActivePassports
                ? i18n.m.compliance.consignments.notSentWithPassportBody
                : i18n.m.compliance.consignments.notSentConfirmBody}
            </p>
            <label>
              {hasActivePassports
                ? i18n.m.compliance.consignments.notSentReasonNeededLabel
                : i18n.m.compliance.consignments.notSentReasonLabel}
              <input
                bind:value={notSentReason}
                maxlength="500"
                required={hasActivePassports}
                placeholder={i18n.m.compliance.consignments
                  .notSentReasonPlaceholder}
              />
            </label>
            {#if notSentProblem}
              <p class="problem" role="alert">{notSentProblem}</p>
            {/if}
            <div class="row">
              <button type="submit" disabled={busy}>
                {i18n.m.compliance.consignments.confirmPlantsNeverWent}
              </button>
              <button
                type="button"
                class="secondary"
                onclick={() => (markingNotSent = false)}
              >
                {i18n.m.common.cancel}
              </button>
            </div>
          </form>
        {:else}
          <div class="row">
            {#if !offersDateAbove}
              <button
                type="button"
                class="secondary"
                disabled={busy}
                onclick={() => toggleDateSent(consignment.sentOn)}
              >
                {i18n.m.compliance.consignments.changeDateSent}
              </button>
            {/if}
            <button
              type="button"
              class="secondary"
              disabled={busy}
              onclick={() => {
                markingNotSent = true;
                notSentProblem = "";
              }}
            >
              {i18n.m.compliance.consignments.plantsNeverWentButton}
            </button>
            {#if !hasActivePassports && !hasVoidedPassports}
              <button
                type="button"
                class="secondary"
                disabled={busy}
                onclick={remove}
              >
                {i18n.m.compliance.consignments.removeConsignment}
              </button>
            {/if}
          </div>
        {/if}
        {#if removeProblem}
          <p class="problem" role="alert">{removeProblem}</p>
        {/if}
      </div>
    {/if}
  </main>
{:else if writing}
  <main class="page-form">
    <div class="detail-top">
      <button type="button" class="secondary detail-back" onclick={closeToList}>
        <ArrowLeft size={16} aria-hidden="true" />
        {i18n.m.compliance.consignments.backToConsignments}
      </button>
    </div>
    <h1 tabindex="-1" bind:this={writeHeading}>
      {i18n.m.compliance.consignments.crumbNew}
    </h1>
    {#if kind !== "InPerson"}
      <p class="muted">
        {i18n.m.compliance.consignments.propagatingWarningNew}
      </p>
    {/if}
    {#if kind === "DistanceSale"}
      <p class="card caution" role="status">
        {i18n.m.compliance.consignments.ukPlantPassportsCoverGreatBritain}
        {looksLikeNorthernIreland
          ? i18n.m.compliance.consignments.sendingPlantsToNorthernIrelandNeeds
          : i18n.m.compliance.consignments.sendingPlantsToNorthernIrelandNeeds2}
      </p>
    {/if}
    <form class="stack" onsubmit={record}>
      <fieldset class="form-card">
        <legend>
          {i18n.m.compliance.consignments.howAreTheyGoing}
        </legend>
        <div class="stack">
          <div class="segmented two">
            {#each kindChoices as item (item.kind)}
              <button
                type="button"
                class={kind === item.kind ? "" : "secondary"}
                aria-pressed={kind === item.kind}
                onclick={() => {
                  kind = item.kind;
                  if (item.kind !== "OwnSite") ownSiteOverTenMiles = null;
                }}
              >
                {item.label}
              </button>
            {/each}
          </div>
          {#if kind === "OwnSite"}
            <div class="segmented two">
              <button
                type="button"
                class={ownSiteOverTenMiles === false ? "" : "secondary"}
                aria-pressed={ownSiteOverTenMiles === false}
                onclick={() => (ownSiteOverTenMiles = false)}
              >
                {i18n.m.compliance.consignments.withinTenMiles}
              </button>
              <button
                type="button"
                class={ownSiteOverTenMiles === true ? "" : "secondary"}
                aria-pressed={ownSiteOverTenMiles === true}
                onclick={() => (ownSiteOverTenMiles = true)}
              >
                {i18n.m.compliance.consignments.overTenMiles}
              </button>
            </div>
          {/if}
          <p class={effectiveNeeded ? "card" : "muted"} role="status">
            {#if kind !== "OwnSite" || ownSiteOverTenMiles !== null}
              <strong>
                {effectiveNeeded
                  ? i18n.m.compliance.consignments.passportNeededLead
                  : i18n.m.compliance.consignments.noPassportNeededLead}
              </strong>
            {/if}
            {effectiveWhy}
          </p>
        </div>
      </fieldset>

      <div class="form-card stack">
        {#if customersFailed}
          <LoadError
            message={i18n.m.compliance.consignments.customersLoadError}
            onRetry={() => void retryCustomers()}
          />
        {:else}
          <label>
            {i18n.m.compliance.consignments.goingTo}
            <select bind:value={customerId}>
              <option value="">
                {i18n.m.compliance.consignments.notOnCustomerList}
              </option>
              {#each customers as customer (customer.id)}
                <option value={customer.id}>{customer.name}</option>
              {/each}
            </select>
          </label>
        {/if}
        {#if !customerId}
          <label>
            {i18n.m.compliance.consignments.recipientNameLabel}
            <input
              bind:value={sentTo}
              maxlength="200"
              autocapitalize="words"
              placeholder={i18n.m.compliance.consignments
                .recipientNamePlaceholder}
            />
          </label>
        {/if}
        {#if needsHomeGardenerConfirm}
          <div class="card caution stack tight" role="status">
            <p>
              {i18n.t(i18n.m.compliance.consignments.vatCustomerNotice, {
                name: chosenCustomer?.name,
                vat: chosenCustomer?.vatNumber,
              })}
            </p>
            <label class="tick">
              <input type="checkbox" bind:checked={homeGardenerConfirmed} />
              {i18n.m.compliance.consignments.confirmHomeGardener}
            </label>
          </div>
        {/if}
        <DayPicker
          bind:value={sentOn}
          label={i18n.m.compliance.consignments.goingOn}
          max={addDays(isoDay(new Date()), 14)}
        />
        <label>
          {i18n.m.compliance.consignments.notesOptional}
          <input
            bind:value={notes}
            maxlength="200"
            placeholder={i18n.m.compliance.consignments.notesPlaceholder}
          />
        </label>
      </div>

      {#if stockFailed || invoicedFailed}
        <LoadError
          message={stockFailed && invoicedFailed
            ? i18n.m.compliance.consignments.bothStockAndInvoicedFailed
            : stockFailed
              ? i18n.m.compliance.consignments.stockLoadFailed
              : i18n.m.compliance.consignments.invoicedLoadFailed}
          onRetry={() => void loadStockChoices()}
        />
      {/if}

      <p class="muted">
        {i18n.m.compliance.consignments.doesntTakeOffTray}
      </p>

      {#each packages as lines, index (index)}
        <fieldset class="form-card">
          <legend>
            {i18n.t(i18n.m.compliance.consignments.packageHeading, {
              number: index + 1,
            })}
          </legend>
          <div class="stack">
            {#if !stockFailed && trays.length === 0 && invoiced.length === 0}
              <p class="muted">
                {i18n.m.compliance.consignments.noCountedTrays}
              </p>
            {/if}
            {#each lines as line, lineIndex (lineIndex)}
              <div class="consignment-line">
                <label>
                  {i18n.m.compliance.consignments.trayLabel}
                  <select
                    bind:value={line.tray}
                    required
                    onchange={() => fromInvoice(line)}
                  >
                    <option value="">
                      {i18n.m.compliance.consignments.chooseOption}
                    </option>
                    <optgroup
                      label={i18n.m.compliance.consignments.inTraysGroup}
                    >
                      {#each trays as row (trayKey(row))}
                        <option value={trayKey(row)}>{trayWords(row)}</option>
                      {/each}
                    </optgroup>
                    {#if invoiced.length > 0}
                      <optgroup
                        label={i18n.m.compliance.consignments
                          .alreadyInvoicedGroup}
                      >
                        {#each invoiced as row (row.invoiceLineId)}
                          <option value={invoicedKey(row)}>
                            {i18n.t(i18n.m.compliance.consignments.invoice, {
                              invoiceNumber: row.invoiceNumber,
                            })} · {`${row.left} ${row.plantName}`} · {row.customerName}
                          </option>
                        {/each}
                      </optgroup>
                    {/if}
                  </select>
                </label>
                <label>
                  {i18n.m.compliance.consignments.plantsLabel}
                  <input
                    type="number"
                    inputmode="numeric"
                    min="1"
                    bind:value={line.quantity}
                    required
                  />
                </label>
                {#if lines.length > 1}
                  <button
                    type="button"
                    class="link-button"
                    onclick={() => lines.splice(lineIndex, 1)}
                  >
                    <Trash2 size={16} aria-hidden="true" />{i18n.m.compliance
                      .consignments.removeTray}
                  </button>
                {/if}
              </div>
              {#if tooMany.includes(line.tray)}
                <p class="problem">
                  {i18n.t(i18n.m.compliance.consignments.overdrawnError, {
                    holds: holds(line.tray),
                  })}
                </p>
              {/if}
            {/each}
            <div class="row">
              <button
                type="button"
                class="secondary"
                onclick={() => lines.push({ tray: "", quantity: 1 })}
              >
                {i18n.m.compliance.consignments.addAnotherTray}
              </button>
              {#if packages.length > 1}
                <button
                  type="button"
                  class="link-button"
                  onclick={() => packages.splice(index, 1)}
                >
                  <Trash2 size={16} aria-hidden="true" />{i18n.m.compliance
                    .consignments.removePackage}
                </button>
              {/if}
            </div>
          </div>
        </fieldset>
      {/each}
      <button
        type="button"
        class="secondary"
        onclick={() => packages.push([{ tray: "", quantity: 1 }])}
      >
        {i18n.m.compliance.consignments.addAnotherPackage}
      </button>
      {#if recipientWarning}
        <p class="caution" role="status">{recipientWarning}</p>
      {/if}
      <FormFooter
        primaryLabel={i18n.m.compliance.consignments.recordConsignment}
        primaryType="submit"
        saving={busy}
        primaryDisabled={!ready}
        cancelLabel={i18n.m.common.cancel}
        onCancel={closeToList}
        status={recordBlockedReason}
        {problem}
      />
    </form>
  </main>
{:else}
  <main class="page-wide">
    <PageHeader
      title={i18n.m.compliance.consignments.title}
      helpTopic="consignments"
      helpText={i18n.m.compliance.consignments.helpText}
      actionLabel={!loader.failed
        ? i18n.m.compliance.consignments.sendPlants
        : ""}
      actionDisabled={!loader.loaded}
      onAction={() => start()}
    />
    <HubNav page="consignments" />
    {#if loader.loading}
      <Loading text={i18n.m.compliance.consignments.loading} />
    {:else if loader.failed}
      <LoadError message={loader.problem} onRetry={() => void load(true)} />
    {:else}
      {#if loader.reloadFailed}
        <LoadError message={loader.problem} onRetry={() => void load()} />
      {/if}
      {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
      {#if list.length > 0}
        <ListToolbar
          bind:query={search}
          searchLabel={i18n.m.compliance.consignments.searchLabel}
          searchPlaceholder={i18n.m.compliance.consignments.searchPlaceholder}
        />
      {/if}
      {#if pagedActive.length > 0}
        <ul class="place-tree consignment-grid">
          {#each pagedActive as item (item.id)}
            {@const left = passportsLeft(item)}
            <li>
              <button class="place-row" onclick={() => open(item.id)}>
                {@render consignmentWords(item, packagesCount(item.packages))}
                {#if !item.passportNeeded}
                  <!-- Nothing to say: these plants could go without one. -->
                {:else if left === 0}
                  <span class="status-pill ok">
                    {i18n.m.compliance.consignments.passportsIssued}
                  </span>
                {:else if item.sentOn < todayIso()}
                  <span class="status-pill warning">
                    <TriangleAlert size={14} aria-hidden="true" />
                    {i18n.m.compliance.consignments.wentWithoutAPassport}
                  </span>
                {:else}
                  <span class="status-pill neutral">
                    {i18n.plural(
                      i18n.m.compliance.consignments.passportsToIssueCount,
                      left,
                    )}
                  </span>
                {/if}
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      <ShowMore
        total={filteredActive.length}
        shown={pagedActive.length}
        noun={i18n.m.compliance.consignments.helpTopic}
        onMore={() => (shownCount += 25)}
      />
      {#if filteredPastGaps.length > 0}
        <section class="stack" aria-labelledby="past-gaps-heading">
          <h2 id="past-gaps-heading">
            {i18n.m.compliance.consignments.pastGapsHeading}
          </h2>
          <p class="muted">
            {i18n.m.compliance.consignments.pastGapsIntro}
          </p>
          <ul class="place-tree consignment-grid">
            {#each filteredPastGaps as item (item.id)}
              <li>
                <button class="place-row" onclick={() => open(item.id)}>
                  {@render consignmentWords(
                    item,
                    i18n.t(i18n.m.compliance.consignments.actionRecordedOn, {
                      day: dayLabel(item.latePassportActionDate!, now),
                    }),
                  )}
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/if}
      {#if filteredNotSent.length > 0}
        <section class="stack" aria-labelledby="not-sent-heading">
          <h2 id="not-sent-heading">
            {i18n.m.compliance.consignments.notSentHeading}
          </h2>
          <p class="muted">
            {i18n.m.compliance.consignments.notSentIntro}
          </p>
          <ul class="place-tree consignment-grid">
            {#each filteredNotSent as item (item.id)}
              <li>
                <button class="place-row" onclick={() => open(item.id)}>
                  {@render consignmentWords(
                    item,
                    i18n.m.compliance.consignments.plantsNeverWentTag,
                  )}
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/if}
      {#if list.length === 0}
        <EmptyState
          icon={Package}
          title={i18n.m.compliance.consignments.emptyTitle}
          body={i18n.m.compliance.consignments.emptyBody}
          actionLabel={i18n.m.compliance.consignments.recordFirstConsignment}
          actionIcon={Plus}
          onAction={() => start()}
        />
      {:else if totalMatches === 0 && search.trim()}
        <p class="note-empty muted">
          {i18n.m.compliance.consignments.noSearchMatches}
        </p>
      {/if}
    {/if}
    <button class="back mobile-only" onclick={onBack}>
      {i18n.m.common.back}
    </button>
  </main>
{/if}

<style>
  .consignment-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
    gap: 0.7rem;
  }

  .consignment-grid li {
    margin: 0;
  }

  /* The pill goes under the words when it no longer fits beside them. */
  .consignment-grid .place-row {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.4rem 0.75rem;
    height: 100%;
    padding-block: 0.6rem;
  }

  .consignment-words {
    display: grid;
    flex: 1 1 13rem;
    gap: 0.1rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .consignment-words .muted {
    font-size: 0.9rem;
  }
</style>
