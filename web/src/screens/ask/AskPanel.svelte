<script lang="ts">
  import { onMount, tick } from "svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import History from "@lucide/svelte/icons/history";
  import Plus from "@lucide/svelte/icons/plus";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import X from "@lucide/svelte/icons/x";
  import { askPanel, closeAskPanel } from "../../lib/askPanel.svelte";
  import { suggestionsFor, type AskSession } from "../../lib/askSession.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { wideEnoughForLayouts } from "../../lib/productionLayout";
  import AskConversations from "../AskConversations.svelte";
  import AskComposer from "./AskComposer.svelte";
  import AskKeptNotice from "./AskKeptNotice.svelte";
  import AskLines from "./AskLines.svelte";
  import AskSubjectNote from "./AskSubjectNote.svelte";
  import { deleteAllConversations } from "./askKept";
  import type { AskOpeners } from "./askOpen";

  // Ask Hortiplanner beside the page on a desk, over it on a tablet and filling a phone's screen. The page underneath
  // stays as it was. The full page shows the same conversation.
  let {
    me,
    session,
    openers,
    onFullPage,
  }: {
    me: { id: string; isOwner?: boolean };
    session: AskSession;
    openers: AskOpeners;
    onFullPage: () => void;
  } = $props();

  const desktop = matchMedia(wideEnoughForLayouts);
  let docked = $state(desktop.matches);
  let heading = $state<HTMLHeadingElement>();
  let box = $state<HTMLTextAreaElement | null>(null);
  let history = $state(false);
  let keepDestinationFocus = false;
  let presented = false;

  onMount(() => {
    const previous = document.activeElement;
    const changed = () => (docked = desktop.matches);
    desktop.addEventListener("change", changed);

    return () => {
      desktop.removeEventListener("change", changed);
      void tick().then(() => {
        // Closed while working on the page beside it, the panel leaves the focus there.
        if (keepDestinationFocus || document.activeElement !== document.body)
          return;
        const fallback = document.querySelector<HTMLElement>(".topbar-ask");
        const target =
          previous instanceof HTMLElement &&
          previous !== document.body &&
          previous.isConnected
            ? previous
            : fallback;
        target?.focus({ preventScroll: true });
        if (document.activeElement !== target)
          fallback?.focus({ preventScroll: true });
      });
    };
  });

  function present(node: HTMLElement) {
    const modal = node instanceof HTMLDialogElement ? node : null;
    void tick().then(() => {
      if (!node.isConnected) return;
      modal?.showModal();
      // Beside the page as the app opens, it mustn't take the focus from a box someone is about to scan into.
      const takesFocus = modal || presented || askPanel.justOpened;
      presented = true;
      askPanel.justOpened = false;
      if (!takesFocus) return;
      const target = matchMedia("(pointer: fine)").matches
        ? (box ?? heading)
        : heading;
      target?.focus({ preventScroll: true });
    });

    return { destroy: () => modal?.close() };
  }

  function openFullPage() {
    keepDestinationFocus = true;
    onFullPage();
  }

  async function returnToAsking() {
    history = false;
    await tick();
    const target = matchMedia("(pointer: fine)").matches
      ? (box ?? heading)
      : heading;
    target?.focus({ preventScroll: true });
  }

  function openedRecord() {
    if (!docked) closeAskPanel();
  }
</script>

{#snippet panel()}
  <header class="ask-panel-header">
    <h2 id="ask-panel-title" tabindex="-1" bind:this={heading}>
      <Sparkles size={22} aria-hidden="true" /> Ask Hortiplanner
    </h2>
    <div class="ask-panel-actions">
      <button
        class="link-button"
        aria-label="New conversation"
        title="New conversation"
        disabled={session.busy}
        onclick={async () => {
          session.startAgain();
          await returnToAsking();
        }}
      >
        <Plus size={16} aria-hidden="true" /><span>New</span>
      </button>
      {#if session.saving}
        <button
          class="link-button"
          aria-label="Your conversations"
          title="Your conversations"
          aria-expanded={history}
          onclick={() => {
            if (history) {
              void returnToAsking();
            } else {
              history = true;
              void session.loadList();
            }
          }}
        >
          <History size={16} aria-hidden="true" /><span>Conversations</span>
        </button>
      {/if}
      <button
        class="link-button"
        aria-label="Open full page"
        title="Open full page"
        onclick={openFullPage}
      >
        <ArrowUpRight size={16} aria-hidden="true" /><span>Full page</span>
      </button>
      <button
        class="icon-button"
        aria-label="Close Ask Hortiplanner"
        title="Close Ask Hortiplanner"
        onclick={closeAskPanel}
      >
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  </header>

  <div class="ask-panel-scroll" data-ask-scroll>
    {#if history}
      <section class="stack" aria-labelledby="ask-panel-history">
        <div class="title-row">
          <h3 id="ask-panel-history">Your conversations</h3>
          <button class="link-button" onclick={returnToAsking}>
            <ArrowLeft size={16} aria-hidden="true" />Back to asking
          </button>
        </div>
        <AskConversations
          conversations={session.conversations}
          current={session.conversationId}
          loaded={session.listLoaded}
          onOpen={async (id) => {
            if (await session.openConversation(id)) await returnToAsking();
          }}
          onDeleteAll={async () => {
            await deleteAllConversations(session);
          }}
          busy={session.busy}
        />
      </section>
    {:else}
      {#if !session.lines.length}
        <div class="ask-panel-empty">
          <p>{helpCopy.ask.panelIntro}</p>
          {#if !session.saving}
            <p>{helpCopy.ask.notKept}</p>
          {/if}
          <AskSubjectNote {me} {session} {openers} />
          <div class="ask-suggestions">
            {#each suggestionsFor(session.subject) as suggestion (suggestion)}
              <button class="secondary" onclick={() => session.ask(suggestion)}
                >{suggestion}</button
              >
            {/each}
          </div>
        </div>
      {/if}
      <AskLines {session} {openers} compact onOpened={openedRecord} />
      {#if session.lines.length}
        <AskSubjectNote {me} {session} {openers} />
      {/if}
    {/if}
    {#if session.problem}
      <p class="problem" role="alert">{session.problem}</p>
    {/if}
    {#if session.saving && !history}
      <AskKeptNotice {me} onMore={openFullPage} />
    {/if}
  </div>
  {#if !history}
    <div class="ask-panel-footer">
      <AskComposer {session} bind:box />
    </div>
  {/if}
{/snippet}

{#if docked}
  <aside
    id="ask-panel"
    class="ask-panel"
    aria-labelledby="ask-panel-title"
    use:present
  >
    {@render panel()}
  </aside>
{:else}
  <dialog
    id="ask-panel"
    class="ask-panel"
    aria-labelledby="ask-panel-title"
    use:present
    closedby="any"
    oncancel={(event) => {
      event.preventDefault();
      closeAskPanel();
    }}
    onclose={(event) => {
      if (event.currentTarget.isConnected) closeAskPanel();
    }}
  >
    {@render panel()}
  </dialog>
{/if}
