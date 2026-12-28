<script lang="ts">
  import CameraIcon from "@lucide/svelte/icons/camera";
  import CameraOff from "@lucide/svelte/icons/camera-off";
  import Keyboard from "@lucide/svelte/icons/keyboard";
  import jsQR from "jsqr";
  import { onMount, tick } from "svelte";
  import { cameraProblem } from "../../lib/camera";
  import { i18n } from "../../lib/i18n";
  import { focusHeading } from "../../lib/steps";
  import FindTray from "./FindTray.svelte";
  import LabelCodeForm from "./LabelCodeForm.svelte";

  // Either reads one label and stops, or keeps reading one after another inside another screen. On its own screen a
  // camera that won't start gives way to typing the code or searching. Inside another screen those are already there.
  let {
    onScan,
    onCancel,
    continuous = false,
  }: {
    onScan: (code: string) => void;
    onCancel: () => void;
    continuous?: boolean;
  } = $props();

  const samePause = 2500;
  let lastCode = "";
  let lastAt = 0;

  let video = $state<HTMLVideoElement | null>(null);
  let problem = $state("");
  let starting = $state(false);
  let failures = $state(0);
  // Chosen instead of the camera, when a label is too dirty or faded to read.
  let typing = $state(false);

  let stream: MediaStream | null = null;
  let frame = 0;
  let finished = false;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  function look() {
    if (finished || !video || !context) {
      return;
    }

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(image.data, image.width, image.height);

      if (code?.data && !continuous) {
        finished = true;
        onScan(code.data);
        return;
      }

      // The same label held in view is read once, not over and over.
      if (
        code?.data &&
        (code.data !== lastCode || Date.now() - lastAt > samePause)
      ) {
        lastCode = code.data;
        lastAt = Date.now();
        onScan(code.data);
      }
    }

    frame = requestAnimationFrame(look);
  }

  function release() {
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  async function start() {
    if (starting) {
      return;
    }

    const again = failures > 0;
    starting = true;

    try {
      const opened = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      if (finished) {
        opened.getTracks().forEach((track) => track.stop());
        return;
      }

      // Someone who chose to type while it was starting doesn't want it on behind the box.
      if (typing) {
        opened.getTracks().forEach((track) => track.stop());
        return;
      }

      stream = opened;
      // The picture comes back in place of the other ways in, once there is one to show.
      problem = "";
      await tick();

      if (video) {
        video.srcObject = opened;
        await video.play();
        look();
      }

      if (again) {
        void focusHeading();
      }
    } catch (error) {
      release();

      if (!finished && !typing) {
        failures += 1;
        problem = continuous
          ? i18n.m.home.camera.continuousUnavailable
          : cameraProblem(error);
      }
    } finally {
      starting = false;
    }
  }

  function typeInstead() {
    release();
    typing = true;
    void focusHeading();
  }

  async function useCamera() {
    typing = false;
    void focusHeading();
    await start();
  }

  onMount(() => {
    void start();

    return () => {
      finished = true;
      release();
    };
  });
</script>

{#snippet otherWaysIn()}
  <div class="card home-lookup">
    <LabelCodeForm onOpen={onScan} />
    <hr class="home-lookup-rule" />
    <FindTray onOpen={onScan} />
  </div>
{/snippet}

{#if continuous}
  <div class="stack">
    <!-- playsinline stops iPhones taking the video full screen. -->
    <video bind:this={video} class="camera" playsinline muted></video>
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    <button class="secondary" onclick={onCancel}>
      {i18n.m.home.camera.stopCamera}
    </button>
  </div>
{:else}
  <main>
    <h1>
      {problem || typing
        ? i18n.m.home.camera.fallbackHeading
        : i18n.m.home.camera.scanHeading}
    </h1>
    {#if problem}
      <!-- Drawn afresh each time it fails, so trying again and failing again is said. -->
      {#key failures}
        <div class="card notice camera-trouble" role="alert">
          <strong>
            <CameraOff size={20} aria-hidden="true" />
            {failures > 1
              ? i18n.m.home.camera.stillUnavailable
              : i18n.m.home.camera.unavailable}
          </strong>
          <span>{problem}</span>
        </div>
      {/key}
      {@render otherWaysIn()}
      <button
        type="button"
        class="secondary"
        aria-disabled={starting}
        onclick={() => void start()}
      >
        <CameraIcon size={20} aria-hidden="true" />
        {starting
          ? i18n.m.home.camera.startingCamera
          : i18n.m.home.camera.tryCameraAgain}
      </button>
    {:else if typing}
      {@render otherWaysIn()}
      <button type="button" class="secondary" onclick={() => void useCamera()}>
        <CameraIcon size={20} aria-hidden="true" />
        {i18n.m.home.camera.useTheCamera}
      </button>
    {:else}
      <video bind:this={video} class="camera" playsinline muted></video>
      <p class="muted">
        {i18n.m.home.camera.instructions}
      </p>
      <button type="button" class="secondary" onclick={typeInstead}>
        <Keyboard size={20} aria-hidden="true" />
        {i18n.m.home.camera.typeInstead}
      </button>
    {/if}
    <button class="back" onclick={onCancel}>{i18n.m.common.back}</button>
  </main>
{/if}

<style>
  .camera-trouble {
    display: grid;
    gap: 0.35rem;
  }

  .camera-trouble strong {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .camera-trouble strong :global(svg) {
    flex: none;
  }
</style>
