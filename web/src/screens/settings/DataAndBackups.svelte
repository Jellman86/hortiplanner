<script lang="ts">
  import { onMount } from "svelte";
  import PageHeader from "../PageHeader.svelte";
  import { api } from "../../api/client";
  import { momentLabel } from "../../lib/dates";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ClearRecords from "./ClearRecords.svelte";
  import ImportSpreadsheet from "./ImportSpreadsheet.svelte";
  import { i18n } from "../../lib/i18n";

  let { onBack }: { onBack: () => void } = $props();

  const loader = createLoader(
    i18n.m.settings.dataAndBackups.backupDetailsCouldntBeLoadedJust,
  );
  let backups = $state<Schemas["BackupHealth"] | null>(null);
  let demo = $state<Schemas["DemoStatus"] | null>(null);
  let loading = $state(false);
  let problem = $state("");
  let saved = $state("");

  const setProblem = (message: string) => (problem = message);

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [backupRes, demoRes] = await Promise.all([
          api.GET("/api/backups/status"),
          api.GET("/api/demo"),
        ]);
        backups = expectLoaded(
          backupRes,
          i18n.m.settings.dataAndBackups.backupDetailsCouldntBeLoadedJust,
        );
        demo = expectLoaded(
          demoRes,
          i18n.m.settings.dataAndBackups.backupDetailsCouldntBeLoadedJust,
        );
      },
      { reset },
    );
  }

  onMount(() => void load());

  const loadExampleData = () =>
    attempt(async () => {
      loading = true;

      try {
        const { response } = await api.POST("/api/demo/load");
        problem = response.ok
          ? ""
          : i18n.m.settings.dataAndBackups.theExampleDataCouldntBeLoaded;
        saved = response.ok
          ? i18n.m.settings.dataAndBackups.theExampleDataHasBeenLoaded
          : "";
        await load();
      } finally {
        loading = false;
      }
    }, setProblem);
</script>

<main>
  <PageHeader title={i18n.m.settings.dataAndBackups.dataAndBackups} />
  {#if loader.loading}
    <Loading text={i18n.m.settings.dataAndBackups.checkingBackupsAndData} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if saved}<p class="card done" role="status">{saved}</p>{/if}

    <div class="split even">
      <section>
        <div class="form-card stack">
          <h2 class="form-heading">{i18n.m.settings.dataAndBackups.backups}</h2>
          {#if !backups}
            <p class="muted">{i18n.m.settings.dataAndBackups.checking}</p>
          {:else if !backups.known}
            <p>
              {i18n.m.settings.dataAndBackups
                .hortiplannerHasntHeardFromItsBackups}
            </p>
            <p class="muted">
              {i18n.m.settings.dataAndBackups.onANewServerThatsExpected}
            </p>
          {:else}
            {#if backups.healthy}
              <p class="backup-ok" role="status">
                {i18n.m.settings.dataAndBackups.backupsAreRunning}
              </p>
            {:else}
              <p class="problem" role="alert">
                {i18n.m.settings.dataAndBackups
                  .backupsMayHaveStoppedRecordsArent}
              </p>
            {/if}
            <dl class="facts">
              <dt>{i18n.m.settings.dataAndBackups.lastBackup}</dt>
              <dd>
                {backups.lastDumpAt
                  ? momentLabel(backups.lastDumpAt)
                  : i18n.m.settings.dataAndBackups.none}
              </dd>
              <dt>{i18n.m.settings.dataAndBackups.lastCopiedAway}</dt>
              <dd>
                {backups.lastTransferAt
                  ? momentLabel(backups.lastTransferAt)
                  : i18n.m.settings.dataAndBackups.none}
              </dd>
            </dl>
            <p class="muted">
              {i18n.m.settings.dataAndBackups.theServerBacksHortiplannerUpAnd}
            </p>
          {/if}
        </div>

        <div class="form-card stack">
          <h2 class="form-heading">
            {i18n.m.settings.dataAndBackups.takeEverythingOut}
          </h2>
          <p class="muted">
            {i18n.m.settings.dataAndBackups.thisDownloadsEveryRecordAtOnce}
          </p>
          <a class="button secondary" href="/api/export" download>
            {i18n.m.settings.dataAndBackups.downloadEverything}
          </a>
        </div>
      </section>

      <section class="stack">
        <ImportSpreadsheet
          onDone={(message) => {
            saved = message;
            problem = "";
          }}
        />
        {#if demo?.canClear}
          <div class="form-card stack">
            <h2 class="form-heading">
              {i18n.m.settings.dataAndBackups.exampleData}
            </h2>
            <p class="muted">
              {i18n.m.settings.dataAndBackups.thisAddsMadeUpPlantsBatches}
            </p>
            {#if demo.available}
              <button disabled={loading} onclick={loadExampleData}>
                {i18n.m.settings.dataAndBackups.loadExampleData}
              </button>
            {:else}
              <p>
                {i18n.m.settings.dataAndBackups
                  .hortiplannerAlreadyHasPlantsOrBatches}
              </p>
            {/if}
          </div>

          <ClearRecords />
        {:else if demo}
          <p class="muted">
            {i18n.m.settings.dataAndBackups.hortiplannerIsKeepingRealRecordsSo}
          </p>
        {/if}
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
