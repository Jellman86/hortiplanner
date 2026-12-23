<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { helpCopy } from "../../lib/helpCopy";
  import type { Schemas } from "../../lib/types";
  import DayPicker from "../DayPicker.svelte";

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
  aria-label={boughtIn ? "Received plant passport" : "Seed plant passport"}
>
  {#if boughtIn}
    <p>
      Check the plants’ label or delivery note for their UK Plant Passport.
      Bought-in plants for planting need a supplier passport when moved in Great
      Britain.
    </p>
  {:else}
    <p>
      Check the seed packet or supplier's paperwork for its UK Plant Passport.
      Regulated seeds (such as tomato, pepper, chilli, annual sunflower, onion,
      leek, pea and bean seed) need a supplier passport when moved for planting
      in Great Britain.
    </p>
  {/if}
  {#if !hasSupplier}
    <p>
      {boughtIn
        ? "Choose the supplier under “Where from?” so the passport can be linked to them."
        : "If you bought this seed, choose its supplier under “Where from?” so the passport can be linked to them."}
    </p>
  {:else if !passport}
    <button type="button" class="secondary" {disabled} onclick={add}>
      {boughtIn ? "Add the plants’ passport" : "Add the seed’s passport"}
    </button>
    <p>
      If you don’t have the supplier’s passport to hand, you can add it later
      from the tray’s plant passports or Missing details.
    </p>
  {:else}
    <fieldset class="stack" {disabled}>
      <legend>What does the passport say?</legend>
      <DayPicker
        bind:value={passport.receivedOn}
        label={boughtIn
          ? "When did the plants arrive?"
          : "When did the seed arrive?"}
        max={sownOn}
      />
      <label>
        Part A, botanical name <input
          bind:value={passport.partA}
          maxlength="200"
          required
        />
      </label>
      <label>
        Part B, registration number <input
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
          ? "Part C, traceability code (if shown)"
          : "Part C, traceability code"}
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
        Part D, two-letter origin code <input
          bind:value={passport.partD}
          maxlength="2"
          required
        />
      </label>
      <label>
        Part E, if the passport shows one <input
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
      Add the passport later
    </button>
  {/if}
  <a
    class="small-button"
    href="https://www.gov.uk/government/publications/list-of-plants-plant-products-and-objects-which-need-a-plant-passport-for-movement-within-gb/plants-plant-products-and-other-objects-which-need-a-plant-passport-for-movement-within-great-britain"
    target="_blank"
    rel="noopener"
  >
    <ExternalLink size={16} aria-hidden="true" />{boughtIn
      ? "Check which plants need a passport"
      : "Check which seeds need a passport"}
  </a>
</section>

<style>
  .part-b-note {
    margin: 0;
  }
</style>
