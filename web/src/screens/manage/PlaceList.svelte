<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import FolderInput from "@lucide/svelte/icons/folder-input";
  import { api } from "../../api/client";
  import {
    mayContain,
    placeTrails,
    possibleParents,
    trailWords,
    type Place,
  } from "../../lib/places";
  import { attempt } from "../../lib/types";
  import { i18n } from "../../lib/i18n";

  let {
    places,
    entries,
    canManage,
    onMoved,
    cards = false,
    children,
  }: {
    places: Place[];
    entries: { place: Place; depth?: number }[];
    canManage: boolean;
    onMoved: () => Promise<void>;
    cards?: boolean;
    children: Snippet<[Place]>;
  } = $props();

  let source = $state<Place | null>(null);
  let reviewing = $state(false);
  let hover = $state("");
  let destination = $state("");
  let dialog = $state<HTMLDialogElement>()!;
  let list: HTMLUListElement;
  let problem = $state("");
  let message = $state("");
  let busy = $state(false);
  let touch: { x: number; y: number; id: number } | undefined;
  let suppressClick = false;
  const choices = $derived(
    source
      ? possibleParents(source.id, places).filter(
          (p) => p.id !== source?.parentId && mayContain(p.kind, source!.kind),
        )
      : [],
  );
  const trails = $derived(placeTrails(places));
  const whole = (place: Place) =>
    trailWords(trails.get(place.id) ?? [place.name]);
  const allowed = $derived(new Set(choices.map((p) => p.id)));
  const movable = (p: Place) => canManage && !p.archived && p.kind !== "Site";

  function clearDrag() {
    hover = "";
    touch = undefined;
    if (!dialog.open) source = null;
  }

  function review(place: Place, target = "") {
    if (!movable(place)) return;
    source = place;
    if (target && !allowed.has(target)) return clearDrag();
    destination = target;
    hover = problem = message = "";
    reviewing = true;
    dialog.showModal();
  }

  function start(event: DragEvent, place: Place) {
    if (!movable(place) || !event.dataTransfer || touch)
      return event.preventDefault();
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", place.name);
    source = place;
  }

  function over(event: DragEvent, id: string) {
    hover = allowed.has(id) ? id : "";
    if (hover) event.preventDefault();
  }

  function drop(event: DragEvent, id: string) {
    if (!source) return;
    event.preventDefault();
    review(source, id);
  }

  // On touchscreens only the grip captures the finger. Swiping the rest of the row still scrolls.
  function press(event: PointerEvent & { currentTarget: HTMLButtonElement }) {
    suppressClick = false;
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    touch = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function slide(event: PointerEvent, place: Place) {
    if (!touch || event.pointerId !== touch.id) return;
    if (
      !source &&
      Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < 8
    )
      return;
    source = place;
    suppressClick = true;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-place]");
    const id = target && list.contains(target) ? target.dataset.place : "";
    hover = id && allowed.has(id) ? id : "";
  }

  function release(event: PointerEvent) {
    if (!touch || touch.id !== event.pointerId) return;
    touch = undefined;
    if (source && hover) review(source, hover);
    else clearDrag();
  }

  async function move(event: SubmitEvent) {
    event.preventDefault();
    const target = choices.find((p) => p.id === destination);
    const from = source;
    if (!target || !from || !movable(from) || busy) return;
    busy = true;
    await attempt(
      async () => {
        const { response, error } = await api.PUT(
          "/api/locations/{id}/parent",
          {
            params: { path: { id: from.id } },
            body: { parentId: target.id },
          },
        );
        if (!response.ok) {
          problem =
            response.status === 409 && !error?.problem
              ? i18n.m.places.placeList.theresAlreadyAPlaceWithThat
              : i18n.m.places.placeList.thisPlaceCantGoThereChoose;
          return;
        }
        dialog.close();
        source = null;
        message = i18n.t(i18n.m.places.placeList.youMovedInto, {
          name: from.name,
          target: whole(target),
        });
        await onMoved();
        await tick();
        list
          .querySelector<HTMLButtonElement>(
            `[data-place="${from.id}"] .place-row`,
          )
          ?.focus();
      },
      (text) => {
        if (dialog.open) problem = text;
        else message = text;
      },
    );
    busy = false;
  }
</script>

