<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import PageHeader from "../PageHeader.svelte";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { isOn } from "../../lib/features.svelte";
  import ImageUp from "@lucide/svelte/icons/image-up";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { helpCopy } from "../../lib/helpCopy";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { focusGroup } from "../../lib/focusGroup";
  import { attempt, type Schemas } from "../../lib/types";
  import DayPicker from "../DayPicker.svelte";
  import FormFooter from "../FormFooter.svelte";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import SaveResult from "./SaveResult.svelte";
  import VatRatesCard from "./VatRatesCard.svelte";
  import { i18n } from "../../lib/i18n";

  // What invoices, labels and plant passports say about the nursery.
  let {
    onBack,
    returnToInvoice = false,
    onReturnToInvoice,
  }: {
    onBack: () => void;
    returnToInvoice?: boolean;
    onReturnToInvoice?: (savedDetails?: boolean) => void;
  } = $props();

  const loader = createLoader(
    i18n.m.settings.nurseryDetails.theNurserysDetailsCouldntBeLoaded,
  );

  let details = $state<Schemas["NurseryDetails"]>({
    name: null,
    address: null,
    phone: null,
    email: null,
    website: null,
    registrationNumber: null,
    vatNumber: null,
    hasLogo: false,
    vatRegistered: false,
    paymentTermsDays: 30,
    paymentDetails: null,
    authorisationRenewsOn: null,
    setsRenewal: true,
    passportAuthorisationStatus: null,
    setsAuthorisationStatus: true,
    sellsTradeOrDistance: null,
    setsTradeOrDistance: true,
    countNotForNurserySpending: false,
    clearRegistrationNumber: false,
    version: null,
  });
  let savedRegistrationNumber = $state<string | null>(null);
  let confirmingClearRegistration = $state(false);
  let staleConflict = $state(false);
  let confirmClearEl = $state<HTMLDivElement>();
  let logoVersion = $state(0);
  // When the plant health authorisation renews, or empty.
  let renewsOn = $state("");
  let problem = $state("");
  let saved = $state("");
  let saving = $state(false);
  let logoProblem = $state("");
  let logoSaved = $state("");

  const setProblem = (message: string) => (problem = message);
  const setLogoProblem = (message: string) => (logoProblem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/settings/nursery"),
          i18n.m.settings.nurseryDetails.theNurserysDetailsCouldntBeLoaded,
        );
        details = data;
        savedRegistrationNumber = data.registrationNumber?.trim() || null;
        renewsOn = data.authorisationRenewsOn ?? "";
        confirmingClearRegistration = false;
        staleConflict = false;
      },
      { reset },
    );
  }

  onMount(() => void load());

  const saveDetails = (event: SubmitEvent | null, allowClearReg = false) => {
    event?.preventDefault();
    if (!loader.loaded) {
      return;
    }

    const nextReg = details.registrationNumber?.trim() || null;
    if (savedRegistrationNumber && !nextReg && !allowClearReg) {
      problem = "";
      saved = "";
      confirmingClearRegistration = true;
      void tick().then(() => {
        confirmClearEl?.scrollIntoView({ behavior: "smooth", block: "center" });
        focusGroup(confirmClearEl, { preventScroll: true });
      });
      return;
    }

    confirmingClearRegistration = false;
    staleConflict = false;
    problem = "";
    saved = "";
    saving = true;

    return attempt(async () => {
      const { error, response } = await api.PUT("/api/settings/nursery", {
        body: {
          ...details,
          paymentDetails: details.paymentDetails ?? "",
          authorisationRenewsOn: renewsOn || null,
          setsRenewal: true,
          setsAuthorisationStatus: true,
          setsTradeOrDistance: true,
          clearRegistrationNumber: allowClearReg,
        },
      });
      if (response.ok) {
        const etag = response.headers?.get("etag");
        const nextVersion = etag
          ? Number(etag.replaceAll('"', ""))
          : Number.NaN;
        if (Number.isInteger(nextVersion)) {
          details = { ...details, version: nextVersion };
        } else if (
          details.version != null &&
          Number.isInteger(Number(details.version))
        ) {
          details = { ...details, version: Number(details.version) + 1 };
        }
        saved = i18n.m.settings.nurseryDetails.theNurserysDetailsHaveBeenSaved;
        problem = "";
        staleConflict = false;
        savedRegistrationNumber = nextReg;
        if (returnToInvoice && onReturnToInvoice) {
          onReturnToInvoice(true);
        }
      } else {
        saved = "";
        const reason = (error as { problem?: string } | undefined)?.problem;
        if (reason === "StaleDetails") {
          staleConflict = true;
          problem =
            i18n.m.settings.nurseryDetails.theNurserysDetailsWereChangedOn;
        } else if (reason === "RegistrationNumberProtected") {
          problem =
            i18n.m.settings.nurseryDetails.aPlantHealthRegistrationNumberIs;
        } else {
          problem = i18n.m.settings.nurseryDetails.thoseDetailsCouldntBeSaved;
        }
      }
    }, setProblem).finally(() => (saving = false));
  };

  /** After somebody else changed the details on another device: their version replaces what's typed here. */
  function reloadLatest() {
    problem = "";
    saved = "";
    staleConflict = false;
    void load();
  }

  const chooseLogo = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || !loader.loaded) {
      return;
    }

    logoProblem = "";
    logoSaved = "";

    return attempt(async () => {
      const response = await fetch("/api/settings/nursery/logo", {
        method: "PUT",
        body: file,
      });
      input.value = "";
      if (!response.ok) {
        logoProblem = i18n.m.settings.nurseryDetails.theLogoMustBeAPng;
        return;
      }
      details = { ...details, hasLogo: true };
      logoVersion += 1;
      logoSaved = i18n.m.settings.nurseryDetails.theNurserysLogoHasBeenUpdated;
    }, setLogoProblem);
  };

  const removeLogo = () => {
    if (!loader.loaded) {
      return;
    }
    logoProblem = "";
    logoSaved = "";
    return attempt(async () => {
      const { response } = await api.DELETE("/api/settings/nursery/logo");
      if (!response.ok) {
        logoProblem =
          i18n.m.settings.nurseryDetails.theLogoCouldntBeRemovedPlease;
        return;
      }
      details = { ...details, hasLogo: false };
      logoVersion += 1;
      logoSaved = i18n.m.settings.nurseryDetails.theNurserysLogoHasBeenRemoved;
    }, setLogoProblem);
  };
