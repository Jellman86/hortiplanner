<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { helpCopy } from "../../lib/helpCopy";
  import type { Schemas } from "../../lib/types";
  import DayPicker from "../DayPicker.svelte";
  import { i18n } from "../../lib/i18n";

  let {
    passport = $bindable(null),
    botanicalName,
    registration,
    receivedOn,
    sownOn,
    hasSupplier,
    disabled,
    kind = "SeedLot",
    originCountry = "",
  }: {
    passport: Schemas["SeedPassportDetails"] | null;
    botanicalName: string;
    registration: string;
    receivedOn: string;
    sownOn: string;
    hasSupplier: boolean;
    disabled: boolean;
    kind?: "SeedLot" | "BoughtIn";
    originCountry?: string;
  } = $props();

  const boughtIn = $derived(kind === "BoughtIn");

  function add() {
    passport = {
      receivedOn,
      partA: botanicalName,
      partB: registration,
      partC: "",
      partD: originCountry.trim().toUpperCase().slice(0, 2),
      partE: null,
    };
  }
</script>

<section
  class="card notice stack"
  aria-label={boughtIn
    ? i18n.m.compliance.passports.seedFields.boughtInAria
    : i18n.m.compliance.passports.seedFields.seedAria}
>
  {#if boughtIn}
    <p>
      {i18n.m.compliance.passports.seedFields.boughtInIntro}
    </p>
  {:else}
    <p>
      {i18n.m.compliance.passports.seedFields.seedIntro}
    </p>
  {/if}
  {#if !hasSupplier}
    <p>
      {boughtIn
        ? i18n.m.compliance.passports.seedFields.boughtInNeedSupplier
        : i18n.m.compliance.passports.seedFields.seedNeedSupplier}
    </p>
  {:else if !passport}
    <button type="button" class="secondary" {disabled} onclick={add}>
      {boughtIn
        ? i18n.m.compliance.passports.seedFields.addPlantsPassport
        : i18n.m.compliance.passports.seedFields.addSeedPassport}
    </button>
    <p>
      {i18n.m.compliance.passports.seedFields.addLaterHint}
    </p>
  {:else}
    <fieldset class="stack" {disabled}>
      <legend>
        {i18n.m.compliance.passports.seedFields.legend}
      </legend>
      <DayPicker
        bind:value={passport.receivedOn}
        label={boughtIn
          ? i18n.m.compliance.passports.seedFields.plantsArrivedLabel
          : i18n.m.compliance.passports.seedFields.seedArrivedLabel}
        max={sownOn}
      />
      <label>
        {i18n.m.compliance.passports.seedFields.partA}
        <input bind:value={passport.partA} maxlength="200" required />
      </label>
      <label>
        {i18n.m.compliance.passports.seedFields.partB}
        <input
          bind:value={passport.partB}
          maxlength="200"
          required
          aria-describedby="seed-passport-fields-part-b-note"
        />
      </label>
      <p class="muted part-b-note" id="seed-passport-fields-part-b-note">
        {helpCopy.terms.receivedPartB}
      </p>
      <label>
        {boughtIn
          ? i18n.m.compliance.passports.seedFields.partCBoughtIn
          : i18n.m.compliance.passports.seedFields.partCSeed}
        <input
          value={passport.partC ?? ""}
          oninput={(event) => {
            if (passport) passport.partC = event.currentTarget.value;
          }}
          maxlength="200"
          required={!boughtIn}
        />
      </label>
      <label>
        {i18n.m.compliance.passports.seedFields.partD}
        <input bind:value={passport.partD} maxlength="2" required />
      </label>
      <label>
        {i18n.m.compliance.passports.seedFields.partE}
        <input
          value={passport.partE ?? ""}
          oninput={(event) => {
            if (passport) passport.partE = event.currentTarget.value;
          }}
          maxlength="200"
        />
      </label>
    </fieldset>
    <button
      type="button"
      class="secondary"
      {disabled}
      onclick={() => (passport = null)}
    >
      {i18n.m.compliance.passports.seedFields.addLaterButton}
    </button>
  {/if}
  <a
    class="small-button"
    href="https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain"
    target="_blank"
    rel="noopener"
  >
    <ExternalLink size={16} aria-hidden="true" />{boughtIn
      ? i18n.m.compliance.passports.seedFields.checkPlantsLink
      : i18n.m.compliance.passports.seedFields.checkSeedsLink}
  </a>
</section>

<style>
  .part-b-note {
    margin: 0;
  }
</style>
