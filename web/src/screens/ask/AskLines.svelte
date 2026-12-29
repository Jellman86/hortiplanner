<script lang="ts">
  import { tick } from "svelte";
  import type { AskSession } from "../../lib/askSession.svelte";
  import { dollars, type AskSource } from "../../lib/assistant.svelte";
  import { i18n } from "../../lib/i18n";
  import AskAnswer from "./AskAnswer.svelte";
  import {
    canOpenSource,
    openRecord,
    openSource,
    type AskOpeners,
  } from "./askOpen";

  // The questions and answers so far, the same in the panel and on the Ask page.
  let {
    session,
    openers,
    onOpened,
    compact = false,
    sourcesOnPhonesOnly = false,
  }: {
    session: AskSession;
    openers: AskOpeners;
    /** Called after a record in an answer is opened. */
    onOpened?: () => void;
    /** Whether the records an answer looked at are listed elsewhere on a desk. */
    sourcesOnPhonesOnly?: boolean;
    compact?: boolean;
  } = $props();

  let list = $state<HTMLOListElement | null>(null);
  let settled = false;

  // The newest line comes into view: at once when the conversation is first shown, and smoothly after that.
  $effect(() => {
    void session.lines.length;
    void session.busy;
    const behavior = settled ? "smooth" : "auto";
    settled = true;
    void tick().then(() => {
      const scroller = compact ? list?.closest("[data-ask-scroll]") : null;

      if (scroller) {
        // The question stays in view above its answer, unless it's so long it would hide it.
        const newest = list?.lastElementChild;
        const question = newest?.previousElementSibling;
        const first =
          newest?.classList.contains("assistant") &&
          question &&
          question.clientHeight < scroller.clientHeight / 3
            ? question
            : newest;
        if (first) {
          const top =
            first.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top;
          scroller.scrollTo({ top: scroller.scrollTop + top - 14, behavior });
        }
      } else if (session.lines.length > 0) {
        list?.lastElementChild?.scrollIntoView({ block: "end", behavior });
      }
    });
  });

  function opened(open: () => boolean | void) {
    if (open() !== false) {
      onOpened?.();
    }
  }
</script>

<ol class="ask-lines" bind:this={list} aria-live="polite">
  {#each session.lines as line, index (index)}
    <li class="ask-line {line.role}">
      {#if line.role === "user"}
        <p class="ask-question">{line.text}</p>
        {#if line.askedFrom}
          <p class="muted ask-asked-from">
            {i18n.t(i18n.m.ask.lines.askedFrom, { page: line.askedFrom })}
          </p>
        {/if}
        {#if line.photoCount && !line.photos?.length}
          <p class="muted">
            {i18n.plural(i18n.m.ask.lines.sentPhotos, line.photoCount)}
          </p>
        {/if}
        {#if line.photos?.length}
          <div class="ask-photos">
            {#each line.photos as photo, photoIndex (photoIndex)}
              <img src={photo} alt={i18n.m.ask.lines.sentPhotoAlt} />
            {/each}
          </div>
        {/if}
      {:else}
        <div class="ask-answer card">
          <AskAnswer
            text={line.text}
            onOpen={(record) => opened(() => openRecord(openers, record))}
          />
          {#if line.sources?.length}
            <div class="ask-looked" class:mobile-only={sourcesOnPhonesOnly}>
              <span class="muted">{i18n.m.ask.lines.itLookedAt}</span>
              {@render sourceList(line.sources)}
            </div>
          {/if}
          {#if line.cost != null}
            <span class="muted ask-cost">
              {i18n.t(i18n.m.ask.lines.answerCost, {
                cost: dollars(line.cost),
              })}
            </span>
          {/if}
        </div>
      {/if}
    </li>
  {/each}
  {#if session.busy}
    <li class="ask-line assistant">
      <p class="ask-answer card muted" role="status">
        {i18n.m.ask.lines.lookingThroughRecords}
      </p>
    </li>
  {/if}
</ol>

{#snippet sourceList(sources: AskSource[])}
  <ul class="ask-sources">
    {#each sources as source (`${source.kind}/${source.key}`)}
      <li>
        {#if canOpenSource(openers, source)}
          <button
            class="pill-button"
            onclick={() => opened(() => openSource(openers, source))}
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
