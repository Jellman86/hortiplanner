# Ask Hortiplanner as a chat panel

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

Asking a question today takes you away from what you were asking about: the top bar's **Ask Hortiplanner** and every "Ask about this…" button open a separate page. The owner wants the familiar pattern from other apps: press a button and a chat window opens over the page you're on, already knowing where you are and what you're looking at, with replies that read well.

The owner left the design to us ("this has already been done a thousand times, do it the best way"). The calls below are ours.

## What exists

- `web/src/screens/Ask.svelte` is the whole Ask page: the conversation, the composer with photos, kept conversations (`AskConversations.svelte`), spend and suggested questions. `Home.svelte` shows it as `view.name === "ask"`.
- `AskAbout` (`web/src/lib/assistant.svelte.ts`) already names a subject: a tray, plant, place, photo, seed stock, lifecycle, batch, purchase, supplier, or money/figures. The server (`AssistantEndpoints`, `AskRequest.About`) looks the subject up and gives it to the model first. `AskAboutButton.svelte` offers "Ask about this …" on many screens.
- Answers are plain paragraphs and lists (`answerBlocks`), and the prompt asks for "short paragraphs or a short list". Answers are not streamed.

## What it does

### The panel

- A single **Ask Hortiplanner** panel, mounted once in `Home.svelte`, so it lives across every screen and keeps its conversation as you move around.
- **Opening it:** the existing top bar **Ask Hortiplanner** button, the phone's equivalent entry, a keyboard shortcut (Ctrl/⌘ + J), and every "Ask about this…" button. They now open the panel with that subject instead of going to another page.
- **On a computer** (window at least 1,100 pixels wide): it docks on the right, about 420 pixels wide, and the page narrows beside it so the page stays usable. **Narrower windows and tablets:** it slides over the page from the right with a light backdrop. **On a phone:** it fills the screen, with a clear **Close** button that returns you exactly where you were (scroll position and any half-filled form intact, because the page underneath is never unmounted).
- Whether it's open is remembered on the device. Esc closes it. Focus moves into it on opening and back to the opening button on closing. It's a labelled region (docked) or dialog (overlay and phone) for screen readers.
- The panel header has **New conversation**, **Your conversations** (the list, opening one into the panel) and **Open full page**. The full Ask page stays for reading back through conversations, spend and settings.

### Knowing where you are

- Each screen states what it is showing, through a small shared page context: the page's name (such as "Production", "Seed store", "Tray C000012") and, where there is one, its subject as an `AskAbout`. On list screens it also gives a short plain description of the filters and search in force (such as "Filtered to on plant health hold, in Greenhouse 2, searching 'salvia'"). It gives the description, never the rows: the assistant looks up rows with its tools.
- A chip above the composer shows what the next question is about ("About Tray C000012"), following you as you move. It can be removed for one question with its × button. Each question in the conversation keeps a small note of where it was asked from.
- The "Ask about this…" buttons set the subject explicitly. This includes photos, which are still sent only when they are small enough, as today.
- **Server:** `AskRequest` gains `Page` and `Showing`, both optional plain strings. Page is at most 80 characters and Showing at most 400. Longer text is refused with 400. The model is told, as data: "The person is on the {Page} screen{, showing: {Showing}}." The existing rule that record text is data and never instructions covers these too. `About` is unchanged.

### Replies that read well

- Answers are rendered from Markdown: headings, bold and italic, ordered, unordered and nested lists, tables, inline code and links. The Markdown is sanitised: no raw HTML, and only these link types are kept:
  - in-app links the assistant is told about (`tray:C000012`, `plant:<id>`, `place:<id>`, `seed:<id>`);
  - https links.
- Tray codes written plainly (`C` followed by six digits) also become buttons. In-app links open the record. On a computer the panel stays open beside it; on a phone the sheet closes first.
- The prompt changes from "short paragraphs or a short list" to: answer briefly; use Markdown; use a table when comparing several trays or plants; use bold for the key figure; link records as `[C000012](tray:C000012)`.
- While waiting, the panel shows the answer is coming ("Looking through the records…"), as now.

## Decisions

- **One panel in the shell, not a page.** It's the only way to keep the page underneath, which was the complaint.
- **Docked on a computer, overlay on tablets, full screen on phones.** This matches the widely used pattern (sidebars in desk apps, sheets on phones), and it reuses the 1,100 pixel threshold Production layouts already use (`wideEnoughForLayouts`).
- **Describe filters, never send rows.** It's cheap, it can't leak more than the person's own tools could fetch, and the model can always look up the rows.
- **Markdown through a pinned, well-known parser plus sanitiser,** rather than hand-rolling a parser. The existing `answerBlocks` goes once nothing uses it.
- **No streaming in this change.** Answers come from a tool-calling loop. Streaming is a separate piece of work.

## Not doing

- Streaming answers.
- Letting the assistant change records.
- Sending screenshots or the rows on screen.
- Changing who can ask, spend limits or conversation keeping.

## Left to the builder

- Exactly which screens publish a filter description first. At least Production (lifecycles), Seed store, Places, Plants, Buying and Trays & bulk work. Every screen with a subject publishes it.
- The parser and sanitiser libraries, pinned to exact versions at least two weeks old, with the reason recorded in the PR.
- The exact look, within the existing design tokens, light and dark themes.

## Must update in the same change (AGENTS.md)

- `docs/usage/` (the Ask Hortiplanner guide) and `docs/spec.md`.
- `web/src/lib/helpCopy.ts`.
- Ask Hortiplanner's product map and prompt in `src/Hortiplanner.Api/Assistant/`.
- `README.md` if it describes Ask.
