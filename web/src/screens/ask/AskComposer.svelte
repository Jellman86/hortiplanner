<script lang="ts">
  import Camera from "@lucide/svelte/icons/camera";
  import SendHorizontal from "@lucide/svelte/icons/send-horizontal";
  import X from "@lucide/svelte/icons/x";
  import { mostPhotos, type AskSession } from "../../lib/askSession.svelte";
  import { assistant } from "../../lib/assistant.svelte";
  import { shrinkPhoto } from "../../lib/photo";

  // The question box, what the question is about, and photos to send with it.
  let {
    session,
    box = $bindable(null),
  }: {
    session: AskSession;
    box?: HTMLTextAreaElement | null;
  } = $props();

  const finePointer = matchMedia("(pointer: fine)").matches;

  async function ask() {
    await session.ask();

    // On a phone, focusing would bring the keyboard back over the answer.
    if (finePointer) {
      box?.focus();
    }
  }

  async function addPhoto(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])].slice(
      0,
      mostPhotos - session.photos.length,
    );
    input.value = "";

    for (const file of files) {
      const shrunk = await shrinkPhoto(file, 1600);
      session.photos = [
        ...session.photos,
        await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(shrunk);
        }),
      ];
    }
  }
</script>

<form
  class="ask-composer"
  onsubmit={(event) => {
    event.preventDefault();
    void ask();
  }}
>
  {#if session.subject}
    {@const subject = session.subject}
    <p class="ask-context">
      {#if subject.photoUrl}
        <img
          class="ask-context-photo"
          src={subject.photoUrl}
          alt="Sent with your question"
        />
      {/if}
      <span class="pill">About {subject.title}</span>
      <button
        type="button"
        class="icon-button"
        aria-label="Stop asking about {subject.title}"
        onclick={() => session.removeSubject()}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </p>
  {/if}
  {#if session.photos.length > 0}
    <div class="ask-photos">
      {#each session.photos as photo, index (index)}
        <span class="ask-photo">
          <img src={photo} alt="To send with the question" />
          <button
            type="button"
            class="icon-button"
            aria-label="Remove this photo"
            onclick={() =>
              (session.photos = session.photos.filter(
                (_, other) => other !== index,
              ))}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </span>
      {/each}
    </div>
  {/if}
  <div class="ask-input">
    {#if assistant.readsImages && session.photos.length < mostPhotos}
      <label class="icon-button ask-camera" title="Add a photo">
        <Camera size={22} aria-hidden="true" />
        <input
          class="visually-hidden"
          aria-label="Add a photo"
          type="file"
          accept="image/*"
          multiple
          onchange={addPhoto}
        />
      </label>
    {/if}
    <label class="grow">
      <span class="visually-hidden">Your question</span>
      <textarea
        bind:this={box}
        bind:value={session.question}
        rows="2"
        maxlength="4000"
        placeholder={session.photos.length > 0 || session.subject?.photoUrl
          ? "What would you like to know about the photo?"
          : "Ask about plants or the nursery…"}
        onkeydown={(event) => {
          // On a desk Enter asks; on a phone it starts a new line, and the button asks.
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing &&
            finePointer
          ) {
            event.preventDefault();
            void ask();
          }
        }}></textarea>
    </label>
    <button
      type="submit"
      class="ask-send"
      disabled={session.busy || !session.question.trim()}
      aria-label="Ask"
    >
      <SendHorizontal size={22} aria-hidden="true" />
    </button>
  </div>
</form>
