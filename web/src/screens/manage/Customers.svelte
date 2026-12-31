<script lang="ts">
  import Contact from "@lucide/svelte/icons/contact";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { untrack, onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { reveal } from "../../lib/reveal";
  import { showForm } from "../../lib/showForm";
  import type { Column } from "../../lib/table";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import DataTable from "../DataTable.svelte";
  import ContactLink from "./ContactLink.svelte";
  import EmptyState from "../EmptyState.svelte";
  import FormFooter from "../FormFooter.svelte";
  import FormPanel from "../FormPanel.svelte";
  import HubNav from "../HubNav.svelte";
  import ListToolbar from "../ListToolbar.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import ShowMore from "../ShowMore.svelte";
  import Loading from "../work/Loading.svelte";
  import { i18n } from "../../lib/i18n";

  let { onBack, startNew = false }: { onBack: () => void; startNew?: boolean } =
    $props();

  type Customer = Schemas["CustomerResponse"];

  const blank = { name: "", address: "", email: "", phone: "", vatNumber: "" };
  const pageSize = 25;

  const loader = createLoader(
    i18n.m.buying.customers.theCustomerListCouldntBeLoaded,
  );
  let customers = $state<Customer[]>([]);
  let query = $state("");
  let shownLimit = $state(pageSize);
  let form = $state({ ...blank });
  let formOpen = $state(untrack(() => startNew));
  let addButton = $state<HTMLButtonElement | null>(null);
  let editing = $state<string | null>(null);
  let problem = $state("");
  let saved = $state("");

  const setProblem = (message: string) => (problem = message);
  const editingCustomer = $derived(
    editing ? (customers.find((c) => c.id === editing) ?? null) : null,
  );

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.name, c.address, c.email, c.phone, c.vatNumber]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  });

  const visibleCustomers = $derived(filtered.slice(0, shownLimit));

  $effect(() => {
    void query;
    shownLimit = pageSize;
  });

  async function load(reset = false) {
    await loader.run(
      async () => {
        customers = expectLoaded(
          await api.GET("/api/customers"),
          i18n.m.buying.customers.theCustomerListCouldntBeLoaded,
        );
      },
      { reset },
    );
  }

  onMount(() => void load());

  const body = () => ({
    name: form.name,
    address: optional(form.address),
    email: optional(form.email),
    phone: optional(form.phone),
    vatNumber: optional(form.vatNumber),
  });

  const save = (event: SubmitEvent) => {
    event.preventDefault();
    saved = "";

    return attempt(async () => {
      const customerName = form.name.trim();
      const wasEditing = editing !== null;
      const { response } = editing
        ? await api.PUT("/api/customers/{id}", {
            params: { path: { id: editing } },
            body: body(),
          })
        : await api.POST("/api/customers", { body: body() });

      if (response.ok) {
        form = { ...blank };
        editing = null;
        formOpen = false;
        problem = "";
        saved = wasEditing
          ? i18n.t(i18n.m.buying.customers.savedChangesTo, { customerName })
          : i18n.t(i18n.m.buying.customers.added, { customerName });
        // Until the new list is in, an empty one would say there are no customers yet, beneath "Added".
        await load(customers.length === 0);
      } else {
        problem =
          response.status === 409
            ? i18n.m.buying.customers.theresAlreadyACustomerWithThat
            : i18n.m.buying.customers.pleaseGiveTheCustomerAName;
      }
    }, setProblem);
  };

  function openAdd() {
    if (formOpen) return;
    editing = null;
    form = { ...blank };
    problem = "";
    formOpen = true;
    void showForm();
  }

  function edit(customer: Customer) {
    formOpen = true;
    void showForm();
    editing = customer.id;
    problem = "";
    form = {
      name: customer.name,
      address: customer.address ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      vatNumber: customer.vatNumber ?? "",
    };
  }

  function cancelForm() {
    editing = null;
    form = { ...blank };
    formOpen = false;
    problem = "";
  }

  const forget = (customer: Customer) => {
    if (
      !confirm(
        i18n.t(i18n.m.buying.customers.forgetSAddressEmailAndPhone, {
          name: customer.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      saved = "";
      const { response } = await api.POST("/api/customers/{id}/forget", {
        params: { path: { id: customer.id } },
      });
      if (!response.ok) {
        problem = i18n.m.buying.customers.thoseContactDetailsCouldntBeForgotten;
        return;
      }
      if (editing === customer.id) {
        form = { ...form, address: "", email: "", phone: "" };
      }
      saved = i18n.t(i18n.m.buying.customers.forgotSContactDetails, {
        name: customer.name,
      });
      await load();
    }, setProblem);
  };

  const remove = (customer: Customer) => {
    if (
      !confirm(
        i18n.t(i18n.m.buying.customers.deletePermanentlyTheyHaveNoInvoices, {
          name: customer.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      saved = "";
      const { response } = await api.DELETE("/api/customers/{id}", {
        params: { path: { id: customer.id } },
      });
      if (response.status === 409) {
        problem = i18n.m.buying.customers.thisCustomerHasInvoicesConsignmentsOr;
        await load();
        return;
      }
      if (!response.ok) {
        problem = i18n.m.buying.customers.thatCustomerCouldntBeDeletedJust;
        return;
      }
      if (editing === customer.id) {
        editing = null;
        form = { ...blank };
        formOpen = false;
      }
      saved = i18n.t(i18n.m.buying.customers.deleted, { name: customer.name });
      await load();
    }, setProblem);
  };

  const columns: Column<Customer>[] = [
    {
      get label() {
        return i18n.m.buying.customers.customer;
      },
      value: (c) => c.name,
      strong: true,
    },
    {
      get label() {
        return i18n.m.buying.customers.address;
      },
      value: (c) => c.address ?? "",
      text: (c) => c.address?.replace(/\s*\n\s*/g, ", ") ?? "",
    },
    {
      get label() {
        return i18n.m.buying.customers.email;
      },
      value: (c) => c.email ?? "",
    },
    {
      get label() {
        return i18n.m.buying.customers.phone;
      },
      value: (c) => c.phone ?? "",
      nowrap: true,
    },
    {
      get label() {
        return i18n.m.buying.customers.vatNumber;
      },
      value: (c) => c.vatNumber ?? "",
      nowrap: true,
    },
  ];
</script>

{#snippet rowActions(customer: Customer)}
  <button
    type="button"
    class="link-button"
    aria-label={i18n.t(i18n.m.buying.customers.change, { name: customer.name })}
    onclick={() => edit(customer)}
  >
    <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
  </button>
{/snippet}

<main class="page-wide">
  <PageHeader
    title={i18n.m.buying.customers.customers}
    actionLabel={!loader.failed ? i18n.m.buying.customers.addACustomer : ""}
    actionDisabled={!loader.loaded}
    actionHidden={formOpen}
    actionExpanded={formOpen && !editing}
    bind:actionEl={addButton}
    onAction={openAdd}
  />
  <HubNav page="customers" />

  {#if loader.loading}
    <Loading text={i18n.m.buying.customers.loadingCustomers} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}

    {#if saved}<p class="card done" role="status" use:reveal={saved}>
        {saved}
      </p>{/if}
    {#if problem}<p class="problem" role="alert" use:reveal={problem}>
        {problem}
      </p>{/if}

    <FormPanel
      bind:open={formOpen}
      hideTrigger
      returnFocusTo={addButton}
      label={editing
        ? i18n.m.buying.customers.changeTheCustomer
        : i18n.m.buying.customers.addACustomer}
    >
      <form
        class="form-card stack customer-form"
        onsubmit={save}
        data-edit-form
      >
        <h2 class="form-heading">
          {editing
            ? i18n.m.buying.customers.changeTheCustomer
            : i18n.m.buying.customers.addACustomer}
        </h2>
        <label>
          {i18n.m.buying.customers.name}
          <input bind:value={form.name} required />
        </label>
        <label>
          {i18n.m.buying.customers.address}
          <textarea bind:value={form.address} rows="3"></textarea>
        </label>
        <div class="field-grid">
          <label>
            {i18n.m.buying.customers.email}
            <input type="email" bind:value={form.email} />
          </label>
          <label>
            {i18n.m.buying.customers.phone}
            <input inputmode="tel" bind:value={form.phone} />
          </label>
        </div>
        <label>
          {i18n.m.buying.customers.vatNumber}
          <input bind:value={form.vatNumber} />
        </label>
        <FormFooter
          primaryLabel={editing
            ? i18n.m.buying.customers.saveChanges
            : i18n.m.buying.customers.addThisCustomer}
          primaryType="submit"
          cancelLabel={i18n.m.common.cancel}
          onCancel={cancelForm}
        />

        {#if editingCustomer}
          <div class="customer-remove-zone stack tight">
            <h3>{i18n.m.buying.customers.privacyAndRemoval}</h3>
            <p class="muted">
              {i18n.m.buying.customers
                .forgettingClearsThisCustomersAddressEmail}
            </p>
            <div class="row">
              <button
                type="button"
                class="secondary destructive"
                onclick={() => forget(editingCustomer)}
              >
                {i18n.m.buying.customers.forgetContactDetails}
              </button>
              {#if editingCustomer.canDelete}
                <button
                  type="button"
                  class="secondary destructive"
                  onclick={() => remove(editingCustomer)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {i18n.m.buying.customers.deleteCustomer}
                </button>
              {/if}
            </div>
          </div>
        {/if}
      </form>
    </FormPanel>

    {#if customers.length > 0}
      <ListToolbar
        bind:query
        searchLabel={i18n.m.buying.customers.findACustomer}
        searchPlaceholder={i18n.m.buying.customers.namePhoneOrEmail}
      />
    {/if}

    {#if customers.length === 0}
      <EmptyState
        icon={Contact}
        title={i18n.m.buying.customers.emptyTitle}
        body={i18n.m.buying.customers.emptyBody}
        actionLabel={!formOpen ? i18n.m.buying.customers.addFirstCustomer : ""}
        actionIcon={Plus}
        onAction={openAdd}
      />
    {:else if filtered.length === 0}
      <p class="note-empty muted">
        {i18n.m.buying.customers.noCustomersMatchThatSearch}
      </p>
    {:else}
      <div class="wide-only">
        <DataTable
          rows={filtered}
          {columns}
          key={(c) => c.id}
          caption={i18n.m.buying.customers.customers}
          limit={shownLimit}
          actions={rowActions}
        />
      </div>

      <div class="narrow-only stack">
        {#each visibleCustomers as customer (customer.id)}
          <div class="card customer-card">
            <div class="customer-card-head">
              <strong>{customer.name}</strong>
              <button
                type="button"
                class="link-button"
                aria-label={i18n.t(i18n.m.buying.customers.change, {
                  name: customer.name,
                })}
                onclick={() => edit(customer)}
              >
                <Pencil size={16} aria-hidden="true" />{i18n.m.common.change}
              </button>
            </div>
            {#if customer.address}
              <span class="muted plant-note customer-contact">
                {customer.address}
              </span>
            {/if}
            {#if customer.vatNumber}
              <span class="muted customer-contact">
                {i18n.t(i18n.m.buying.customers.vat, {
                  vatNumber: customer.vatNumber,
                })}
              </span>
            {/if}
            {#if customer.email || customer.phone}
              <div class="customer-links">
                <ContactLink phone={customer.phone} />
                <ContactLink email={customer.email} />
              </div>
            {/if}
          </div>
        {/each}
      </div>

      <ShowMore
        shown={visibleCustomers.length}
        total={filtered.length}
        noun={i18n.m.buying.customers.customers2}
        onMore={() => (shownLimit += pageSize)}
        onAll={() => (shownLimit = filtered.length)}
      />
    {/if}
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .customer-form {
    max-width: var(--page-focused);
  }

  .customer-remove-zone {
    margin-top: 0.75rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--line);
  }

  .customer-remove-zone h3 {
    margin: 0;
    font-size: 1rem;
  }

  .customer-card {
    gap: 0.35rem;
  }

  .customer-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    min-width: 0;
  }

  .customer-card-head strong {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .customer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .customer-contact {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
