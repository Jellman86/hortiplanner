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
  import FormFooter from "../FormFooter.svelte";
  import { i18n } from "../../lib/i18n";

  // Adds a place, or a numbered row of them such as Bench 1 to Bench 12. A single place is handed back, so it can be
  // drawn on the map next.
  let {
    places,
    inside = null,
    onAdded,
    onCancel,
  }: {
    places: Place[];
    inside?: string | null;
    onAdded: (added: AddedPlace | null) => void | Promise<void>;
    onCancel?: () => void;
  } = $props();

  const container = $derived(places.find((p) => p.id === inside));
  const hasAnyPlaces = $derived(places.some((p) => !p.archived));
  let kind = $state<PlaceKind>(
    untrack(() =>
      container && seedOnly(container.kind)
        ? "SeedBox"
        : !inside && !places.some((p) => !p.archived)
          ? "Site"
          : "Bench",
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
        return i18n.m.places.addPlaces.mainSite;
      case "Greenhouse":
        return numbered
          ? i18n.m.places.addPlaces.greenhouse
          : i18n.m.places.addPlaces.greenhouse1;
      case "Polytunnel":
        return numbered
          ? i18n.m.places.addPlaces.polytunnel
          : i18n.m.places.addPlaces.polytunnel1;
      case "Bench":
        return numbered
          ? i18n.m.places.addPlaces.bench
          : i18n.m.places.addPlaces.bench1;
      case "Bay":
        return numbered
          ? i18n.m.places.addPlaces.bay
          : i18n.m.places.addPlaces.bay1;
      case "StandingBed":
        return numbered
          ? i18n.m.places.addPlaces.bed
          : i18n.m.places.addPlaces.bed1;
      case "ColdFrame":
        return numbered
          ? i18n.m.places.addPlaces.coldFrame
          : i18n.m.places.addPlaces.coldFrame1;
      case "SalesArea":
        return numbered
          ? i18n.m.places.addPlaces.salesArea
          : i18n.m.places.addPlaces.salesArea;
      case "Area":
        return numbered
          ? i18n.m.places.addPlaces.area
          : i18n.m.places.addPlaces.yard;
      case "SeedStore":
        return numbered
          ? i18n.m.places.addPlaces.seedCupboard
          : i18n.m.places.addPlaces.seedCupboard;
      case "SeedBox":
        return numbered
          ? i18n.m.places.addPlaces.box
          : i18n.m.places.addPlaces.box1;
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
        ? i18n.m.places.addPlaces.theresAlreadyAPlaceWithThat
        : several
          ? i18n.m.places.addPlaces.pleaseCheckTheNameAndThe
          : i18n.m.places.addPlaces.pleaseCheckTheNameAndWhere;
  }

  const defaultPrefix = $derived(namePlaceholder(kind, true));

  const add = (event: SubmitEvent) => {
    event.preventDefault();

    return attempt(async () => {
      const prefix = name.trim() || defaultPrefix;
      const { data, response } =
        several && parent
          ? await api.POST("/api/locations/several", {
              body: {
                kind,
                parentId: parent,
                prefix,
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
  {#if !inside && !hasAnyPlaces}
    <p class="muted">{i18n.m.places.addPlaces.startWithTheSiteSuchAs}</p>
  {/if}
  <label>
    {i18n.m.places.addPlaces.type}
    <select bind:value={kind} onchange={() => (parentId = "")}>
      {#each kinds as option (option.kind)}
        <option value={option.kind}>{option.label}</option>
      {/each}
    </select>
  </label>
  {#if kind === "SeedBox" && !choices.length}
    <p class="muted">{i18n.m.places.addPlaces.addASeedStoreFirstSo}</p>
  {/if}
  {#if !inside && kind !== "Site"}
    <label>
      {i18n.m.places.addPlaces.inside}
      <select
        bind:value={parentId}
        required
        use:tooltip={helpCopy.terms.placeHierarchy}
      >
        <option value="">{i18n.m.places.addPlaces.choose}</option>
        {#each choices as choice (choice.id)}
          <option value={choice.id}>{choice.path}</option>
        {/each}
      </select>
    </label>
  {/if}
  <label>
    {several
      ? i18n.m.places.addPlaces.nameBeforeTheNumber
      : i18n.m.places.addPlaces.name}
    <input
      bind:value={name}
      required={!(several && kind !== "Site")}
      placeholder={namePlaceholder(kind, several)}
    />
  </label>
  {#if kind !== "Site"}
    <label class="tick">
      <input type="checkbox" bind:checked={several} onchange={numberFromName} />
      {i18n.m.places.addPlaces.addSeveralNumbered}
    </label>
  {/if}
  {#if several && kind !== "Site"}
    <div class="field-grid pair">
      <label>
        {i18n.m.places.addPlaces.from}
        <input type="number" min="0" bind:value={from} />
      </label>
      <label>
        {i18n.m.places.addPlaces.to}
        <input type="number" min="0" bind:value={to} />
      </label>
    </div>
    <p class="muted">
      {i18n.t(i18n.m.places.addPlaces.thisAddsTo, {
        name: name.trim() || defaultPrefix,
        from,
        to,
      })}
    </p>
  {/if}
  <FormFooter
    primaryLabel={several && kind !== "Site"
      ? i18n.m.places.addPlaces.addThesePlaces
      : i18n.m.places.addPlaces.addThisPlace}
    primaryType="submit"
    primaryDisabled={kind === "SeedBox" && !choices.length}
    cancelLabel={onCancel ? i18n.m.common.cancel : ""}
    {onCancel}
    {problem}
    quiet
  />
</form>
