<script lang="ts">
  import { onMount, tick } from "svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import History from "@lucide/svelte/icons/history";
  import Plus from "@lucide/svelte/icons/plus";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import X from "@lucide/svelte/icons/x";
  import { closeAskPanel } from "../../lib/askPanel.svelte";
  import { suggestionsFor, type AskSession } from "../../lib/askSession.svelte";
  import { wideEnoughForLayouts } from "../../lib/productionLayout";
  import AskConversations from "../AskConversations.svelte";
  import AskComposer from "./AskComposer.svelte";
  import AskLines from "./AskLines.svelte";
  import { deleteAllConversations } from "./askKept";
  import type { AskOpeners } from "./askOpen";

  let {
    session,
    openers,
    onFullPage,
  }: {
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

  onMount(() => {
    const previous = document.activeElement;
    const changed = () => (docked = desktop.matches);
    desktop.addEventListener("change", changed);

    return () => {
      desktop.removeEventListener("change", changed);
      void tick().then(() => {
        if (keepDestinationFocus) return;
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
      const target = matchMedia("(pointer: fine)").matches
        ? (box ?? heading)
        : heading;
      target?.focus({ preventScroll: true });
    });

    return { destroy: () => modal?.close() };
  }

  function openedRecord() {
    if (!docked) closeAskPanel();
  }
</script>

{#snippet panel()}
  <header class="ask-panel-header">
    <div class="ask-panel-title">
      <h2 id="ask-panel-title" tabindex="-1" bind:this={heading}>
        <Sparkles size={22} aria-hidden="true" /> Ask Hortiplanner
      </h2>
      <button
        class="icon-button"
        aria-label="Close Ask Hortiplanner"
        onclick={closeAskPanel}
      >
        <X size={22} aria-hidden="true" />
      </button>
    </div>
    <div class="ask-panel-actions">
      <button
        class="link-button"
        disabled={session.busy}
        onclick={async () => {
          session.startAgain();
          history = false;
          await tick();
          (matchMedia("(pointer: fine)").matches ? box : heading)?.focus({
            preventScroll: true,
          });
        }}><Plus size={16} aria-hidden="true" />New conversation</button
      >
      {#if session.saving}
        <button
          class="link-button"
          aria-expanded={history}
          onclick={() => {
            history = !history;
            if (history) void session.loadList();
          }}><History size={16} aria-hidden="true" />Your conversations</button
        >
      {/if}
      <button
        class="link-button"
        onclick={() => {
          keepDestinationFocus = true;
          onFullPage();
        }}><ArrowUpRight size={16} aria-hidden="true" />Open full page</button
      >
    </div>
  </header>

  <div class="ask-panel-scroll" data-ask-scroll>
    {#if history}
      <section class="stack" aria-labelledby="ask-panel-history">
        <h3 id="ask-panel-history">Your conversations</h3>
        <button class="link-button" onclick={() => (history = false)}>
          <ArrowLeft size={16} aria-hidden="true" />Back to asking
        </button>
        <AskConversations
          conversations={session.conversations}
          current={session.conversationId}
          loaded={session.listLoaded}
          onOpen={async (id) => {
            if (await session.openConversation(id)) history = false;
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
          <p>
            Ask about plants or the nursery’s records. Hortiplanner reads the
            records and leaves them as they are.
          </p>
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
    {/if}
    {#if session.problem}
      <p class="problem" role="alert">{session.problem}</p>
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
