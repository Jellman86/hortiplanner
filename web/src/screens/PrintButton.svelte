<script lang="ts">
  import FileDown from "@lucide/svelte/icons/file-down";
  import Printer from "@lucide/svelte/icons/printer";
  import { onMount } from "svelte";
  import { api } from "../api/client";
  import { i18n } from "../lib/i18n";
  import { withCopies } from "../lib/labels";
  import {
    attentionMessages,
    labelOf,
    labelStyles,
    printers,
    printProblems,
    stockMismatchWarning,
    type LabelKind,
    type PrinterDetails,
  } from "../lib/printing";
  import type { Schemas } from "../lib/types";

  // Prints a label, or several copies: straight to the nursery's printer for that label if it has one, or as a PDF.
  let {
    href,
    label,
    kind,
    onPrinted,
  }: {
    href: string;
    label: string;
    kind?: LabelKind;
    // Called once a label has gone to a printer, so the home screen can put the scan box back in focus.
    onPrinted?: () => void;
  } = $props();

  let copies = $state(1);
  let choices = $state<PrinterDetails[]>([]);
  let styles = $state<Record<string, Schemas["LabelStyle"]>>({});
  let chosenId = $state("");
  let sending = $state(false);
  let outcome = $state<{
    ok: boolean;
    message: string;
    attention?: string;
  } | null>(null);

  const what = $derived(labelOf(href, kind));
  const chosen = $derived(choices.find((printer) => printer.id === chosenId));
  const mismatch = $derived(
    chosen && what ? stockMismatchWarning(chosen, styles[what.kind]) : "",
  );

  function copiesAriaLabel(buttonLabel: string): string {
    if (i18n.locale === "en") {
      const cleaned = buttonLabel.trim().replace(/^print\s+/i, "");
      if (!cleaned) return i18n.m.nav.printButton.copiesAriaGeneric;
      const lower = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
      return /^(the|a|an)\s+/i.test(lower)
        ? i18n.t(i18n.m.nav.printButton.copiesAriaBare, { label: lower })
        : i18n.t(i18n.m.nav.printButton.copiesAria, { label: lower });
    }
    const cleaned = buttonLabel.trim();
    return cleaned
      ? i18n.t(i18n.m.nav.printButton.copiesAria, { label: cleaned })
      : i18n.m.nav.printButton.copiesAriaGeneric;
  }

  onMount(() => {
    void Promise.all([printers(), labelStyles()]).then(([all, savedStyles]) => {
      choices = all.filter(
        (printer) => what && printer.labels.includes(what.kind),
      );
      chosenId = choices[0]?.id ?? "";
      styles = savedStyles;
    });
  });

  async function print() {
    if (!chosen || !what) {
      return;
    }

    sending = true;
    outcome = null;

    try {
      const { data, response, error } = await api.POST(
        "/api/printers/{id}/print",
        {
          params: { path: { id: chosen.id } },
          body: {
            kind: what.kind,
            target: what.target,
            potSizeId: what.potSizeId,
            copies,
          },
        },
      );

      outcome = response.ok
        ? {
            ok: true,
            message: i18n.plural(i18n.m.nav.printButton.sentCopies, copies, {
              name: chosen.name,
            }),
            attention: data?.attention
              ? attentionMessages[data.attention]
              : undefined,
          }
        : {
            ok: false,
            message:
              (error as { message?: string } | undefined)?.message ??
              printProblems[
                (error as { problem?: string } | undefined)?.problem ?? ""
              ] ??
              i18n.m.nav.printButton.printFailed,
          };
    } catch {
      outcome = {
        ok: false,
        message: i18n.m.nav.printButton.noConnection,
      };
    } finally {
      sending = false;
      onPrinted?.();
    }
  }
</script>

<span class="print-block">
  <span class="print-button">
    {#if chosen}
      <button class="secondary" disabled={sending} onclick={print}>
        <Printer size={18} />{label}
      </button>
    {:else}
      <a
        class="button secondary"
        href={withCopies(href, copies)}
        target="_blank"
        rel="noopener"
      >
        <Printer size={18} />{label}
      </a>
    {/if}
    <select bind:value={copies} aria-label={copiesAriaLabel(label)}>
      {#each [1, 2, 5, 10, 20, 50] as count (count)}
        <option value={count}>
          {i18n.plural(i18n.m.nav.printButton.copiesOption, count)}
        </option>
      {/each}
    </select>
  </span>
  {#if chosen}
    <span class="print-choice muted">
      {#if choices.length > 1}
        <label>
          {i18n.m.nav.printButton.onPrinter}
          <select bind:value={chosenId}>
            {#each choices as printer (printer.id)}
              <option value={printer.id}>
                {printer.name}{printer.loadedStock
                  ? ` (${printer.loadedStock.name})`
                  : ""}
              </option>
            {/each}
          </select>
        </label>
      {:else if chosen.loadedStock}
        {i18n.t(i18n.m.nav.printButton.willPrintOnWithStock, {
          name: chosen.name,
          stock: chosen.loadedStock.name,
        })}
      {:else}
        {i18n.t(i18n.m.nav.printButton.willPrintOn, { name: chosen.name })}
      {/if}
      <a
        class="small-button"
        href={withCopies(href, copies)}
        target="_blank"
        rel="noopener"
      >
        <FileDown size={16} aria-hidden="true" />
        {i18n.m.nav.printButton.openPdfInstead}
      </a>
    </span>
    {#if mismatch}
      <span class="caution" role="status">{mismatch}</span>
    {/if}
  {/if}
  {#if outcome}
    <span class={outcome.ok ? "muted" : "problem"} role="status">
      {outcome.message}
    </span>
    {#if outcome.attention}
      <span class="caution" role="status">{outcome.attention}</span>
    {/if}
  {/if}
</span>
