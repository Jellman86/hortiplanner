<script lang="ts">
  import { untrack } from "svelte";
  import { api } from "../../api/client";
  import {
    placeKinds,
    mayContain,
    seedOnly,
    type AddedPlace,
    type Place,
    type PlaceKind,
  } from "../../lib/places";
  import { attempt } from "../../lib/types";
  import { helpCopy } from "../../lib/helpCopy";
  import { tooltip } from "../../lib/tooltip.svelte";

  // Adds a place, or a numbered row of them such as Bench 1 to Bench 12. A single place is handed back, so it can be
  // drawn on the map next.
  let {
    places,
    inside = null,
    onAdded,
  }: {
    places: Place[];
    inside?: string | null;
    onAdded: (added: AddedPlace | null) => void | Promise<void>;
  } = $props();

  const container = $derived(places.find((p) => p.id === inside));
  let kind = $state<PlaceKind>(
    untrack(() =>
      container && seedOnly(container.kind) ? "SeedBox" : "Bench",
    ),
  );
  let parentId = $state("");
  let name = $state("");
  let several = $state(false);
  let from = $state(1);
  let to = $state(6);
  let problem = $state("");

  const parent = $derived(inside ?? (kind === "Site" ? null : parentId));
  const choices = $derived(
    places
      .filter((place) => !place.archived && mayContain(place.kind, kind))
      .sort((a, b) => a.path.localeCompare(b.path, "en-GB", { numeric: true })),
  );
  const kinds = $derived(
    container
      ? placeKinds.filter((item) => mayContain(container!.kind, item.kind))
      : placeKinds,
  );

  function namePlaceholder(selectedKind: PlaceKind, numbered: boolean): string {
    switch (selectedKind) {
      case "Site":
        return "Main site";
      case "Greenhouse":
        return numbered ? "Greenhouse" : "Greenhouse 1";
      case "Polytunnel":
        return numbered ? "Polytunnel" : "Polytunnel 1";
      case "Bench":
        return numbered ? "Bench" : "Bench 1";
      case "Bay":
        return numbered ? "Bay" : "Bay 1";
      case "StandingBed":
        return numbered ? "Bed" : "Bed 1";
      case "ColdFrame":
        return numbered ? "Cold frame" : "Cold frame 1";
      case "SalesArea":
        return numbered ? "Sales area" : "Sales area";
      case "Area":
        return numbered ? "Area" : "Yard";
      case "SeedStore":
        return numbered ? "Seed cupboard" : "Seed cupboard";
      case "SeedBox":
        return numbered ? "Box" : "Box 1";
    }
  }

  const setProblem = (message: string) => (problem = message);

  // "Bench 1" typed before ticking "several" means benches numbered from 1, not "Bench 1 1", "Bench 1 2" and so on.
  function numberFromName() {
    const numbered = several ? /^(.*\D)\s*(\d+)$/.exec(name.trim()) : null;

    if (numbered) {
      name = numbered[1].trim();
      from = Number(numbered[2]);
      to = Math.max(to, from);
    }
  }

  function explain(status: number) {
    problem =
      status === 409
        ? "There's already a place with that name there."
        : several
          ? "Please check the name and the numbers (up to 50 at once)."
          : "Please check the name and where it belongs.";
  }

  const add = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const { data, response } =
        several && parent
          ? await api.POST("/api/locations/several", {
              body: {
                kind,
                parentId: parent,
                prefix: name,
                from: Number(from),
                to: Number(to),
              },
            })
          : await api.POST("/api/locations", {
              body: { name, kind, parentId: parent },
            });

      if (response.ok) {
        const added =
          data && "id" in data
            ? { id: data.id, name: name.trim(), kind, parentId: parent }
            : null;
        name = "";
        problem = "";
        await onAdded(added);
      } else {
        explain(response.status);
      }
    }, setProblem);
  };
</script>

<form class="stack" onsubmit={add}>
  <label>
    Type
    <select bind:value={kind} onchange={() => (parentId = "")}>
      {#each kinds as option (option.kind)}
        <option value={option.kind}>{option.label}</option>
      {/each}
    </select>
  </label>
  {#if kind === "SeedBox" && !choices.length}
    <p class="muted">Add a seed store first so the box has somewhere to go.</p>
  {/if}
  {#if !inside && kind !== "Site"}
    <label>
      Inside
      <select
        bind:value={parentId}
        required
        use:tooltip={helpCopy.terms.placeHierarchy}
      >
        <option value="">Choose…</option>
        {#each choices as choice (choice.id)}
          <option value={choice.id}>{choice.path}</option>
        {/each}
      </select>
    </label>
  {/if}
  <label>
    {several ? "Name before the number" : "Name"}
    <input
      bind:value={name}
      required
      placeholder={namePlaceholder(kind, several)}
    />
  </label>
  {#if kind !== "Site"}
    <label class="tick">
      <input type="checkbox" bind:checked={several} onchange={numberFromName} /> Add
      several, numbered
    </label>
  {/if}
  {#if several && kind !== "Site"}
    <div class="field-grid">
      <label>From <input type="number" min="0" bind:value={from} /></label>
      <label>To <input type="number" min="0" bind:value={to} /></label>
    </div>
    <p class="muted">
      This adds {name || "Bench"}
      {from} to {name || "Bench"}
      {to}.
    </p>
  {/if}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  <button type="submit" disabled={kind === "SeedBox" && !choices.length}>
    {several && kind !== "Site" ? "Add these places" : "Add this place"}
  </button>
</form>
