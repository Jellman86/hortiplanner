<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import KeyRound from "@lucide/svelte/icons/key-round";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { momentLabel } from "../../lib/dates";
  import { attempt, type Schemas } from "../../lib/types";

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

  const mcpUrl = `${window.location.origin}/mcp`;

  const activeTokens = $derived(tokens.filter((token) => !token.revokedAt));
  const revokedTokens = $derived(tokens.filter((token) => !!token.revokedAt));

  const setProblem = (message: string) => (problem = message);

  async function load() {
    const { data, response } = await api.GET("/api/settings/api-tokens");
    if (!response.ok) {
      problem = "Your API tokens could not be loaded right now.";
      return;
    }

    tokens = data ?? [];
  }

  onMount(() => void attempt(load, setProblem));

  async function copyText(text: string, kind: "url" | "token") {
    problem = "";
    if (!navigator.clipboard?.writeText) {
      problem =
        "Your browser could not copy that automatically. Select the text and copy it instead.";
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      copiedKind = kind;
    } catch {
      problem =
        "Your browser could not copy that automatically. Select the text and copy it instead.";
    }
  }

  const createToken = (event: SubmitEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      problem = "Please give this token a name so you remember what uses it.";
      return;
    }

    return attempt(async () => {
      busy = true;
      problem = "";
      notice = "";
      copiedKind = null;

      try {
        const { data, response } = await api.POST("/api/settings/api-tokens", {
          body: {
            name: trimmed,
            canWrite: accessLevel === "write",
          },
        });

        if (!response.ok || !data) {
          problem =
            response.status === 400
              ? "That token could not be created. Choose a shorter name and try again."
              : "That token could not be created right now. Please try again.";
          return;
        }

        created = data;
        name = "";
        accessLevel = "read";
        await load();
      } finally {
        busy = false;
      }
    }, setProblem);
  };

  const revokeToken = (token: TokenSummary) => {
    if (
      !confirm(
        `Revoke "${token.name}"? Anything using this token will lose access straight away.`,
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
        problem = "That token could not be revoked. Please try again.";
        return;
      }

      if (created?.id === token.id) {
        created = null;
      }

      notice = `"${token.name}" has been revoked and can no longer be used.`;
      await load();
    }, setProblem);
  };
</script>

<main>
  <h1>API access</h1>
  <p class="muted">
    API tokens let AI agents and scripts connect to Hortiplanner through the
    built-in MCP endpoint or REST API under your owner account. Every change
    they make is kept in the nursery's change history, and tokens can never
    access account credentials, staff, nursery settings, AI keys, sensor keys,
    map keys, bench stations or other tokens.
  </p>

  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if notice}<p class="card done" role="status">{notice}</p>{/if}

  <section class="card stack">
    <h2 class="form-heading">MCP endpoint</h2>
    <p class="muted">
      Point your AI client at this Streamable HTTP address and send your token
      in an <code>Authorization: Bearer</code> header.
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
          Copied MCP address
        {:else}
          <Copy size={16} aria-hidden="true" />
          Copy MCP address
        {/if}
      </button>
    </div>
  </section>

  {#if created}
    <section class="card alert-card level-soon stack" role="status">
      <h2 class="form-heading">Your new token for {created.name}</h2>
      <p>
        Copy this token now because it will not be shown again once you close
        this box or leave the page. Keep it somewhere safe like a password.
      </p>
      <code class="sensor-key">{created.token}</code>
      <div class="row">
        <button type="button" onclick={() => copyText(created!.token, "token")}>
          {#if copiedKind === "token"}
            <Check size={16} aria-hidden="true" />
            Copied token
          {:else}
            <Copy size={16} aria-hidden="true" />
            Copy token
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
          I have saved it
        </button>
      </div>
    </section>
  {/if}

  <div class="split">
    <section>
      <form class="form-card stack" onsubmit={createToken}>
        <h2 class="form-heading">Create a token</h2>
        <label>
          Name
          <input
            bind:value={name}
            required
            maxlength="100"
            autocomplete="off"
            placeholder="AI agent"
          />
        </label>
        <label>
          Access level
          <select bind:value={accessLevel}>
            <option value="read">Read only</option>
            <option value="write">Read and write</option>
          </select>
        </label>
        <p class="muted">
          {#if accessLevel === "read"}
            A read-only token can inspect nursery records through the read-only
            MCP tools and GET requests to the REST API, but cannot change
            anything.
          {:else}
            A read and write token can enrich suppliers, logos, plants, seed
            stock and provenance links through MCP, and can update nursery
            records through the owner REST API.
          {/if}
        </p>
        <button type="submit" disabled={busy}>
          <KeyRound size={16} aria-hidden="true" />
          Create API token
        </button>
      </form>
    </section>

    <section class="stack">
      <h2 class="form-heading">Active tokens</h2>
      {#if activeTokens.length === 0}
        <p class="note-empty muted">
          You have no active API tokens yet. Create one using the form when you
          want to connect an AI agent or script.
        </p>
      {:else}
        {#each activeTokens as token (token.id)}
          <article class="card stack">
            <div class="token-head">
              <strong>{token.name}</strong>
              <span class="token-badge {token.canWrite ? 'write' : 'read'}">
                {token.canWrite ? "Read and write" : "Read only"}
              </span>
            </div>
            <p class="muted token-meta">
              This token starts with <code>{token.tokenPrefix}...</code>.
            </p>
            <p class="muted token-meta">
              {#if token.lastUsedAt}
                You created it {momentLabel(token.createdAt)}, and it was last
                used {momentLabel(token.lastUsedAt)}.
              {:else}
                You created it {momentLabel(token.createdAt)}, and it has not
                been used yet.
              {/if}
            </p>
            <div class="row">
              <button
                type="button"
                class="link-button danger-link"
                onclick={() => revokeToken(token)}
              >
                <Trash2 size={16} aria-hidden="true" />
                Revoke token
              </button>
            </div>
          </article>
        {/each}
      {/if}

      {#if revokedTokens.length > 0}
        <h2 class="form-heading">Revoked tokens</h2>
        {#each revokedTokens as token (token.id)}
          <article class="card stack token-revoked">
            <div class="token-head">
              <strong>{token.name}</strong>
              <span class="token-badge revoked">Revoked</span>
            </div>
            <p class="muted token-meta">
              This token started with <code>{token.tokenPrefix}...</code>.
            </p>
            <p class="muted token-meta">
              It had {token.canWrite ? "read and write" : "read-only"} access, was
              created {momentLabel(token.createdAt)} and was revoked
              {momentLabel(token.revokedAt!)}.
            </p>
          </article>
        {/each}
      {/if}
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>Back</button>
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
