<script lang="ts">
  import { api } from "../../api/client";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
  import type { Schemas } from "../../lib/types";

  // A supplier's registration numbers, shown beside the supplier and changeable by anyone recording work.
  let {
    supplier,
    onSaved,
  }: {
    supplier: Schemas["SupplierResponse"];
    onSaved: () => Promise<void> | void;
  } = $props();

  let editing = $state(false);
  let passport = $state("");
  let other = $state("");
  let problem = $state("");
  let busy = $state(false);

  function start() {
    passport = supplier.passportRegistrationNumber ?? "";
    other = supplier.otherRegistrations ?? "";
    problem = "";
    editing = true;
  }

  async function save() {
    busy = true;

    try {
      const { response } = await api.PUT("/api/suppliers/{id}/registrations", {
        params: { path: { id: supplier.id } },
        body: {
          passportRegistrationNumber: passport.trim() || null,
          otherRegistrations: other.trim() || null,
        },
      });

      if (response.ok) {
        editing = false;
        await onSaved();
      } else {
        problem = i18n.m.work.supplierRegistrations.saveFailed;
      }
    } catch {
      problem = i18n.m.work.supplierRegistrations.saveOffline;
    } finally {
      busy = false;
    }
  }
</script>

<div class="supplier-registrations stack tight">
  {#if editing}
    <label>
      {i18n.t(i18n.m.work.supplierRegistrations.passportLabel, {
        supplier: supplier.name,
      })}
      <input
        bind:value={passport}
        autocapitalize="characters"
        placeholder={i18n.m.work.supplierRegistrations.passportPlaceholder}
      />
    </label>
    <label>
      {i18n.m.work.supplierRegistrations.otherLabel}
      <textarea
        bind:value={other}
        rows="2"
        placeholder={i18n.m.work.supplierRegistrations.otherPlaceholder}
        aria-describedby="supplier-other-reg-note"></textarea>
    </label>
    <p class="muted" id="supplier-other-reg-note">
      {helpCopy.terms.otherRegistrations}
    </p>
    <p class="muted">
      {i18n.t(i18n.m.work.supplierRegistrations.savedStraightAway, {
        supplier: supplier.name,
      })}
    </p>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <div class="row">
      <button type="button" disabled={busy} onclick={save}>
        {i18n.m.work.supplierRegistrations.saveNumbers}
      </button>
      <button type="button" class="secondary" onclick={() => (editing = false)}>
        {i18n.m.common.cancel}
      </button>
    </div>
  {:else}
    <p class="muted">
      {#if supplier.passportRegistrationNumber || supplier.otherRegistrations}
        {#if supplier.passportRegistrationNumber}
          {i18n.t(i18n.m.work.supplierRegistrations.passportSummary, {
            number: supplier.passportRegistrationNumber,
          })}
        {/if}
        {#if supplier.otherRegistrations}{supplier.otherRegistrations}{/if}
      {:else}
        {i18n.t(i18n.m.work.supplierRegistrations.noneYet, {
          supplier: supplier.name,
        })}
      {/if}
    </p>
    <button type="button" class="link-button" onclick={start}>
      {supplier.passportRegistrationNumber || supplier.otherRegistrations
        ? i18n.m.work.supplierRegistrations.changeNumbers
        : i18n.m.work.supplierRegistrations.addNumbers}
    </button>
  {/if}
</div>
