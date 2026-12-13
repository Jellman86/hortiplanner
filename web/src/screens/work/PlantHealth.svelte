<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import { api } from "../../api/client";
  import type { Schemas } from "../../lib/types";
  import ActionFrame from "./ActionFrame.svelte";

  let {
    container,
    health,
    onSaved,
    onCancel,
  }: {
    container: Schemas["ContainerResponse"];
    health: Schemas["PlantHealthStatus"] | null;
    onSaved: (message: string) => void;
    onCancel: () => void;
  } = $props();

  let outcome = $state<Schemas["PlantHealthOutcome"]>("Clear");
  let findings = $state("");
  let busy = $state(false);
  let problem = $state("");
  let pending: Schemas["PlantHealthRequest"] | null = null;

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    if (outcome !== "Clear" && !findings.trim()) {
      problem = "Please write down what you found or who cleared the hold.";
      return;
    }

    const notes = findings.trim() || null;
    if (pending?.outcome !== outcome || pending?.findings !== notes) {
      pending = {
        eventId: crypto.randomUUID(),
        outcome,
        findings: notes,
        holdId: outcome === "Released" ? health?.releaseHoldId : null,
      };
    }

    busy = true;
    problem = "";
    try {
      const { response } = await api.POST("/api/containers/{id}/plant-health", {
        params: { path: { id: container.id } },
        body: pending,
      });
      if (response.ok) {
        onSaved(
          outcome === "Suspected"
            ? "The examination is saved and the plants are on hold."
            : outcome === "MinorProblem"
              ? "The examination and the problem you noted are saved."
              : outcome === "Released"
                ? "The clearance is saved and this tray’s hold has ended."
                : "The examination is saved.",
        );
      } else {
        problem =
          response.status === 409 && outcome === "Released"
            ? "The hold on this tray has changed. Go back and check the latest examination before releasing it."
            : "The examination couldn’t be saved. Please check your notes and try again.";
      }
    } catch {
      problem =
        "There’s no connection. Keep this page open and try again when you have a signal.";
    } finally {
      busy = false;
    }
  }
</script>

<ActionFrame
  title="Record a plant health examination"
  {problem}
  {container}
  {onCancel}
>
  <form class="form-card stack" onsubmit={save}>
    <fieldset class="stack" disabled={busy}>
      <legend>What did you find?</legend>
      <label class="row">
        <input type="radio" bind:group={outcome} value="Clear" /> I found no plant
        health concerns.
      </label>
      <label class="row">
        <input type="radio" bind:group={outcome} value="MinorProblem" /> I found a
        minor problem, such as aphids or mildew, that doesn't need reporting.
      </label>
      <label class="row">
        <input type="radio" bind:group={outcome} value="Suspected" /> I suspect a
        pest or disease that must be reported.
      </label>
      {#if health?.releaseHoldId}
        <label class="row">
          <input type="radio" bind:group={outcome} value="Released" /> The plant health
          inspector has cleared the hold.
        </label>
      {/if}
      {#if outcome === "Suspected"}
        <div class="card notice stack">
          <p>
            Keep the plants isolated. Do not move, sell or treat them. Report
            what you found to APHA straight away on 0300 1000 313.
          </p>
          <a
            class="small-button"
            href="https://planthealthportal.defra.gov.uk/pests-and-diseases/reporting-a-pestdisease"
            target="_blank"
            rel="noopener"
          >
            <ExternalLink size={16} aria-hidden="true" />Go to APHA reporting
            guidance
          </a>
        </div>
      {:else if health?.onHold && outcome === "Clear"}
        <p>
          The hold stays in place until the inspector clears it and the owner
          records the clearance.
        </p>
      {/if}
      <label>
        {outcome === "Released"
          ? "Who cleared the hold, and what did they say?"
          : "What did you see?"}
        <textarea
          bind:value={findings}
          maxlength="1000"
          required={outcome !== "Clear"}></textarea>
      </label>
    </fieldset>
    <button type="submit" disabled={busy}>
      {outcome === "Suspected"
        ? "Save and put the plants on hold"
        : outcome === "Released"
          ? "Save the clearance"
          : "Save the examination"}
    </button>
  </form>
</ActionFrame>
