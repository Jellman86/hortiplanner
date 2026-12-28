<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { i18n, UK_TIME_ZONE } from "../lib/i18n";
  import type { Schemas } from "../lib/types";

  // This person's own kept conversations, newest first, to open again. Nobody else's are ever listed.
  let {
    conversations,
    current = null,
    loaded,
    onOpen,
    onDeleteAll,
    busy = false,
  }: {
    conversations: Schemas["ConversationSummary"][];
    /** The one open now, marked in the list. */
    current?: string | null;
    loaded: boolean;
    onOpen: (id: string) => void;
    onDeleteAll: () => void;
    /** An answer is on its way, so nothing changes conversation until it has come. */
    busy?: boolean;
  } = $props();

  function lastAdded(at: string) {
    const when = new Date(at);
    return when.toLocaleDateString(i18n.bcp47, {
      timeZone: UK_TIME_ZONE,
      day: "numeric",
      month: "long",
      year:
        when.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    });
  }
</script>

{#if !loaded}
  <p class="muted">{i18n.m.ask.conversationsLoading}</p>
{:else if conversations.length === 0}
  <p class="note-empty muted">
    {i18n.m.ask.conversationsEmpty}
  </p>
{:else}
  <ul class="ask-conversation-list">
    {#each conversations as conversation (conversation.id)}
      <li>
        <button
          class="ask-conversation-row"
          aria-current={conversation.id === current ? "true" : undefined}
          disabled={busy}
          onclick={() => onOpen(conversation.id)}
        >
          <strong>{conversation.title}</strong>
          {#if conversation.aboutLabel}
            <span class="pill">
              {i18n.t(i18n.m.ask.aboutPill, { label: conversation.aboutLabel })}
            </span>
          {/if}
          <span class="muted">
            {i18n.t(i18n.m.ask.lastAddedOn, {
              date: lastAdded(conversation.updatedAt),
            })}
          </span>
        </button>
      </li>
    {/each}
  </ul>
  {#if conversations.length > 0}
    <button
      class="link-button danger-link"
      onclick={onDeleteAll}
      disabled={busy}
    >
      <Trash2 size={16} aria-hidden="true" />
      {i18n.m.ask.deleteAllConversations}
    </button>
  {/if}
{/if}
