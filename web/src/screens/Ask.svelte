<script lang="ts">
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import History from "@lucide/svelte/icons/history";
  import Info from "@lucide/svelte/icons/info";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Plus from "@lucide/svelte/icons/plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Coins from "@lucide/svelte/icons/coins";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import { tick } from "svelte";
  import { suggestionsFor, type AskSession } from "../lib/askSession.svelte";
  import { assistant, dollars, type AskSource } from "../lib/assistant.svelte";
  import { isOn } from "../lib/features.svelte";
  import { helpCopy } from "../lib/helpCopy";
  import { i18n } from "../lib/i18n";
  import AskComposer from "./ask/AskComposer.svelte";
  import AskLines from "./ask/AskLines.svelte";
  import AskSubjectNote from "./ask/AskSubjectNote.svelte";
  import { canOpenSource, openSource, type AskOpeners } from "./ask/askOpen";
  import { deleteAllConversations, deleteConversation } from "./ask/askKept";
  import AskKeptNotice from "./ask/AskKeptNotice.svelte";
  import AskConversations from "./AskConversations.svelte";

  // Ask Hortiplanner on a page of its own: questions about plants, the nursery's records and photos of plants, with the
  // conversation, what was looked at, what the questions have cost and what is kept. The panel beside every other page
  // shows the same conversation. Signed in as themselves, a person's conversations are kept on the server for them
  // alone; otherwise the conversation stays on this device for the session. Either way the server keeps what each
  // question cost, who asked and when.
  let {
    me,
    session,
    openers,
  }: {
    me: { id: string; isOwner?: boolean };
    session: AskSession;
    openers: AskOpeners;
  } = $props();

  const saving = $derived(session.saving);
  let showingList = $state(false);
  let renaming = $state(false);
  let newTitle = $state("");
  let showingPrivacy = $state(false);
  let privacyCard = $state<HTMLDivElement>();

  // Asked from the list on a phone, the conversation comes back into view to show the answer arriving.
  $effect(() => {
    if (session.busy) {
      showingList = false;
    }
  });

  async function openConversation(id: string) {
    if (await session.openConversation(id)) {
      showingList = false;
      renaming = false;
    }
  }

  async function saveTitle(event: SubmitEvent) {
    event.preventDefault();

    if (await session.rename(newTitle)) {
      renaming = false;
    }
  }

  function startAgain() {
    session.startAgain();
    renaming = false;
    showingList = false;
  }

  async function deleteAll() {
    // On a phone the list stays open, now empty, so it's plain they've gone.
    const wasShowing = showingList;

    if (await deleteAllConversations(session)) {
      renaming = false;
      showingList = wasShowing;
    }
  }

  // Every source looked at across the conversation, for the side panel on a desk.
  const seen = $derived(
    session.lines
      .flatMap((line) => line.sources ?? [])
      .filter(
        (source, index, all) =>
          all.findIndex(
            (other) => other.kind === source.kind && other.key === source.key,
          ) === index,
      ),
  );

  const suggestions = $derived(suggestionsFor(session.subject));
</script>

