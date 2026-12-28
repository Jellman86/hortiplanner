<script lang="ts">
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import { i18n } from "../lib/i18n";

  let {
    message,
    onRetry,
  }: {
    message: string;
    onRetry: () => void;
  } = $props();
</script>

<div class="card problem stack tight" role="alert">
  <p>{message}</p>
  <button type="button" class="secondary" onclick={onRetry}>
    <RefreshCw size={16} aria-hidden="true" />
    {i18n.m.common.tryAgain}
  </button>
</div>
