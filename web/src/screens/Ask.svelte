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
  import AskComposer from "./ask/AskComposer.svelte";
  import AskLines from "./ask/AskLines.svelte";
  import AskSubjectNote from "./ask/AskSubjectNote.svelte";
  import { canOpenSource, openSource, type AskOpeners } from "./ask/askOpen";
  import {
    deleteAllConversations,
    deleteConversation,
    dismissKeptNotice,
    keptNoticeSeen,
  } from "./ask/askKept";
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
  // svelte-ignore state_referenced_locally
  let noticeSeen = $state(keptNoticeSeen(me.id));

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
    Your question goes to the model the owner chose through OpenRouter, asking
    for providers that keep nothing. With it go plants, places, trays, seed
    store, lifecycles, mother plants, work, losses, treatments, climate, plant
    health checks, notes as they were typed, and the photos you add or ask
    about. {assistant.canAskBusinessData
      ? "For this owner session, financial sharing is turned on, so Money ledgers, purchases, trade invoice summaries, batch costs, supplier contact details and issued passports can also go with your question. Staff names, map coordinates, and customer emails, phone numbers or postal addresses are never sent."
      : "It is never sent customers, money, purchases, invoices, batch costs, where places are on the map, or who recorded the work."}{saving
      ? " When you carry on a conversation, its earlier questions and answers go too, and if you mention something from before, Ask Hortiplanner can look through your own earlier conversations for it."
      : ""}
  </p>
  {#if saving}
    <p class="muted">
      Hortiplanner keeps your conversations so you can come back to them. Only
      you can open them: nobody else who uses Hortiplanner can, the owner
      included. They are stored with the nursery's information and are in its
      backups, so whoever looks after the server could reach them, and it's best
      not to put anything private in a question. Photos you send aren't kept.
      You can keep up to 100 conversations. After that, starting a new one
      removes the one you added to longest ago. A conversation goes when you
      delete it, or a year after you last added to it. The owner sees what your
      questions cost and when you asked, but never what you asked.
    </p>
  {:else}
    <p class="muted">
      Hortiplanner's server keeps what each question cost, who asked and when,
      but not what was asked. Your conversations aren't kept here, because other
      people can sign in this way on this device.
    </p>
  {/if}
  <p class="muted">
    When you read a seed packet in New batch, only that photo is sent to the
    model, with nothing from your records. It isn't kept in your conversations.
    Hortiplanner keeps it with the batch unless you untick "Keep this photo with
    the batch".
  </p>
{/snippet}

<!-- What this person's questions have cost: the nursery pays for every one, so it's always in view. -->
{#snippet spend(compact: boolean)}
  {#if assistant.spentThisMonth !== null}
    {#if compact}
      <p class="ask-spend" role="status">
        <Coins size={16} aria-hidden="true" />
        <span
          >Your questions have cost <strong
            >{dollars(assistant.spentThisMonth)}</strong
          > this month, and the nursery pays for them.</span
        >
      </p>
    {:else}
      <div class="card stack tight ask-spend-card">
        <h2 class="form-heading">What your questions cost</h2>
        <p>
          They have cost <strong>{dollars(assistant.spentThisMonth)}</strong>
          this month and <strong>{dollars(assistant.spentInAll ?? 0)}</strong> in
          all.
        </p>
        <p class="muted">
          The nursery pays for every question, and the owner can see this total
          too. Photos, long conversations and questions that need a lot looked
          up cost more.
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
            onclick={() => openSource(openers, source)}>{source.label}</button
          >
        {:else}
          <span class="pill">{source.label}</span>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<main class="ask">
  <div class="ask-layout">
    <section class="ask-conversation" aria-label="Conversation">
      <div class="title-row">
        <h1 tabindex="-1">
          <Sparkles size={26} aria-hidden="true" /> Ask Hortiplanner
        </h1>
        {#if saving}
          <div class="row">
            {#if session.lines.length > 0 || session.conversationId}
              <button
                class="link-button"
                onclick={startAgain}
                disabled={session.busy}
                ><Plus size={16} aria-hidden="true" />New conversation</button
              >
            {/if}
            {#if !showingList}
              <button
                class="link-button mobile-only"
                onclick={() => {
                  showingList = true;
                  void session.loadList();
                }}
                ><History size={16} aria-hidden="true" />Your conversations</button
              >
            {/if}
          </div>
        {:else if session.lines.length > 0}
          <button class="link-button" onclick={startAgain}
            ><RotateCcw size={16} aria-hidden="true" />Start again</button
          >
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
          ><Info size={16} aria-hidden="true" />What is sent and what is kept</button
        >
        {#if showingPrivacy}
          <div class="card stack tight" bind:this={privacyCard}>
            {@render privacy()}
          </div>
        {/if}
      </div>

      {#if saving && showingList}
        <section class="stack" aria-labelledby="your-conversations">
          <div class="title-row">
            <h2 id="your-conversations">Your conversations</h2>
            <button class="link-button" onclick={() => (showingList = false)}
              ><ArrowLeft size={16} aria-hidden="true" />Back to asking</button
            >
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
              <label class="grow"
                >Name of this conversation
                <input bind:value={newTitle} maxlength="80" required />
              </label>
              <button type="submit">Save the name</button>
              <button
                type="button"
                class="secondary"
                onclick={() => (renaming = false)}>Cancel</button
              >
            </form>
          {:else}
            <div class="row ask-title">
              <h2 class="form-heading grow">{session.title}</h2>
              <button
                class="link-button"
                onclick={() => {
                  newTitle = session.title;
                  renaming = true;
                }}><Pencil size={16} aria-hidden="true" />Rename</button
              >
              <button
                class="link-button danger-link"
                onclick={async () => {
                  if (await deleteConversation(session)) {
                    renaming = false;
                  }
                }}
                disabled={session.busy}
                ><Trash2 size={16} aria-hidden="true" />Delete this conversation</button
              >
            </div>
          {/if}
        {/if}
        {#if !saving && assistant.canAsk}
          <p class="muted">
            Your conversations aren't kept here, because other people can sign
            in this way on this device. Sign in with your own password, passkey
            or staff login to keep them.
          </p>
        {/if}

        {#if session.lines.length === 0}
          <p class="muted">
            Ask about plants, or about the nursery's own trays, losses,
            treatments{isOn("Climate") ? ", climate" : ""} and jobs. It reads the
            records but never changes them, and it can be wrong, so check before acting
            on it.
          </p>
        {/if}
        <AskSubjectNote {me} {session} {openers} />
        {#if session.lines.length === 0}
          <div class="ask-suggestions mobile-only">
            {#each suggestions as suggestion (suggestion)}
              <button class="secondary" onclick={() => session.ask(suggestion)}
                >{suggestion}</button
              >
            {/each}
          </div>
        {/if}

        <AskLines {session} {openers} sourcesOnPhonesOnly />
      {/if}

      {#if session.problem}<p class="problem" role="alert">
          {session.problem}
        </p>{/if}

      {#if saving && !noticeSeen}
        <div class="card stack tight ask-notice">
          <p>
            Hortiplanner now keeps your conversations so you can come back to
            them. Only you can open them, and you can delete them whenever you
            like.
          </p>
          <div class="row">
            <button
              onclick={() => {
                dismissKeptNotice(me.id);
                noticeSeen = true;
              }}>I understand</button
            >
            <button
              class="secondary mobile-only"
              onclick={async () => {
                showingPrivacy = true;
                dismissKeptNotice(me.id);
                noticeSeen = true;
                await tick();
                privacyCard?.scrollIntoView({ block: "start" });
              }}>What is sent and what is kept</button
            >
          </div>
        </div>
      {/if}

      <AskComposer {session} />
    </section>

    <aside class="ask-side desktop-only">
      {#if saving}
        <div class="card stack tight ask-conversations-card">
          <h2 class="form-heading">Your conversations</h2>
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
          <h2 class="form-heading">What it looked at</h2>
          {@render sourceList(seen)}
        </div>
      {/if}
      <div class="card stack tight">
        <h2 class="form-heading">Try asking</h2>
        {#each suggestions as suggestion (suggestion)}
          <button
            class="link-button ask-suggestion"
            onclick={() => session.ask(suggestion)}>{suggestion}</button
          >
        {/each}
      </div>
      <div class="card stack tight">
        <h2 class="form-heading">What is sent and what is kept</h2>
        {@render privacy()}
      </div>
    </aside>
  </div>
</main>
