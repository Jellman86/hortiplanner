<script lang="ts">
  import type { AskSession } from "../../lib/askSession.svelte";
  import { assistant } from "../../lib/assistant.svelte";
  import { isOn } from "../../lib/features.svelte";
  import type { AskOpeners } from "./askOpen";

  // What goes with a question about the subject in view, and what the owner can turn on to ask about money.
  let {
    me,
    session,
    openers,
  }: {
    me: { isOwner?: boolean };
    session: AskSession;
    openers: AskOpeners;
  } = $props();

  const subject = $derived(session.subject);
  const needsFinances = $derived(
    !assistant.canAskBusinessData &&
      (subject?.kind === "money" ||
        subject?.kind === "purchase" ||
        (subject?.kind === "figures" && isOn("Costs"))),
  );
</script>

{#if subject && !needsFinances && session.lines.length === 0}
  <p class="muted">
    {subject.kind === "photo"
      ? `Hortiplanner sends this photo, and what it knows about ${subject.subject ?? subject.title}, with your question.`
      : `Hortiplanner sends what it knows about ${subject.title} with your question.`}
  </p>
{/if}
{#if needsFinances}
  <div class="card notice stack tight">
    <p>
      Sharing nursery finances and buying records with Ask Hortiplanner is
      turned off by default. Turn it on in settings to ask about Money ledgers,
      purchases, trade invoices, or batch costs.
    </p>
    {#if me.isOwner && openers.onOpenSettings}
      <div>
        <button
          type="button"
          class="secondary"
          onclick={() => openers.onOpenSettings?.("assistant")}
        >
          Open Ask Hortiplanner settings
        </button>
      </div>
    {/if}
  </div>
{/if}
