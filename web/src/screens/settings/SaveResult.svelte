<script lang="ts">
  import { reveal } from "../../lib/reveal";

  // How a save went, said beside the button that did it and brought into view. Empty the words when a save starts, so
  // a second save with the same answer is brought into view again.
  let { problem = "", saved = "" }: { problem?: string; saved?: string } =
    $props();
</script>

{#if problem}
  <p class="problem" role="alert" use:reveal={problem}>{problem}</p>
{:else if saved}
  <p class="card done" role="status" use:reveal={saved}>{saved}</p>
{/if}
