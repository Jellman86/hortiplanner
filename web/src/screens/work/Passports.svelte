<script lang="ts">
  import { isoDay } from "../../lib/days";
  import { onMount } from "svelte";
  import DayPicker from "../DayPicker.svelte";
  import FormFooter from "../FormFooter.svelte";
  import { dayLabel } from "../../lib/dates";
  import { api } from "../../api/client";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import { plantName } from "../../lib/work";
  import ActionFrame from "./ActionFrame.svelte";
  import BatchChoice from "./BatchChoice.svelte";
  import IssuePassport from "./IssuePassport.svelte";
  import PassportCard from "./PassportCard.svelte";
  import { i18n } from "../../lib/i18n";
  import { certificateProblem } from "../../lib/passports";

  let {
    container,
    isOwner = false,
    pendingPassportSale = null,
    when,
    workDay,
    onSaleDone,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    isOwner?: boolean;
    pendingPassportSale?: {
      batchId: string;
      quantity: number;
      priceEach: number | null;
    } | null;
    when?: string;
    workDay?: string;
    onSaleDone?: (message: string, eventId: string) => void;
    onCancel: () => void;
  } = $props();

  type Status = Schemas["ReceivedPassportStatus"];

  const statusLabels = $derived(i18n.m.compliance.register.receivedStatus);
  const statuses: Status[] = ["Held", "UsedUp", "NoLongerValid"];

  const today = () => isoDay(new Date());

  let chosen = $state<string | null>(null);
  $effect(() => {
    if (pendingPassportSale?.batchId) {
      chosen = pendingPassportSale.batchId;
    }
  });
  let passports = $state<Schemas["PassportResponse"][]>([]);
  let suppliers = $state<Schemas["SupplierResponse"][]>([]);
  let adding = $state(false);
  let addMode = $state<"yes" | "asked" | "phyto">("yes");
  let problem = $state("");
  let savedNote = $state("");
  let draftHint = $state<{ partB: string; partD: string }>({
    partB: "",
    partD: "",
  });
  let copiedFromLabelConfirmed = $state(false);
  let askedOn = $state(today());
  let askedNote = $state("");
  let certNumber = $state("");
  let certDate = $state(today());
  let form = $state({
    supplierId: "",
    receivedOn: today(),
    partA: "",
    partB: "",
    partC: "",
    partD: "",
    partE: "",
  });

  const setProblem = (message: string) => (problem = message);

  const line = $derived(
    container.contents.find((item) => item.batchId === chosen) ??
      container.contents[0],
  );

  let loading = 0;
  let drafting = 0;
  let suppliersFailed = $state(false);
  async function load(batchId: string) {
    const token = ++loading;
    const { data, response } = await api.GET("/api/received-passports", {
      params: { query: { batchId } },
    });
    if (token !== loading || batchId !== line.batchId) return;
    if (!response.ok) {
      problem = i18n.m.compliance.passports.receivedLoadError;
      return;
    }
    passports = data ?? [];
  }

  $effect(() => {
    const batchId = line.batchId;
    adding = false;
    passports = [];
    drafting++;
    void attempt(() => load(batchId), setProblem);
  });

  onMount(() =>
    attempt(
      async () => {
        const { data, response } = await api.GET("/api/suppliers");
        if (response.ok && data) {
          suppliers = data;
          suppliersFailed = false;
        } else {
          suppliersFailed = true;
        }
      },
      (message) => {
        if (message) suppliersFailed = true;
      },
    ),
  );

  // Filled in from what's already known, for checking against the label.
  const startAdding = () =>
    attempt(async () => {
      problem = "";
      const token = ++drafting;
      const batchId = line.batchId;
      const { data, response } = await api.GET(
        "/api/batches/{id}/received-passport-draft",
        { params: { path: { id: batchId } } },
      );

      if (token !== drafting || batchId !== line.batchId) return;
      if (!response.ok) {
        problem = i18n.m.compliance.passports.prefillError;
      }
      addMode = "yes";
      savedNote = "";
      copiedFromLabelConfirmed = false;
      askedOn = today();
      askedNote = "";
      certNumber = "";
      certDate = today();
      draftHint = {
        partB: response.ok ? (data?.partB ?? "") : "",
        partD: response.ok ? (data?.partD ?? "") : "",
      };
      form = {
        supplierId: response.ok ? (data?.supplierId ?? "") : "",
        receivedOn: today(),
        partA: response.ok ? (data?.partA ?? "") : "",
        partB: "",
        partC: "",
        partD: "",
        partE: "",
      };
      adding = true;
    }, setProblem);

  const save = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      if (addMode === "asked" || addMode === "phyto") {
        const body =
          addMode === "asked"
            ? {
                action: "AskedSupplier",
                askedOn,
                note: optional(askedNote),
              }
            : {
                action: "PhytosanitaryCertificate",
                certificateNumber: certNumber.trim(),
                certificateDate: certDate,
              };
        const { error, response } = await api.POST(
          "/api/batches/{id}/missing-passport",
          {
            params: { path: { id: line.batchId } },
            body,
          },
        );
        if (response.ok) {
          adding = false;
          problem = "";
          savedNote =
            addMode === "asked"
              ? i18n.m.compliance.passports.savedAskedNote
              : i18n.t(i18n.m.compliance.passports.savedPhytoNote, {
                  number: certNumber.trim(),
                });
        } else {
          problem =
            addMode === "asked"
              ? i18n.m.compliance.passports.askedValidationError
              : certificateProblem(
                  response.status,
                  (error as { problem?: string } | undefined)?.problem,
                );
        }
        return;
      }

      if (!copiedFromLabelConfirmed) {
        problem = i18n.m.compliance.passports.copiedConfirmError;
        return;
      }

      const { response, error } = await api.POST("/api/received-passports", {
        body: {
          batchId: line.batchId,
          supplierId: form.supplierId,
          receivedOn: form.receivedOn,
          partA: form.partA,
          partB: form.partB,
          partC: optional(form.partC),
          partD: form.partD,
          partE: optional(form.partE),
          copiedFromLabelConfirmed,
        },
      });

      if (response.ok) {
        adding = false;
        problem = "";
        await load(line.batchId);
      } else {
        problem =
          (error as { message?: string } | undefined)?.message ??
          i18n.m.compliance.passports.receivedSaveError;
      }
    }, setProblem);
  };

  const setStatus = (id: string, status: Status) =>
    attempt(async () => {
      problem = "";
      const { response } = await api.POST(
        "/api/received-passports/{id}/status",
        {
          params: { path: { id } },
          body: { status },
        },
      );
      if (!response.ok) {
        problem = i18n.m.compliance.passports.statusUpdateError;
        return;
      }
      await load(line.batchId);
    }, setProblem);
