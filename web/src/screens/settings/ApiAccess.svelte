<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import PageHeader from "../PageHeader.svelte";
  import Copy from "@lucide/svelte/icons/copy";
  import KeyRound from "@lucide/svelte/icons/key-round";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import {
    readCredentialChallenge,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { momentLabel } from "../../lib/dates";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";
  import { i18n } from "../../lib/i18n";

  // Owner-only API tokens and Streamable HTTP MCP endpoint details for AI agents and scripts.
  let { onBack }: { onBack: () => void } = $props();

  type TokenSummary = Schemas["ApiTokenSummary"];
  type TokenCreated = Schemas["ApiTokenCreatedResponse"];

  let tokens = $state<TokenSummary[]>([]);
  let name = $state("");
  let accessLevel = $state<"read" | "write">("read");
  let created = $state<TokenCreated | null>(null);
  let copiedKind = $state<"url" | "token" | null>(null);
  let busy = $state(false);
  let problem = $state("");
  let notice = $state("");
  let createChallenge = $state<CredentialChallenge | null>(null);

  const mcpUrl = `${window.location.origin}/mcp`;

  const activeTokens = $derived(tokens.filter((token) => !token.revokedAt));
  const revokedTokens = $derived(tokens.filter((token) => !!token.revokedAt));

  const setProblem = (message: string) => (problem = message);

  const loader = createLoader(
    i18n.m.settings.apiAccess.yourApiTokensCouldNotBe,
  );

  async function load(reset = false) {
    await loader.run(
      async () => {
        tokens = expectLoaded(
          await api.GET("/api/settings/api-tokens"),
          i18n.m.settings.apiAccess.yourApiTokensCouldNotBe,
        );
      },
      { reset },
    );
  }

  onMount(() => void load());

  async function copyText(text: string, kind: "url" | "token") {
    problem = "";
    if (!navigator.clipboard?.writeText) {
      problem = i18n.m.settings.apiAccess.yourBrowserCouldNotCopyThat;
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      copiedKind = kind;
    } catch {
      problem = i18n.m.settings.apiAccess.yourBrowserCouldNotCopyThat;
    }
  }

  async function submitCreateToken() {
    const trimmed = name.trim();
    if (!trimmed) {
      problem = i18n.m.settings.apiAccess.pleaseGiveThisTokenAName;
      return;
    }

    await attempt(async () => {
      busy = true;
      problem = "";
      notice = "";
      copiedKind = null;

      try {
        const { data, error, response } = await api.POST(
          "/api/settings/api-tokens",
          {
            body: {
              name: trimmed,
              canWrite: accessLevel === "write",
            },
          },
        );

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          createChallenge = challenge;
          return;
        }

        if (!response.ok || !data) {
          createChallenge = null;
          problem =
            response.status === 400
              ? i18n.m.settings.apiAccess.thatTokenCouldNotBeCreated
              : i18n.m.settings.apiAccess.thatTokenCouldNotBeCreated2;
          return;
        }

        createChallenge = null;
        created = data;
        name = "";
        accessLevel = "read";
        await load();
      } finally {
        busy = false;
      }
    }, setProblem);
  }

  const createToken = (event: SubmitEvent) => {
    event.preventDefault();
    void submitCreateToken();
  };

  const revokeToken = (token: TokenSummary) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.apiAccess.revokeAnythingUsingThisTokenWill, {
          name: token.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      problem = "";
      notice = "";

      const { response } = await api.DELETE("/api/settings/api-tokens/{id}", {
        params: { path: { id: token.id } },
      });

      if (!response.ok) {
        problem = i18n.m.settings.apiAccess.thatTokenCouldNotBeRevoked;
        return;
      }

      if (created?.id === token.id) {
        created = null;
      }

      notice = i18n.t(i18n.m.settings.apiAccess.hasBeenRevokedAndCanNo, {
        name: token.name,
      });
      await load();
    }, setProblem);
  };
</script>