</script>

<main>
  <PageHeader
    title={i18n.m.settings.nurseryDetails.nurseryDetails}
    subtitle={isOn("Passports")
      ? i18n.m.settings.nurseryDetails.theseAreShownOnInvoicesLabels
      : i18n.m.settings.nurseryDetails.shownOnInvoicesAndLabels}
  />

  {#if returnToInvoice && onReturnToInvoice}
    <div class="card notice stack tight" role="status">
      <p>{i18n.m.settings.nurseryDetails.returnToInvoiceNotice}</p>
      <div>
        <button
          type="button"
          class="secondary"
          onclick={() => onReturnToInvoice(false)}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {i18n.m.settings.nurseryDetails.backToTradeInvoice}
        </button>
      </div>
    </div>
  {/if}

  {#if loader.loading}
    <Loading text={i18n.m.settings.nurseryDetails.loadingTheNurserysDetails} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div class="split even">
      <section>
        <form
          class="detail-cards"
          onsubmit={(event) => saveDetails(event)}
          oninput={() => (saved = "")}
        >
          <div class="form-card stack">
            <h2 class="form-heading">
              {i18n.m.settings.nurseryDetails.theNursery}
            </h2>
            <label>
              {i18n.m.settings.nurseryDetails.name}
              <input bind:value={details.name} />
            </label>
            <p class="muted setting-hint">
              {i18n.m.settings.nurseryDetails.soleTradersShouldIncludeTheirOwn}
            </p>
            <label>
              {i18n.m.settings.nurseryDetails.address}
              <textarea bind:value={details.address} rows="3"></textarea>
            </label>
            <div class="field-grid">
              <label>
                {i18n.m.settings.nurseryDetails.phone}
                <input bind:value={details.phone} inputmode="tel" />
              </label>
              <label>
                {i18n.m.settings.nurseryDetails.email}
                <input bind:value={details.email} type="email" />
              </label>
            </div>
            <label>
              {i18n.m.settings.nurseryDetails.website}
              <input bind:value={details.website} />
            </label>
          </div>

          <div class="form-card stack">
            <h2 class="form-heading">{i18n.m.nav.pages.money}</h2>
            <label>
              {i18n.m.settings.nurseryDetails.vatNumber}
              <input bind:value={details.vatNumber} />
            </label>
            <label class="tick">
              <input type="checkbox" bind:checked={details.vatRegistered} />
              {i18n.m.settings.nurseryDetails.registeredForVatSoInvoicesCharge}
            </label>
            <label>
              {i18n.m.settings.nurseryDetails.daysCustomersHaveToPay}
              <input
                type="number"
                min="0"
                max="365"
                bind:value={details.paymentTermsDays}
              />
            </label>
            <label>
              {i18n.m.settings.nurseryDetails.howCustomersShouldPayYouOptional}
              <textarea
                bind:value={details.paymentDetails}
                rows="3"
                maxlength="1000"
                placeholder={i18n.m.settings.nurseryDetails
                  .accountNameSortCodeAndAccount}></textarea>
            </label>
            <p class="muted setting-hint">
              {i18n.m.settings.nurseryDetails.printedOnEveryInvoiceYouIssue}
            </p>
            <label class="tick">
              <input
                type="checkbox"
                bind:checked={details.countNotForNurserySpending}
              />
              {i18n.m.settings.nurseryDetails.countSpendingOnItemsThatArent}
            </label>
            <p class="muted setting-hint">
              {helpCopy.terms.countNotForNurserySpending}
            </p>
          </div>

          {#if isOn("Passports")}
            <div class="form-card stack">
              <h2 class="form-heading">
                {i18n.m.settings.features.plantPassports}
              </h2>
              <label>
                {i18n.m.settings.nurseryDetails.plantHealthRegistrationNumber}
                <input
                  bind:value={details.registrationNumber}
                  oninput={() => (confirmingClearRegistration = false)}
                />
              </label>
              <fieldset class="stack tight">
                <legend class="field-label">
                  {i18n.m.settings.nurseryDetails.doYouSellPlantsToBusinesses}
                </legend>
                <p class="muted setting-hint">
                  {i18n.m.settings.nurseryDetails.anOrderTakenOnlineCounts}
                </p>
                <label class="tick">
                  <input
                    type="radio"
                    name="sells-trade"
                    checked={details.sellsTradeOrDistance === true}
                    onchange={() => (details.sellsTradeOrDistance = true)}
                  />
                  {i18n.m.settings.nurseryDetails.yesToBusinessesByPostCourier}
                </label>
                <label class="tick">
                  <input
                    type="radio"
                    name="sells-trade"
                    checked={details.sellsTradeOrDistance === false}
                    onchange={() => (details.sellsTradeOrDistance = false)}
                  />
                  {i18n.m.settings.nurseryDetails.noOnlyInPersonToHome}
                </label>
              </fieldset>

              <fieldset class="stack tight">
                <legend class="field-label">
                  {i18n.m.settings.nurseryDetails.areYouAuthorisedByAphaTo}
                </legend>
                <p class="muted setting-hint">
                  {i18n.m.settings.nurseryDetails.inEnglandAndWalesThisIs}
                </p>
                <label class="tick">
                  <input
                    type="radio"
                    name="passport-auth-status"
                    value="Yes"
                    bind:group={details.passportAuthorisationStatus}
                  />
                  {i18n.m.settings.nurseryDetails.yesAphaHasAuthorisedUsTo}
                </label>
                <label class="tick">
                  <input
                    type="radio"
                    name="passport-auth-status"
                    value="NotYet"
                    bind:group={details.passportAuthorisationStatus}
                  />
                  {i18n.m.settings.nurseryDetails.notYet}
                </label>
                <label class="tick">
                  <input
                    type="radio"
                    name="passport-auth-status"
                    value="NotSure"
                    bind:group={details.passportAuthorisationStatus}
                  />
                  {i18n.m.settings.nurseryDetails.imNotSure}
                </label>
                {#if details.passportAuthorisationStatus !== "Yes"}
                  <p class="card caution">
                    {i18n.m.settings.nurseryDetails
                      .hortiplannerWontIssueUkPlantPassports}
                  </p>
                {/if}
                <div class="row">
                  <a
                    class="small-button"
                    href="https://www.gov.uk/guidance/register-as-a-professional-operator-to-issue-plant-passports"
                    target="_blank"
                    rel="noopener"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    {i18n.m.settings.nurseryDetails.registerAsAnOperatorGovUk}
                  </a>
                  <a
                    class="small-button"
                    href="https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain"
                    target="_blank"
                    rel="noopener"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    {i18n.m.settings.nurseryDetails.issuingPassportsGuideGovUk}
                  </a>
                </div>
              </fieldset>

              <DayPicker
                bind:value={renewsOn}
                label={i18n.m.settings.nurseryDetails
                  .plantHealthAuthorisationRenewsOn}
                max={null}
                quickChoices="none"
              />
              {#if renewsOn}
                <button
                  type="button"
                  class="link-button"
                  onclick={() => (renewsOn = "")}
                >
                  {i18n.m.settings.nurseryDetails.noRenewalDate}
                </button>
              {/if}
              <p class="muted">
                {i18n.m.settings.nurseryDetails
                  .hortiplannerRemindsYouSixWeeksBefore}
              </p>
            </div>
          {/if}

          {#if confirmingClearRegistration}
            <div
              bind:this={confirmClearEl}
              class="card caution stack tight"
              role="alert"
            >
              <p>
                {i18n.t(
                  i18n.m.settings.nurseryDetails
                    .removeThePlantHealthRegistrationNumber,
                  { savedRegistrationNumber },
                )}
              </p>
              <div class="row">
                <button type="button" onclick={() => saveDetails(null, true)}>
                  {i18n.m.settings.nurseryDetails.removeItAndSave}
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => {
                    details.registrationNumber = savedRegistrationNumber;
                    confirmingClearRegistration = false;
                  }}
                >
                  {i18n.t(i18n.m.settings.nurseryDetails.keep, {
                    savedRegistrationNumber,
                  })}
                </button>
              </div>
            </div>
          {:else}
            <FormFooter
              primaryLabel={staleConflict
                ? i18n.m.settings.nurseryDetails.reloadTheLatestDetails
                : i18n.m.settings.nurseryDetails.saveDetails}
              primaryType={staleConflict ? "button" : "submit"}
              onPrimary={reloadLatest}
              {saving}
              {problem}
              {saved}
            />
          {/if}
        </form>
      </section>

      <section>
        <div class="form-card stack">
          <h2 class="form-heading">{i18n.m.settings.nurseryDetails.logo}</h2>
          {#if details.hasLogo}
            {#key logoVersion}
              <img
                class="logo-preview"
                src="/api/settings/nursery/logo?v={logoVersion}"
                alt={i18n.m.settings.nurseryDetails.theNurserysLogo}
              />
            {/key}
          {/if}
          <p class="muted">
            {i18n.m.settings.nurseryDetails.aOneColourLogoPrintsBest}
          </p>
          <label class="file-link">
            <ImageUp size={16} aria-hidden="true" />
            <span>
              {details.hasLogo
                ? i18n.m.settings.nurseryDetails.changeTheLogo
                : i18n.m.settings.nurseryDetails.addALogo}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              onchange={chooseLogo}
            />
          </label>
          {#if details.hasLogo}
            <button class="link-button" onclick={removeLogo}>
              <Trash2 size={16} aria-hidden="true" />{i18n.m.settings
                .nurseryDetails.removeTheLogo}
            </button>
          {/if}
          <SaveResult problem={logoProblem} saved={logoSaved} />
        </div>

        <VatRatesCard vatRegistered={details.vatRegistered} />
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .detail-cards {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
</style>
