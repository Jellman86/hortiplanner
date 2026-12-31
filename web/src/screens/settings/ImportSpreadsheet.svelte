<script lang="ts">
  import FileUp from "@lucide/svelte/icons/file-up";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    decodeSpreadsheet,
    mappedRows,
    matchColumns,
    readRows,
    type ImportField,
  } from "../../lib/spreadsheet";
  import { attempt, type Schemas } from "../../lib/types";
  import { formatList, formatNumber, i18n } from "../../lib/i18n";
  import SaveResult from "./SaveResult.svelte";

  // Plants, suppliers or customers brought in from a spreadsheet saved as CSV. Its columns are matched to
  // Hortiplanner's, every row is checked, and nothing is saved while any row has a problem.
  type Kind = Schemas["ImportKind"];

  const kinds: { kind: Kind; label: string }[] = [
    {
      kind: "Plants",
      get label() {
        return i18n.m.settings.importSpreadsheet.plants;
      },
    },
    {
      kind: "Suppliers",
      get label() {
        return i18n.m.settings.importSpreadsheet.suppliers;
      },
    },
    {
      kind: "Customers",
      get label() {
        return i18n.m.settings.importSpreadsheet.customers;
      },
    },
  ];

  let catalogue = $state<Schemas["ImportKindFields"][]>([]);
  let kind = $state<Kind>("Plants");
  let fileName = $state("");
  let header = $state<string[]>([]);
  let body = $state<string[][]>([]);
  let matched = $state<Record<string, number>>({});
  let leftOut = $state<number[]>([]);
  // Columns found in the spreadsheet show straight away; the rest wait behind a button, as a phone has little room.
  let found = $state<string[]>([]);
  let showAll = $state(false);
  let result = $state<Schemas["ImportResult"] | null>(null);
  let busy = $state(false);
  let problem = $state("");
  let saved = $state("");
  // A spreadsheet can have hundreds of rows to put right. The first few show what's wrong with it.
  const problemsStart = 20;
  let allProblems = $state(false);

  const setProblem = (message: string) => (problem = message);

  // A file can be chosen before Hortiplanner's columns have arrived; matching waits for them.
  let fieldsLoaded: Promise<unknown> = Promise.resolve();

  onMount(() => {
    fieldsLoaded = attempt(async () => {
      const { data, response } = await api.GET("/api/import/fields");
      if (!response.ok || !data) {
        problem =
          i18n.m.settings.importSpreadsheet
            .theSpreadsheetColumnsCouldntBeLoaded;
        return;
      }
      catalogue = data;
    }, setProblem);
  });

  const fields = $derived<ImportField[]>(
    catalogue.find((item) => item.kind === kind)?.fields ?? [],
  );
  const rows = $derived(
    mappedRows(body, matched).filter((row) => !leftOut.includes(row.row)),
  );
  const shown = $derived(
    fields.filter(
      (field) => showAll || field.required || found.includes(field.key),
    ),
  );
  const missing = $derived(
    fields.filter((field) => field.required && (matched[field.key] ?? -1) < 0),
  );

  function choose(next: Kind) {
    kind = next;
    result = null;
    saved = "";
    leftOut = [];
    const kindFields =
      catalogue.find((item) => item.kind === next)?.fields ?? [];
    matched = matchColumns(header, kindFields);
    foundFrom(matched);
  }

  function foundFrom(columns: Record<string, number>) {
    found = Object.keys(columns).filter((key) => columns[key] >= 0);
    showAll = false;
  }

  async function read(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    problem = "";
    saved = "";
    result = null;
    leftOut = [];
    const all = readRows(decodeSpreadsheet(await file.arrayBuffer()));
    await fieldsLoaded;

    if (all.length < 2) {
      problem = i18n.m.settings.importSpreadsheet.thatFileHasNoRowsUnder;
      header = [];
      body = [];
      return;
    }

    fileName = file.name;
    header = all[0].map((name) => name.trim());
    body = all.slice(1);
    matched = matchColumns(header, fields);
    foundFrom(matched);
  }

  const send = (save: boolean) =>
    attempt(async () => {
      busy = true;
      problem = "";
      saved = "";
      allProblems = false;

      try {
        const { data, response } = await api.POST("/api/import/{kind}", {
          params: { path: { kind } },
          body: { rows, save },
        });

        if (data) {
          result = data;
          problem =
            response.status === 409
              ? i18n.m.settings.importSpreadsheet.someOfTheseWereAddedBy
              : "";

          if (data.saved) {
            saved = i18n.plural(
              i18n.m.settings.importSpreadsheet.broughtIn[kind],
              data.adding,
              { file: fileName },
            );
            header = [];
            body = [];
            result = null;
          }
        } else {
          problem =
            response.status === 400
              ? i18n.m.settings.importSpreadsheet.upTo2000RowsCan
              : i18n.m.settings.importSpreadsheet
                  .thoseRowsCouldntBeCheckedPlease;
        }
      } finally {
        busy = false;
      }
    }, setProblem);

  function leaveOutProblems() {
    leftOut = [
      ...leftOut,
      ...(result?.problems ?? []).map((item) => Number(item.row)),
    ];
    void send(false);
  }

  const columnOf = (key: string) => matched[key] ?? -1;