{#if message}<p role="status" class="muted">{message}</p>{/if}
<ul bind:this={list} class={cards ? "inside-grid" : "place-tree place-list"}>
  {#each entries as { place, depth } (place.id)}
    <li
      style:--depth={depth ?? 0}
      data-place={place.id}
      class:dragging={source?.id === place.id && !reviewing}
      class:target={hover === place.id}
      class:site={place.kind === "Site"}
      draggable={movable(place)}
      ondragstart={(e) => start(e, place)}
      ondragend={clearDrag}
      ondragover={(e) => over(e, place.id)}
      ondragleave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          hover = "";
      }}
      ondrop={(e) => drop(e, place.id)}
    >
      {#if movable(place)}
        <button
          class="icon-button grip"
          type="button"
          aria-label={i18n.t(i18n.m.places.placeList.move, {
            place: whole(place),
          })}
          title={i18n.m.places.placeList.dragToMoveOrChooseA}
          onpointerdown={press}
          onpointermove={(e) => slide(e, place)}
          onpointerup={release}
          onpointercancel={clearDrag}
          onclick={(e) => {
            if (!suppressClick || !e.detail) review(place);
            suppressClick = false;
          }}
        >
          <GripVertical size={18} aria-hidden="true" />
        </button>
      {/if}
      {@render children(place)}
    </li>
  {/each}
</ul>

<dialog
  bind:this={dialog}
  class="photo-viewer"
  aria-labelledby="move-title"
  oncancel={(e) => {
    if (busy) e.preventDefault();
  }}
  onclose={() => {
    reviewing = false;
    clearDrag();
  }}
>
  {#if source}
    <form class="stack" onsubmit={move}>
      <h2 id="move-title">
        {i18n.t(i18n.m.places.placeList.move, { place: whole(source) })}
      </h2>
      {#if choices.length}
        <p>
          {i18n.m.places.placeList.thisMovesThePlaceItselfSo}
        </p>
        <label>
          {i18n.m.places.placeList.moveInto}
          <select bind:value={destination} required>
            <option value="">{i18n.m.places.placeList.chooseAPlace}</option>
            {#each choices as item (item.id)}
              <option value={item.id}>
                {whole(item)} · {item.labelCode}
              </option>
            {/each}
          </select>
        </label>
      {:else}
        <p>{i18n.m.places.placeList.theresNowhereElseToMoveThis}</p>
      {/if}
      {#if problem}<p role="alert" class="problem">{problem}</p>{/if}
      <div class="form-actions">
        {#if choices.length}
          <button type="submit" disabled={busy || !allowed.has(destination)}>
            <FolderInput size={16} aria-hidden="true" />{i18n.m.places.placeList
              .moveThisPlace}
          </button>
        {/if}
        <button
          type="button"
          class="secondary"
          disabled={busy}
          onclick={() => dialog.close()}
        >
          {i18n.m.common.cancel}
        </button>
      </div>
    </form>
  {/if}
</dialog>

<style>
  .inside-grid {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  /* The row is the card, so the handle sits inside it and doesn't take width of its own beside the place. */
  li {
    display: flex;
    align-items: stretch;
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    box-shadow: var(--shadow);
  }
  li :global(img) {
    -webkit-user-drag: none;
  }
  li[draggable="true"] {
    user-select: none;
    -webkit-user-select: none;
  }
  li :global(:is(.place-row, .inside-place)) {
    flex: 1;
    min-width: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
  }
  li:has(.grip) :global(:is(.place-row, .inside-place)) {
    padding-left: 0.15rem;
  }
  li.site {
    background: var(--track);
  }
  li:has(:global(.place-row.quiet)) {
    background: transparent;
    box-shadow: none;
  }
  .grip {
    touch-action: none;
    cursor: grab;
    color: var(--muted);
    align-self: stretch;
    height: auto;
    width: auto;
    min-width: max(2.75rem, 44px);
    flex: none;
    padding: 0;
    background: transparent;
    box-shadow: none;
    border: none;
  }
  .grip:active {
    cursor: grabbing;
  }
  @media (pointer: fine) and (min-width: 900px) {
    .grip {
      min-width: 2.1rem;
    }
  }
  @media (hover: hover) {
    li:hover {
      border-color: var(--primary);
    }
    .grip:hover {
      background: var(--accent-surface);
      color: var(--accent-text);
    }
  }
  .dragging {
    opacity: 0.6;
  }
  li.target {
    outline: 2px solid var(--accent);
    background: var(--accent-surface);
  }
  li.target :global(button) {
    color: var(--accent-text);
  }
</style>