</script>

<ActionFrame
  title={i18n.m.compliance.passports.screenTitle}
  {problem}
  {onCancel}
  {container}
>
  <BatchChoice lines={container.contents} bind:selected={chosen} />
  <p class="muted">{plantName(line.commonName, line.variety)}</p>

  {#key line.batchId}
    <IssuePassport
      containerId={container.id}
      batchId={line.batchId}
      {isOwner}
      labelCode={container.labelCode}
      plantLabel={plantName(line.commonName, line.variety)}
      pendingSale={pendingPassportSale?.batchId === line.batchId
        ? pendingPassportSale
        : null}
      {when}
      {workDay}
      {onSaleDone}
    />
  {/key}

  <h2>{i18n.m.compliance.passports.receivedHeading}</h2>
  {#if savedNote}<p class="card done" role="status">{savedNote}</p>{/if}

  {#if adding}
    <form class="stack" onsubmit={save}>
      {#if isOwner}
        <fieldset class="stack tight">
          <legend class="field-label">
            {i18n.m.compliance.passports.receivedQuestion}
          </legend>
          <label class="tick">
            <input
              type="radio"
              name="received-mode"
              value="yes"
              bind:group={addMode}
            />
            {i18n.m.compliance.passports.modeYes}
          </label>
          <label class="tick">
            <input
              type="radio"
              name="received-mode"
              value="asked"
              bind:group={addMode}
            />
            {i18n.m.compliance.passports.modeAsked}
          </label>
          <label class="tick">
            <input
              type="radio"
              name="received-mode"
              value="phyto"
              bind:group={addMode}
            />
            {i18n.m.compliance.passports.modePhyto}
          </label>
        </fieldset>
      {/if}

      {#if addMode === "asked"}
        <DayPicker
          bind:value={askedOn}
          label={i18n.m.compliance.passports.dateAsked}
        />
        <label>
          {i18n.m.compliance.passports.noteOptional}
          <input
            bind:value={askedNote}
            maxlength="500"
            placeholder={i18n.m.compliance.passports.askedPlaceholder}
          />
        </label>
      {:else if addMode === "phyto"}
        <label>
          {i18n.m.compliance.passports.phytoNumberLabel}
          <input bind:value={certNumber} maxlength="100" required />
        </label>
        <DayPicker
          bind:value={certDate}
          label={i18n.m.compliance.passports.phytoDateLabel}
        />
      {:else}
        <p>
          {i18n.m.compliance.passports.copyDirectlyNote}
        </p>
        {#if suppliersFailed}
          <p class="problem" role="alert">
            {i18n.m.compliance.passports.suppliersLoadError}
          </p>
        {/if}
        <label>
          {i18n.m.compliance.passports.supplierLabel}
          <select bind:value={form.supplierId} required>
            <option value="">
              {i18n.m.compliance.passports.chooseSupplier}
            </option>
            {#each suppliers as supplier (supplier.id)}
              <option value={supplier.id}>{supplier.name}</option>
            {/each}
          </select>
        </label>
        <DayPicker
          bind:value={form.receivedOn}
          label={i18n.m.compliance.passports.dateReceived}
        />
        <label>
          {i18n.m.compliance.passports.partALabel}
          <input bind:value={form.partA} required />
        </label>
        <label>
          {i18n.m.compliance.passports.partBLabel}
          <input bind:value={form.partB} required />
          {#if draftHint.partB}
            <span class="muted">
              {i18n.t(i18n.m.compliance.passports.supplierHint, {
                partB: draftHint.partB,
              })}
            </span>
          {/if}
        </label>
        <label>
          {i18n.m.compliance.passports.partCLabel}
          <input bind:value={form.partC} />
        </label>
        <label>
          {i18n.m.compliance.passports.partDLabel}
          <input
            bind:value={form.partD}
            required
            maxlength="2"
            autocapitalize="characters"
          />
          {#if draftHint.partD}
            <span class="muted">
              {i18n.t(i18n.m.compliance.passports.batchHint, {
                partD: draftHint.partD,
              })}
            </span>
          {/if}
        </label>
        <label>
          {i18n.m.compliance.passports.partELabel}
          <input bind:value={form.partE} />
        </label>
        <label class="tick">
          <input type="checkbox" bind:checked={copiedFromLabelConfirmed} />
          {i18n.m.compliance.passports.copiedConfirmTick}
        </label>
      {/if}
      <FormFooter
        primaryType="submit"
        primaryLabel={addMode === "asked"
          ? i18n.m.compliance.passports.saveDateAsked
          : addMode === "phyto"
            ? i18n.m.compliance.passports.saveCertificate
            : i18n.m.compliance.passports.savePassport}
        primaryDisabled={addMode === "yes" && !copiedFromLabelConfirmed}
        cancelLabel={i18n.m.common.cancel}
        onCancel={() => (adding = false)}
        status={addMode === "yes" && !copiedFromLabelConfirmed
          ? i18n.m.compliance.passports.copiedBlockedStatus
          : ""}
      />
    </form>
  {:else}
    <button class="secondary" onclick={startAdding}>
      {i18n.m.compliance.passports.addReceivedButton}
    </button>

    <div class="passport-list">
      {#each passports as passport (passport.id)}
        <div class="stack tight">
          <PassportCard
            caption={i18n.t(i18n.m.compliance.passports.receivedCaption, {
              supplier: passport.supplierName,
            })}
            partA={passport.partA}
            partB={passport.partB}
            partC={passport.partC}
            partD={passport.partD}
            partE={passport.partE}
          >
            <span>
              <strong>{statusLabels[passport.status]}</strong> · {i18n.t(
                i18n.m.compliance.passports.receivedSummaryTail,
                {
                  supplier: passport.supplierName,
                  day: dayLabel(passport.receivedOn),
                },
              )}
            </span>
          </PassportCard>
          {#if passport.plantsChangedSince}
            <p class="caution">
              {i18n.m.compliance.passports.plantsChangedCaution}
            </p>
          {/if}
          <div class="row">
            {#each statuses.filter((status) => status !== passport.status) as status (status)}
              <button
                class="secondary"
                onclick={() => setStatus(passport.id, status)}
              >
                {statusLabels[status]}
              </button>
            {/each}
          </div>
        </div>
      {:else}
        <p class="muted">
          {i18n.m.compliance.passports.noneReceivedYet}
        </p>
      {/each}
    </div>
  {/if}
</ActionFrame>
