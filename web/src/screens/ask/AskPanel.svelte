<script lang="ts">
  import { onMount, tick } from "svelte";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import History from "@lucide/svelte/icons/history";
  import Plus from "@lucide/svelte/icons/plus";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import X from "@lucide/svelte/icons/x";
  import {
    askPanel,
    closeAskPanel,
    movedOnSinceOpening,
  } from "../../lib/askPanel.svelte";
  import { suggestionsFor, type AskSession } from "../../lib/askSession.svelte";
  import { helpCopy } from "../../lib/helpCopy";
  import { i18n } from "../../lib/i18n";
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
  const supportsFieldSizing =
    typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");
  let docked = $state(desktop.matches);
  let dialogEl = $state<HTMLDialogElement | null>(null);
  let viewportTop = $state<number | null>(null);
  let viewportHeight = $state<number | null>(null);
  let heading = $state<HTMLHeadingElement>();
  let box = $state<HTMLTextAreaElement | null>(null);
  let history = $state(false);
  let keepDestinationFocus = false;
  let presented = false;

  function syncViewport() {
    if (docked) {
      viewportTop = null;
      viewportHeight = null;
      return;
    }
    const seen = window.visualViewport;
    if (!seen) {
      viewportTop = null;
      viewportHeight = null;
      return;
    }
    viewportTop = Math.max(0, Math.round(seen.offsetTop));
    viewportHeight = Math.max(200, Math.round(seen.height));
  }

  function resizeBox(textarea: HTMLTextAreaElement) {
    if (supportsFieldSizing) return;
    textarea.style.height = "auto";
    const maxPx = Math.round(
      (window.visualViewport?.height ?? window.innerHeight) * 0.3,
    );
    textarea.style.height = `${Math.min(textarea.scrollHeight, Math.max(48, maxPx))}px`;
  }

  $effect(() => {
    const textarea = box;
    if (!textarea || supportsFieldSizing) return;
    const onInput = () => resizeBox(textarea);
    textarea.addEventListener("input", onInput);
    resizeBox(textarea);
    return () => {
      textarea.removeEventListener("input", onInput);
      textarea.style.height = "";
    };
  });

  $effect(() => {
    void session.question;
    if (box && !supportsFieldSizing) {
      resizeBox(box);
    }
  });

  onMount(() => {
    const previous = document.activeElement;
    const changed = () => {
      docked = desktop.matches;
      syncViewport();
    };
    desktop.addEventListener("change", changed);
    syncViewport();
    window.addEventListener("resize", syncViewport);
    // On iOS Safari, opening the virtual keyboard shrinks visualViewport instead of the layout viewport.
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);

    return () => {
      desktop.removeEventListener("change", changed);
      window.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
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
      // Beside the page, it mustn't take the focus from a box someone is about to scan into: not as the app opens, and
      // not when they went on to that box while the panel was loading.
      const takesFocus =
        modal || presented || (askPanel.justOpened && !movedOnSinceOpening());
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
      <Sparkles size={22} aria-hidden="true" />
      {i18n.m.ask.heading}
    </h2>
    <div class="ask-panel-actions">
      <button
        class="link-button ask-panel-new"
        aria-label={i18n.m.ask.newConversation}
        title={i18n.m.ask.newConversation}
        disabled={session.busy}
        onclick={async () => {
          session.startAgain();
          await returnToAsking();
        }}
      >
        <Plus size={16} aria-hidden="true" /><span>{i18n.m.ask.newShort}</span>
      </button>
      {#if session.saving}
        <button
          class="link-button"
          aria-label={i18n.m.ask.yourConversations}
          title={i18n.m.ask.yourConversations}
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
          <History size={16} aria-hidden="true" /><span>
            {i18n.m.ask.conversationsShort}
          </span>
        </button>
      {/if}
      <button
        class="link-button ask-panel-full"
        aria-label={i18n.m.ask.openFullPage}
        title={i18n.m.ask.openFullPage}
        onclick={openFullPage}
      >
        <ArrowUpRight size={16} aria-hidden="true" /><span>
          {i18n.m.ask.fullPageShort}
        </span>
      </button>
      <button
        class="icon-button"
        aria-label={i18n.m.ask.closePanel}
        title={i18n.m.ask.closePanel}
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
          <h3 id="ask-panel-history">{i18n.m.ask.yourConversations}</h3>
          <button class="link-button" onclick={returnToAsking}>
            <ArrowLeft size={16} aria-hidden="true" />{i18n.m.ask.backToAsking}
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
              <button class="secondary" onclick={() => session.ask(suggestion)}>
                {suggestion}
              </button>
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
    {#if history || !session.lines.length || !session.saving}
      <!-- What questions cost, and what is sent and kept, stay in reach on a phone, whose header has no room for this. -->
      <button class="link-button ask-panel-full-phone" onclick={openFullPage}>
        <ArrowUpRight size={16} aria-hidden="true" />{i18n.m.ask.openFullPage}
      </button>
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
    bind:this={dialogEl}
    style:top={viewportTop !== null ? `${viewportTop}px` : undefined}
    style:bottom={viewportHeight !== null ? "auto" : undefined}
    style:height={viewportHeight !== null ? `${viewportHeight}px` : undefined}
    use:present
    closedby="any"
    onclick={(event) => {
      if (event.target === dialogEl) closeAskPanel();
    }}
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
