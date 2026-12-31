<script lang="ts">
  import type Plus from "@lucide/svelte/icons/plus";

  type IconComponent = typeof Plus;

  let {
    icon: Icon,
    title,
    body = "",
    actionLabel = "",
    actionIcon: ActionIcon,
    actionDisabled = false,
    onAction,
  }: {
    icon: IconComponent;
    title: string;
    body?: string;
    actionLabel?: string;
    actionIcon?: IconComponent;
    actionDisabled?: boolean;
    onAction?: () => void;
  } = $props();
</script>

<section class="card empty-state">
  <span class="empty-state-icon" aria-hidden="true">
    <Icon size={22} />
  </span>
  <div class="empty-state-copy">
    <p class="empty-state-title">{title}</p>
    {#if body}
      <p class="muted empty-state-body">{body}</p>
    {/if}
  </div>
  {#if actionLabel && onAction}
    <div class="empty-state-action">
      <button
        type="button"
        class="secondary"
        disabled={actionDisabled}
        onclick={onAction}
      >
        {#if ActionIcon}
          <ActionIcon size={16} aria-hidden="true" />
        {/if}
        {actionLabel}
      </button>
    </div>
  {/if}
</section>

<style>
  .empty-state {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 0.7rem 0.9rem;
    width: 100%;
    max-width: min(100%, var(--page-focused));
    padding: 1.15rem var(--card-pad);
    border-style: dashed;
    border-color: color-mix(in srgb, var(--border) 75%, var(--line));
    background: var(--surface-subtle);
  }

  .empty-state-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.6rem;
    height: 2.6rem;
    border: 1px solid var(--line);
    border-radius: 0.65rem;
    background: var(--surface);
    color: var(--primary);
  }

  .empty-state-copy {
    display: grid;
    gap: 0.35rem;
    min-width: 0;
  }

  .empty-state-title,
  .empty-state-body {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .empty-state-title {
    color: var(--text);
    font-weight: 600;
  }

  .empty-state-action {
    grid-column: 2;
  }

  /* On a phone the button runs beneath the picture as well, so its words stay on one line. */
  @media (max-width: 639.98px) {
    .empty-state-action {
      grid-column: 1 / -1;
    }

    .empty-state-action > button {
      width: 100%;
    }
  }

  @container page (max-width: 17em) {
    .empty-state {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
