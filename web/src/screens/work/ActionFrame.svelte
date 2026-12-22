<script lang="ts">
  import { pathWords } from "../../lib/places";
  import type { Snippet } from "svelte";
  import type { Schemas } from "../../lib/types";
  import { lineAmount } from "../../lib/sowing";
  import { plantName } from "../../lib/work";

  let {
    title,
    problem,
    onCancel,
    container = null,
    embedded = false,
    children,
  }: {
    title: string;
    problem: string;
    onCancel: () => void;
    container?: Schemas["ContainerResponse"] | null;
    embedded?: boolean;
    children: Snippet;
  } = $props();
</script>

<svelte:element
  this={embedded ? "div" : "main"}
  class={embedded ? "stack tray-tab-form" : "action-frame"}
>
  {#if embedded}
    <h2 class="tray-tab-heading">{title}</h2>
  {:else}
    <h1>{title}</h1>
  {/if}
  {#if container}
    <!-- After an interruption, this says which tray the action is for. -->
    <p class="action-for">
      <strong>{container.labelCode}</strong>
      {container.contents
        .map(
          (line) =>
            `${lineAmount(line)} ${plantName(line.commonName, line.variety)}`,
        )
        .join(", ")}{container.locationName
        ? ` · ${pathWords(container.locationName)}`
        : ""}
    </p>
  {/if}
  {@render children()}
  {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
  {#if !embedded}
    <button class="back" onclick={onCancel}>Back</button>
  {/if}
</svelte:element>
