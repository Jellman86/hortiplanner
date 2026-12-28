<script lang="ts">
  import type { AskSession } from "../../lib/askSession.svelte";
  import { assistant } from "../../lib/assistant.svelte";
  import { isOn } from "../../lib/features.svelte";
  import { i18n } from "../../lib/i18n";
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
      ? i18n.t(i18n.m.ask.subjectPhotoSent, {
          subject: subject.subject ?? subject.title,
        })
      : i18n.t(i18n.m.ask.subjectSent, { title: subject.title })}
  </p>
{/if}
{#if needsFinances}
  <div class="card notice stack tight">
    <p>
      {i18n.m.ask.financesOffNotice}
    </p>
    {#if me.isOwner && openers.onOpenSettings}
      <div>
        <button
          type="button"
          class="secondary"
          onclick={() => openers.onOpenSettings?.("assistant")}
        >
          {i18n.m.ask.openSettingsButton}
        </button>
      </div>
    {/if}
  </div>
{/if}