</script>

<div class="form-card stack">
  <h2 class="form-heading">
    {i18n.m.settings.importSpreadsheet.bringInFromASpreadsheet}
  </h2>
  <p class="muted">
    {i18n.m.settings.importSpreadsheet.saveTheSpreadsheetAsCsvFirst}
  </p>
  <fieldset class="day-picker">
    <legend class="field-label">
      {i18n.m.settings.importSpreadsheet.whatsInIt}
    </legend>
    <div class="segmented import-kinds">
      {#each kinds as item (item.kind)}
        <button
          type="button"
          class={kind === item.kind ? "" : "secondary"}
          aria-pressed={kind === item.kind}
          onclick={() => choose(item.kind)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </fieldset>
  <label class="file-link">
    <FileUp size={16} aria-hidden="true" />
    {i18n.m.settings.importSpreadsheet.chooseTheSpreadsheetCsv}
    <input
      type="file"
      accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values"
      onchange={read}
    />
  </label>

  {#if header.length > 0}
    <p>
      {#each i18n.pluralParts( i18n.m.settings.importSpreadsheet.fileHasRows, body.length, { file: fileName } ) as part, index (index)}{#if part.key === "file"}<strong>
            {part.text}
          </strong>{:else}{part.text}{/if}{/each}
    </p>
    <div class="field-grid">
      {#each shown as field (field.key)}
        <label>
          {field.required
            ? field.label
            : i18n.t(i18n.m.settings.importSpreadsheet.optional, {
                field: field.label,
              })}
          <select
            value={columnOf(field.key)}
            onchange={(event) => {
              matched = {
                ...matched,
                [field.key]: Number(event.currentTarget.value),
              };
              result = null;
            }}
          >
            <option value={-1}>
              {i18n.m.settings.importSpreadsheet.notInTheSpreadsheet}
            </option>
            {#each header as name, index (index)}
              <option value={index}>
                {name ||
                  i18n.t(i18n.m.settings.importSpreadsheet.column, {
                    index: index + 1,
                  })}
              </option>
            {/each}
          </select>
        </label>
      {/each}
    </div>
    {#if shown.length < fields.length}
      <button
        type="button"
        class="link-button"
        onclick={() => (showAll = true)}
      >
        {i18n.t(i18n.m.settings.importSpreadsheet.matchMoreColumnsMore, {
          count: fields.length - shown.length,
        })}
      </button>
    {/if}
    {#if missing.length > 0}
      <p class="problem">
        {i18n.t(i18n.m.settings.importSpreadsheet.chooseTheColumnFor, {
          missing: formatList(
            missing.map((field) => field.label),
            i18n.locale,
          ),
        })}
      </p>
    {/if}
    {#if leftOut.length > 0}
      <p class="muted">
        {i18n.plural(
          i18n.m.settings.importSpreadsheet.rowsLeftOut,
          leftOut.length,
          { rows: leftOut.join(", ") },
        )}
      </p>
    {/if}
  {/if}

  <SaveResult {problem} {saved} />

  {#if result && !result.saved}
    <div class="card stack tight" role="status">
      <p>
        <strong>
          {i18n.plural(
            result.problems.length > 0
              ? i18n.m.settings.importSpreadsheet.notYet[kind]
              : i18n.m.settings.importSpreadsheet.toBringIn[kind],
            result.adding,
          )}
        </strong>
        {#if result.alreadyThere.length > 0}
          {i18n.plural(
            i18n.m.settings.importSpreadsheet.areAlreadyRecordedAndWillBe,
            result.alreadyThere.length,
          )}
        {/if}
      </p>
      {#if result.problems.length > 0}
        <ul class="plain-list">
          {#each allProblems ? result.problems : result.problems.slice(0, problemsStart) as item (item.row)}
            <li>
              <strong>
                {i18n.t(i18n.m.settings.importSpreadsheet.row, {
                  row: item.row,
                })}
              </strong>
              {item.problem}
            </li>
          {/each}
        </ul>
        {#if !allProblems && result.problems.length > problemsStart}
          <button
            type="button"
            class="link-button"
            onclick={() => (allProblems = true)}
          >
            {i18n.t(i18n.m.common.showAll, {
              total: formatNumber(result.problems.length, i18n.locale),
            })}
          </button>
        {/if}
        <p class="muted">
          {i18n.m.settings.importSpreadsheet.putThemRightInTheSpreadsheet}
        </p>
      {/if}
    </div>
  {/if}

  {#if header.length > 0}
    <div class="row">
      {#if result && result.problems.length > 0}
        <button disabled={busy} onclick={leaveOutProblems}>
          {i18n.m.settings.importSpreadsheet.leaveOutThoseRows}
        </button>
      {:else if result && Number(result.adding) > 0}
        <button disabled={busy} onclick={() => send(true)}>
          {i18n.plural(
            i18n.m.settings.importSpreadsheet.bringIn[kind],
            result.adding,
          )}
        </button>
      {:else}
        <button
          disabled={busy || missing.length > 0 || rows.length === 0}
          onclick={() => send(false)}
        >
          {i18n.m.settings.importSpreadsheet.checkTheRows}
        </button>
      {/if}
    </div>
  {/if}
</div>
