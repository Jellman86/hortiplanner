<script lang="ts">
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
      Hortiplanner now keeps your conversations so you can come back to them.
      Only you can open them, and you can delete them whenever you like.
    </p>
    <div class="row">
      <button onclick={understood}>I understand</button>
      <button
        class="secondary"
        class:mobile-only={moreOnPhonesOnly}
        onclick={() => {
          understood();
          onMore();
        }}
      >
        What is sent and what is kept
      </button>
    </div>
  </div>
{/if}
