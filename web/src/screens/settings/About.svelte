<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import PageHeader from "../PageHeader.svelte";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import AppLogo from "../AppLogo.svelte";
  import { momentLabel } from "../../lib/dates";
  import { i18n } from "../../lib/i18n";
  import { attempt, type Schemas } from "../../lib/types";

  // Hortiplanner is under the GNU AGPL: everyone using it over the network is offered the source of this version.
  let { onBack }: { onBack: () => void } = $props();

  const project = "https://github.com/Jellman86/hortiplanner";

  let about = $state<Schemas["About"] | null>(null);
  let problem = $state("");
  // On a phone the list of parts is longer than the rest of the page, so it starts with the first few.
  let allParts = $state(false);

  onMount(
    () =>
      void attempt(
        async () => {
          const { data, response } = await api.GET("/api/about");
          if (!response.ok || !data) {
            problem = i18n.m.account.about.loadFailed;
            return;
          }
          about = data;
        },
        (message) => (problem = message),
      ),
  );

  // A changed copy's commits aren't in the original project, so its licence link goes to the current licence there.
  const licence = $derived(
    `${project}/blob/${about?.sourceUrl.startsWith(`${project}/tree/`) ? about.commit : "dev"}/LICENSE`,
  );

  const parts = $derived([
    {
      name: ".NET and ASP.NET Core",
      use: i18n.m.account.about.credits.dotnet,
      licence: "MIT",
    },
    {
      name: "PostgreSQL",
      use: i18n.m.account.about.credits.postgres,
      licence: "PostgreSQL",
    },
    {
      name: "Npgsql",
      use: i18n.m.account.about.credits.npgsql,
      licence: "PostgreSQL",
    },
    {
      name: "Svelte",
      use: i18n.m.account.about.credits.svelte,
      licence: "MIT",
    },
    {
      name: "Typst",
      use: i18n.m.account.about.credits.typst,
      licence: "Apache 2.0",
    },
    {
      name: "QRCoder",
      use: i18n.m.account.about.credits.qrcoder,
      licence: "MIT",
    },
    {
      name: "jsQR",
      use: i18n.m.account.about.credits.jsqr,
      licence: "Apache 2.0",
    },
    {
      name: "PdfPig",
      use: i18n.m.account.about.credits.pdfpig,
      licence: "Apache 2.0",
    },
    {
      name: "Leaflet",
      use: i18n.m.account.about.credits.leaflet,
      get licence() {
        return i18n.m.settings.about.bsd2Clause;
      },
    },
    {
      name: "Leaflet-Geoman",
      use: i18n.m.account.about.credits.geoman,
      licence: "MIT",
    },
    {
      name: "Lucide",
      use: i18n.m.account.about.credits.lucide,
      licence: "ISC",
    },
    {
      name: "SkiaSharp",
      use: i18n.m.account.about.credits.skiaSharp,
      licence: "MIT",
    },
    {
      name: "MailKit",
      use: i18n.m.account.about.credits.mailKit,
      licence: "MIT",
    },
    {
      name: "MimeKit",
      use: i18n.m.account.about.credits.mimeKit,
      licence: "MIT",
    },
    {
      name: "marked",
      use: i18n.m.account.about.credits.marked,
      licence: "MIT",
    },
    {
      name: "DOMPurify",
      use: i18n.m.account.about.credits.domPurify,
      licence: "MPL 2.0 / Apache 2.0",
    },
    {
      name: "openapi-fetch",
      use: i18n.m.account.about.credits.openapiFetch,
      licence: "MIT",
    },
  ]);
</script>

<main>
  <PageHeader title={i18n.m.account.about.heading} />
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}

  <div class="split even">
    <section class="stack">
      <div class="about-intro">
        <AppLogo size={64} />
        <p>{i18n.m.account.about.intro}</p>
      </div>

      {#if about}
        <dl class="facts card">
          <dt>{i18n.m.account.about.version}</dt>
          <dd>{about.version}</dd>
          {#if about.commit}
            <dt>{i18n.m.account.about.builtFrom}</dt>
            <dd>
              <a
                class="small-button"
                href={about.sourceUrl}
                target="_blank"
                rel="noopener"
              >
                <code>{about.commit.slice(0, 7)}</code>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </dd>
          {/if}
          {#if about.builtAt}
            <dt>{i18n.m.account.about.built}</dt>
            <dd>{momentLabel(about.builtAt)}</dd>
          {/if}
          <dt>{i18n.m.account.about.runsOn}</dt>
          <dd>{about.runtime}, {about.database}</dd>
        </dl>
      {:else if !problem}
        <p class="muted">{i18n.m.common.loading}</p>
      {/if}

      <div class="form-card stack">
        <h2 class="form-heading">{i18n.m.account.about.rulesHeading}</h2>
        <p>{i18n.m.account.about.rulesBody}</p>
        <p class="muted">{i18n.m.account.about.rulesNote}</p>
        <p class="muted">{i18n.m.account.about.rulesElsewhere}</p>
      </div>

      <div class="form-card stack">
        <h2 class="form-heading">{i18n.m.account.about.freeSoftwareHeading}</h2>
        <p>{i18n.m.account.about.freeSoftwareBody}</p>
        <a class="small-button" href={licence} target="_blank" rel="noopener">
          {i18n.m.account.about.readLicence}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        <p class="muted">{i18n.m.account.about.sourceNote}</p>
        <div class="row">
          <a
            class="button secondary"
            href={about?.sourceUrl ?? project}
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={18} />
            {i18n.m.account.about.sourceCode}
          </a>
          <a
            class="button secondary"
            href="{project}/issues"
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={18} />
            {i18n.m.account.about.reportProblem}
          </a>
        </div>
      </div>
    </section>

    <section>
      <div class="form-card stack">
        <h2 class="form-heading">{i18n.m.account.about.builtWithHeading}</h2>
        <p class="muted">{i18n.m.account.about.builtWithIntro}</p>
        <a
          class="small-button"
          href="/THIRD-PARTY-NOTICES.txt"
          target="_blank"
          rel="noopener"
        >
          {i18n.m.account.about.readNotices}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        <ul class="credits" class:all={allParts}>
          {#each parts as part (part.name)}
            <li>
              <strong>{part.name}</strong>
              <span class="muted">
                {i18n.t(i18n.m.account.about.creditDetail, {
                  use: part.use,
                  licence: part.licence,
                })}
              </span>
            </li>
          {/each}
        </ul>
        {#if !allParts}
          <button
            type="button"
            class="link-button mobile-only"
            onclick={() => (allParts = true)}
          >
            {i18n.t(i18n.m.common.showAll, { total: parts.length })}
          </button>
        {/if}
      </div>
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  @media (max-width: 899.98px) {
    .credits:not(.all) li:nth-child(n + 5) {
      display: none;
    }
  }
</style>
