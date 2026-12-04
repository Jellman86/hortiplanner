<script lang="ts">
  import { supplierInitials } from "../../lib/purchases";

  let {
    supplierId,
    name,
    hasLogo = false,
    size = "md",
    cacheKey = 0,
  }: {
    supplierId: string;
    name: string;
    hasLogo?: boolean;
    size?: "sm" | "md" | "lg";
    cacheKey?: number;
  } = $props();

  let broken = $state(false);
  let lastSrc = "";

  const src = $derived(
    hasLogo
      ? `/api/suppliers/${supplierId}/logo${cacheKey ? `?v=${cacheKey}` : ""}`
      : "",
  );

  $effect(() => {
    if (src !== lastSrc) {
      lastSrc = src;
      broken = false;
    }
  });
</script>

<span
  class="supplier-badge size-{size}"
  class:has-image={hasLogo && !broken}
  aria-hidden="true"
>
  {#if hasLogo && !broken}
    <img {src} alt="" loading="lazy" onerror={() => (broken = true)} />
  {:else}
    <span>{supplierInitials(name)}</span>
  {/if}
</span>

<style>
  .supplier-badge {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--accent-surface);
    color: var(--primary);
    font-weight: 700;
    letter-spacing: 0.02em;
    user-select: none;
  }

  .supplier-badge.has-image {
    background: var(--surface);
  }

  .supplier-badge img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 2px;
  }

  .size-sm {
    width: 2rem;
    height: 2rem;
    font-size: 0.72rem;
  }

  .size-md {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 0.82rem;
  }

  .size-lg {
    width: 3.75rem;
    height: 3.75rem;
    border-radius: 0.75rem;
    font-size: 1.05rem;
  }
</style>
