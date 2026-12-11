<script lang="ts">
  import {
    readRecord,
    renderAnswer,
    type AskRecord,
  } from "../../lib/askMarkdown";

  // An answer, as Markdown made safe: links to records are buttons that open them.
  let { text, onOpen }: { text: string; onOpen: (record: AskRecord) => void } =
    $props();

  const html = $derived(renderAnswer(text));

  function clicked(event: MouseEvent) {
    const button =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-record]")
        : null;
    const record = button && readRecord(button.dataset.record ?? "");

    if (record) {
      onOpen(record);
    }
  }
</script>

<!-- The buttons inside are real buttons, so a keyboard reaches them; this only listens for their clicks. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ask-markdown" onclick={clicked}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitised by renderAnswer, which shows any HTML as text -->
  {@html html}
</div>
