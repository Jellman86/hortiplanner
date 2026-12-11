import type { AskSession } from "../../lib/askSession.svelte";

// Deleting kept conversations, asked about first the same way on the page and in the panel, and the notice that
// conversations are kept, shown until the person says they've read it.

/** Asks first, then deletes the conversation open. */
export async function deleteConversation(session: AskSession) {
  return (
    !session.busy &&
    !!session.conversationId &&
    confirm("Delete this conversation? It can't be brought back.") &&
    (await session.deleteThis())
  );
}

/** Asks first, then deletes every conversation. */
export async function deleteAllConversations(session: AskSession) {
  const count = session.conversations.length;
  return (
    !session.busy &&
    confirm(
      count === 1
        ? "Delete your conversation? It can't be brought back."
        : `Delete all your conversations? There are ${count}, and they can't be brought back.`,
    ) &&
    (await session.deleteAll())
  );
}

const noticeKey = (person: string) => `hortiplanner.ask.kept-notice.${person}`;

/** Whether this person has read that their conversations are kept. */
export function keptNoticeSeen(person: string): boolean {
  try {
    return localStorage.getItem(noticeKey(person)) === "seen";
  } catch {
    return false;
  }
}

export function dismissKeptNotice(person: string) {
  try {
    localStorage.setItem(noticeKey(person), "seen");
  } catch {
    // Without storage it shows again next time, which does no harm.
  }
}