<main>
  <PageHeader title={i18n.m.settings.apiAccess.apiAccess} />
  <p class="muted">
    {i18n.m.settings.apiAccess.apiTokensLetAiAgentsAnd}
  </p>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if notice}<p class="card done" role="status">{notice}</p>{/if}

  <section class="card stack">
    <h2 class="form-heading">{i18n.m.settings.apiAccess.mcpEndpoint}</h2>
    <p class="muted">
      {#each i18n.parts( i18n.m.settings.apiAccess.pointYourAiClientAtThis, { authorizationBearer: i18n.m.settings.apiAccess.authorizationBearer } ) as part, index (index)}{#if part.key === "authorizationBearer"}<code>
            {part.text}
          </code>{:else}{part.text}{/if}{/each}
    </p>
    <code class="sensor-key">{mcpUrl}</code>
    <div class="row">
      <button
        type="button"
        class="secondary"
        onclick={() => copyText(mcpUrl, "url")}
      >
        {#if copiedKind === "url"}
          <Check size={16} aria-hidden="true" />
          {i18n.m.settings.apiAccess.copiedMcpAddress}
        {:else}
          <Copy size={16} aria-hidden="true" />
          {i18n.m.settings.apiAccess.copyMcpAddress}
        {/if}
      </button>
    </div>
  </section>

  {#if created}
    <section class="card alert-card level-soon stack" role="status">
      <h2 class="form-heading">
        {i18n.t(i18n.m.settings.apiAccess.yourNewTokenFor, {
          name: created.name,
        })}
      </h2>
      <p>
        {i18n.m.settings.apiAccess.copyThisTokenNowBecauseIt}
      </p>
      <code class="sensor-key">{created.token}</code>
      <div class="row">
        <button type="button" onclick={() => copyText(created!.token, "token")}>
          {#if copiedKind === "token"}
            <Check size={16} aria-hidden="true" />
            {i18n.m.settings.apiAccess.copiedToken}
          {:else}
            <Copy size={16} aria-hidden="true" />
            {i18n.m.settings.apiAccess.copyToken}
          {/if}
        </button>
        <button
          type="button"
          class="secondary"
          onclick={() => {
            created = null;
            copiedKind = null;
          }}
        >
          {i18n.m.settings.apiAccess.iHaveSavedIt}
        </button>
      </div>
    </section>
  {/if}

  {#if loader.loading}
    <Loading text={i18n.m.settings.apiAccess.loadingApiTokens} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div class="split">
      <section class="form-card stack">
        <form class="stack" onsubmit={createToken}>
          <h2 class="form-heading">{i18n.m.settings.apiAccess.createAToken}</h2>
          <label>
            {i18n.m.settings.apiAccess.name}
            <input
              bind:value={name}
              required
              maxlength="100"
              autocomplete="off"
              placeholder={i18n.m.settings.apiAccess.aiAgent}
            />
          </label>
          <label>
            {i18n.m.settings.apiAccess.accessLevel}
            <select bind:value={accessLevel}>
              <option value="read">{i18n.m.settings.apiAccess.readOnly}</option>
              <option value="write">
                {i18n.m.settings.apiAccess.readAndWrite}
              </option>
            </select>
          </label>
          <p class="muted">
            {#if accessLevel === "read"}
              {i18n.m.settings.apiAccess.aReadOnlyTokenCannotChange}
            {:else}
              {i18n.m.settings.apiAccess.aReadAndWriteTokenCan}
            {/if}
          </p>
          <button type="submit" disabled={busy}>
            <KeyRound size={16} aria-hidden="true" />
            {i18n.m.settings.apiAccess.createApiToken}
          </button>
        </form>
        {#if createChallenge}
          <ConfirmSignIn
            challenge={createChallenge}
            onConfirmed={async () => {
              createChallenge = null;
              await submitCreateToken();
            }}
            onCancel={() => (createChallenge = null)}
          />
        {/if}
      </section>

      <section class="stack">
        <h2 class="form-heading">{i18n.m.settings.apiAccess.activeTokens}</h2>
        {#if activeTokens.length === 0}
          <p class="note-empty muted">
            {i18n.m.settings.apiAccess.youHaveNoActiveApiTokens}
          </p>
        {:else}
          {#each activeTokens as token (token.id)}
            <article class="card stack">
              <div class="token-head">
                <strong>{token.name}</strong>
                <span class="token-badge {token.canWrite ? 'write' : 'read'}">
                  {token.canWrite
                    ? i18n.m.settings.apiAccess.readAndWrite
                    : i18n.m.settings.apiAccess.readOnly}
                </span>
              </div>
              <p class="muted token-meta">
                {#each i18n.parts( i18n.m.settings.apiAccess.thisTokenStartsWith, { text: `${token.tokenPrefix}...` } ) as part, index (index)}{#if part.key === "text"}<code>
                      {part.text}
                    </code>{:else}{part.text}{/if}{/each}
              </p>
              <p class="muted token-meta">
                {#if token.lastUsedAt}
                  {i18n.t(i18n.m.settings.apiAccess.youCreatedItAndItWas, {
                    createdAt: momentLabel(token.createdAt),
                    lastUsedAt: momentLabel(token.lastUsedAt),
                  })}
                {:else}
                  {i18n.t(i18n.m.settings.apiAccess.youCreatedItAndItHas, {
                    createdAt: momentLabel(token.createdAt),
                  })}
                {/if}
              </p>
              <div class="row">
                <button
                  type="button"
                  class="link-button danger-link"
                  onclick={() => revokeToken(token)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {i18n.m.settings.apiAccess.revokeToken}
                </button>
              </div>
            </article>
          {/each}
        {/if}

        {#if revokedTokens.length > 0}
          <h2 class="form-heading">
            {i18n.m.settings.apiAccess.revokedTokens}
          </h2>
          {#each revokedTokens as token (token.id)}
            <article class="card stack token-revoked">
              <div class="token-head">
                <strong>{token.name}</strong>
                <span class="token-badge revoked">
                  {i18n.m.settings.apiAccess.revoked}
                </span>
              </div>
              <p class="muted token-meta">
                {#each i18n.parts( i18n.m.settings.apiAccess.thisTokenStartedWith, { text: `${token.tokenPrefix}...` } ) as part, index (index)}{#if part.key === "text"}<code>
                      {part.text}
                    </code>{:else}{part.text}{/if}{/each}
              </p>
              <p class="muted token-meta">
                {token.canWrite
                  ? i18n.t(i18n.m.settings.apiAccess.itHadReadAndWriteAccess, {
                      createdAt: momentLabel(token.createdAt),
                      revokedAt: momentLabel(token.revokedAt!),
                    })
                  : i18n.t(i18n.m.settings.apiAccess.itHadReadOnlyAccessWas, {
                      createdAt: momentLabel(token.createdAt),
                      revokedAt: momentLabel(token.revokedAt!),
                    })}
              </p>
            </article>
          {/each}
        {/if}
      </section>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  .token-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .token-meta {
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .token-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 650;
  }

  .token-badge.read {
    background: var(--accent-surface);
    color: var(--accent-text);
  }

  .token-badge.write {
    background: var(--growing-tag-bg);
    color: var(--growing-tag-text);
  }

  .token-badge.revoked {
    background: var(--surface-subtle);
    color: var(--muted);
    border: 1px solid var(--line);
  }

  .token-revoked {
    opacity: 0.85;
  }
</style>