<!-- What goes to the model, and what Hortiplanner keeps: on a desk in the side panel, on a phone behind a button. -->
{#snippet privacy()}
  <p class="muted">
    {`${i18n.m.ask.privacyBase} ${
      assistant.canAskBusinessData
        ? i18n.m.ask.privacyBusinessOn
        : `${i18n.m.ask.privacyBusinessOff} ${helpCopy.ask.buyingPrivacy}`
    }${saving ? ` ${i18n.m.ask.privacyCarryOn}` : ""}`}
  </p>
  {#if saving}
    <p class="muted">
      {i18n.m.ask.privacySaved}
    </p>
  {:else}
    <p class="muted">
      {i18n.m.ask.privacyNotSaved}
    </p>
  {/if}
  <p class="muted">
    {i18n.m.ask.privacyPacketPhoto}
  </p>
{/snippet}

<!-- What this person's questions have cost: the nursery pays for every one, so it's always in view. -->
{#snippet spend(compact: boolean)}
  {#if assistant.spentThisMonth !== null}
    {#if compact}
      <p class="ask-spend" role="status">
        <Coins size={16} aria-hidden="true" />
        <span>
          {#each i18n.parts( i18n.m.ask.spendCompact, { month: dollars(assistant.spentThisMonth) } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </span>
      </p>
    {:else}
      <div class="card stack tight ask-spend-card">
        <h2 class="form-heading">{i18n.m.ask.spendHeading}</h2>
        <p>
          {#each i18n.parts( i18n.m.ask.spendFull, { month: dollars(assistant.spentThisMonth), total: dollars(assistant.spentInAll ?? 0) } ) as part, index (index)}{#if part.key}<strong>
                {part.text}
              </strong>{:else}{part.text}{/if}{/each}
        </p>
        <p class="muted">
          {i18n.m.ask.spendNote}
        </p>
      </div>
    {/if}
  {/if}
{/snippet}

{#snippet sourceList(sources: AskSource[])}
  <ul class="ask-sources">
    {#each sources as source (`${source.kind}/${source.key}`)}
      <li>
        {#if canOpenSource(openers, source)}
          <button
            class="pill-button"
            onclick={() => openSource(openers, source)}
          >
            {source.label}
          </button>
        {:else}
          <span class="pill">{source.label}</span>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<main class="ask">
  <div class="ask-layout">
    <section class="ask-conversation" aria-label={i18n.m.ask.conversationAria}>
      <div class="title-row">
        <h1 tabindex="-1">
          <Sparkles size={26} aria-hidden="true" />
          {i18n.m.ask.heading}
        </h1>
        {#if saving}
          <div class="row">
            {#if session.lines.length > 0 || session.conversationId}
              <button
                class="link-button"
                onclick={startAgain}
                disabled={session.busy}
              >
                <Plus size={16} aria-hidden="true" />{i18n.m.ask
                  .newConversation}
              </button>
            {/if}
            {#if !showingList}
              <button
                class="link-button mobile-only"
                onclick={() => {
                  showingList = true;
                  void session.loadList();
                }}
              >
                <History size={16} aria-hidden="true" />{i18n.m.ask
                  .yourConversations}
              </button>
            {/if}
          </div>
        {:else if session.lines.length > 0}
          <button class="link-button" onclick={startAgain}>
            <RotateCcw size={16} aria-hidden="true" />{i18n.m.ask.startAgain}
          </button>
        {/if}
      </div>
      {#if assistant.spentThisMonth !== null}
        <div class="mobile-only">{@render spend(true)}</div>
      {/if}
      <div class="mobile-only">
        <button
          class="link-button"
          aria-expanded={showingPrivacy}
          onclick={() => (showingPrivacy = !showingPrivacy)}
        >
          <Info size={16} aria-hidden="true" />{i18n.m.ask.whatIsSentAndKept}
        </button>
        {#if showingPrivacy}
          <div class="card stack tight" bind:this={privacyCard}>
            {@render privacy()}
          </div>
        {/if}
      </div>

      {#if saving && showingList}
        <section class="stack" aria-labelledby="your-conversations">
          <div class="title-row">
            <h2 id="your-conversations">{i18n.m.ask.yourConversations}</h2>
            <button class="link-button" onclick={() => (showingList = false)}>
              <ArrowLeft size={16} aria-hidden="true" />{i18n.m.ask
                .backToAsking}
            </button>
          </div>
          <AskConversations
            conversations={session.conversations}
            current={session.conversationId}
            loaded={session.listLoaded}
            onOpen={openConversation}
            onDeleteAll={deleteAll}
            busy={session.busy}
          />
        </section>
      {:else}
        {#if session.conversationId}
          {#if renaming}
            <form class="row ask-rename" onsubmit={saveTitle}>
              <label class="grow">
                {i18n.m.ask.renameLabel}
                <input bind:value={newTitle} maxlength="80" required />
              </label>
              <button type="submit">{i18n.m.ask.saveName}</button>
              <button
                type="button"
                class="secondary"
                onclick={() => (renaming = false)}
              >
                {i18n.m.common.cancel}
              </button>
            </form>
          {:else}
            <div class="row ask-title">
              <h2 class="form-heading grow">{session.title}</h2>
              <button
                class="link-button"
                onclick={() => {
                  newTitle = session.title;
                  renaming = true;
                }}
              >
                <Pencil size={16} aria-hidden="true" />{i18n.m.ask.rename}
              </button>
              <button
                class="link-button danger-link"
                onclick={async () => {
                  if (await deleteConversation(session)) {
                    renaming = false;
                  }
                }}
                disabled={session.busy}
              >
                <Trash2 size={16} aria-hidden="true" />{i18n.m.ask
                  .deleteConversation}
              </button>
            </div>
          {/if}
        {/if}
        {#if !saving && assistant.canAsk}
          <p class="muted">{helpCopy.ask.notKept}</p>
        {/if}

        {#if session.lines.length === 0}
          <p class="muted">
            {isOn("Climate")
              ? i18n.m.ask.introWithClimate
              : i18n.m.ask.introWithoutClimate}
          </p>
        {/if}
        <AskSubjectNote {me} {session} {openers} />
        {#if session.lines.length === 0}
          <div class="ask-suggestions mobile-only">
            {#each suggestions as suggestion (suggestion)}
              <button class="secondary" onclick={() => session.ask(suggestion)}>
                {suggestion}
              </button>
            {/each}
          </div>
        {/if}

        <AskLines {session} {openers} sourcesOnPhonesOnly />
      {/if}

      {#if session.problem}<p class="problem" role="alert">
          {session.problem}
        </p>{/if}

      {#if saving}
        <AskKeptNotice
          {me}
          moreOnPhonesOnly
          onMore={async () => {
            showingPrivacy = true;
            await tick();
            privacyCard?.scrollIntoView({ block: "start" });
          }}
        />
      {/if}

      <AskComposer {session} />
    </section>

    <aside class="ask-side desktop-only">
      {#if saving}
        <div class="card stack tight ask-conversations-card">
          <h2 class="form-heading">{i18n.m.ask.yourConversations}</h2>
          <AskConversations
            conversations={session.conversations}
            current={session.conversationId}
            loaded={session.listLoaded}
            onOpen={openConversation}
            onDeleteAll={deleteAll}
            busy={session.busy}
          />
        </div>
      {/if}
      {@render spend(false)}
      {#if seen.length > 0}
        <div class="card stack tight">
          <h2 class="form-heading">{i18n.m.ask.whatItLookedAt}</h2>
          {@render sourceList(seen)}
        </div>
      {/if}
      <div class="card stack tight">
        <h2 class="form-heading">{i18n.m.ask.tryAsking}</h2>
        {#each suggestions as suggestion (suggestion)}
          <button
            class="link-button ask-suggestion"
            onclick={() => session.ask(suggestion)}
          >
            {suggestion}
          </button>
        {/each}
      </div>
      <div class="card stack tight">
        <h2 class="form-heading">{i18n.m.ask.whatIsSentAndKept}</h2>
        {@render privacy()}
      </div>
    </aside>
  </div>
</main>
