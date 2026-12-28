<script lang="ts">
  import CameraIcon from "@lucide/svelte/icons/camera";
  import { tick } from "svelte";
  import { i18n } from "../../lib/i18n";
  import { tooltip } from "../../lib/tooltip.svelte";

  // Unified label scanning block used on Record work, Move, Move several and Plant health check.
  // On touch phones the camera button leads as the primary green action; on a desk the scan box leads.
  let {
    value = $bindable(""),
    input = $bindable(null),
    inputId = "scan-label-input",
    label,
    placeholder,
    touchPlaceholder,
    submitLabel,
    cameraPrimaryLabel,
    cameraSecondaryLabel,
    cameraTooltip = "",
    cameraAvailable = typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia),
    cameraFirst = typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(pointer: coarse)")?.matches),
    busy = false,
    submitDisabled = false,
    requireValue = true,
    emptyHint,
    onSubmit,
    onCamera,
  }: {
    value?: string;
    input?: HTMLInputElement | null;
    inputId?: string;
    label?: string;
    placeholder?: string;
    touchPlaceholder?: string;
    submitLabel?: string;
    cameraPrimaryLabel?: string;
    cameraSecondaryLabel?: string;
    cameraTooltip?: string;
    cameraAvailable?: boolean;
    cameraFirst?: boolean;
    busy?: boolean;
    submitDisabled?: boolean;
    requireValue?: boolean;
    emptyHint?: string;
    onSubmit: (code: string) => void;
    onCamera?: () => void;
  } = $props();

  const resolvedLabel = $derived(label ?? i18n.m.work.scan.label);
  const resolvedPlaceholder = $derived(
    placeholder ?? i18n.m.work.scan.placeholder,
  );
  const resolvedTouchPlaceholder = $derived(
    touchPlaceholder ?? i18n.m.work.scan.touchPlaceholder,
  );
  const resolvedSubmitLabel = $derived(
    submitLabel ?? i18n.m.work.scan.submitLabel,
  );
  const resolvedCameraPrimary = $derived(
    cameraPrimaryLabel ?? i18n.m.work.scan.cameraPrimaryLabel,
  );
  const resolvedCameraSecondary = $derived(
    cameraSecondaryLabel ?? i18n.m.work.scan.cameraSecondaryLabel,
  );
  const resolvedEmptyHint = $derived(emptyHint ?? i18n.m.work.scan.emptyHint);

  let blank = $state(false);
  const leadWithCamera = $derived(
    cameraFirst && cameraAvailable && Boolean(onCamera),
  );

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const code = value.trim();

    if (code) {
      blank = false;
      onSubmit(code);
      return;
    }

    if (!requireValue) {
      onSubmit("");
      return;
    }

    blank = false;
    input?.focus();
    await tick();
    blank = true;
  }
</script>

<div class="scan-block stack">
  {#if leadWithCamera && onCamera}
    <button
      type="button"
      class="scan-camera"
      disabled={busy}
      onclick={onCamera}
    >
      <CameraIcon size={22} aria-hidden="true" />
      {resolvedCameraPrimary}
    </button>
  {/if}

  <form
    class="scan-code-form"
    class:beside={leadWithCamera}
    onsubmit={handleSubmit}
  >
    <label for={inputId}>{resolvedLabel}</label>
    <input
      id={inputId}
      bind:this={input}
      bind:value
      oninput={() => (blank = false)}
      autocomplete="off"
      autocapitalize="characters"
      autocorrect="off"
      spellcheck="false"
      enterkeyhint="go"
      disabled={busy}
      placeholder={leadWithCamera
        ? resolvedTouchPlaceholder
        : resolvedPlaceholder}
      aria-invalid={blank || undefined}
      aria-describedby={blank ? `${inputId}-hint` : undefined}
    />
    {#if blank}
      <p id={`${inputId}-hint`} class="problem" role="alert">
        {resolvedEmptyHint}
      </p>
    {/if}
    <button
      type="submit"
      class:secondary={leadWithCamera}
      disabled={busy || submitDisabled}
    >
      {resolvedSubmitLabel}
    </button>
    {#if cameraAvailable && !leadWithCamera && onCamera}
      <button
        type="button"
        class="secondary"
        disabled={busy}
        use:tooltip={cameraTooltip}
        onclick={onCamera}
      >
        <CameraIcon size={18} aria-hidden="true" />
        {resolvedCameraSecondary}
      </button>
    {/if}
  </form>
</div>

<style>
  .scan-block {
    gap: 0.65rem;
  }

  .scan-code-form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .scan-code-form label,
  .scan-code-form input,
  .scan-code-form .problem {
    flex: 1 1 100%;
    min-width: 0;
  }

  .scan-code-form .problem {
    margin: 0;
    font-size: 0.92rem;
  }

  .scan-code-form > button {
    flex: 1 1 auto;
    width: auto;
  }

  .scan-code-form.beside input {
    flex: 1 1 9rem;
  }

  .scan-code-form.beside > button[type="submit"] {
    flex: 0 1 auto;
  }

  .scan-code-form.beside .problem {
    order: 1;
  }

  /* On desks, keep the scan input and its two action buttons on one tidy row up to ~36rem. */
  @media (min-width: 640px) {
    .scan-code-form:not(.beside) {
      max-width: 36rem;
    }

    .scan-code-form:not(.beside) input {
      flex: 1 1 11rem;
    }

    .scan-code-form:not(.beside) > button {
      flex: 0 0 auto;
    }

    .scan-code-form:not(.beside) .problem {
      order: 1;
    }
  }
</style>
