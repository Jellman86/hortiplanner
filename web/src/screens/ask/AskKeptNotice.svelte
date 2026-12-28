<script lang="ts">
  import { i18n } from "../../lib/i18n";
  import { dismissKeptNotice, keptNoticeSeen } from "./askKept";

  // Says once, on the page or in the panel, whichever a person opens first, that their conversations are kept.
  let {
    me,
    onMore,
    moreOnPhonesOnly = false,
  }: {
    me: { id: string };
    /** Shows what is sent and what is kept. */
    onMore: () => void;
    /** Whether that's already in view on a desk. */
    moreOnPhonesOnly?: boolean;
  } = $props();

  // svelte-ignore state_referenced_locally
  let seen = $state(keptNoticeSeen(me.id));

  function understood() {
    dismissKeptNotice(me.id);
    seen = true;
  }
</script>

{#if !seen}
  <div class="card stack tight ask-notice">
    <p>
      {i18n.m.ask.keptNoticeBody}
    </p>
    <div class="row">
      <button onclick={understood}>{i18n.m.ask.keptNoticeUnderstand}</button>
      <button
        class="secondary"
        class:mobile-only={moreOnPhonesOnly}
        onclick={() => {
          understood();
          onMore();
        }}
      >
        {i18n.m.ask.whatIsSentAndKept}
      </button>
    </div>
  </div>
{/if}
