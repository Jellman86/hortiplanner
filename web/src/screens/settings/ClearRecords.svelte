<script lang="ts">
  import { api } from "../../api/client";
  import { clearAllPurchaseDrafts } from "../../lib/purchaseDraft";
  import { clearAllStartBatchDrafts } from "../../lib/startBatchDraft";
  import { attempt } from "../../lib/types";
  import { i18n } from "../../lib/i18n";
  import SaveResult from "./SaveResult.svelte";

  // Empties the nursery's records so the owner can start afresh, keeping people and settings.
  const words = i18n.m.settings.clearRecords.typedWords;

  let typed = $state("");
  let busy = $state(false);
  let problem = $state("");

  const ready = $derived(typed.trim().toLowerCase() === words.toLowerCase());

  const clear = (event: SubmitEvent) => {
    event.preventDefault();

    if (!confirm(i18n.m.settings.clearRecords.clearEveryRecordThisCantBe)) {
      return;
    }

    return attempt(
      async () => {
        busy = true;
        problem = "";

        try {
          const { response } = await api.POST("/api/settings/clear-records", {
            // The server takes the same words whichever language they were typed in.
            body: { confirmation: "clear everything" },
          });

          if (response.ok) {
            clearAllPurchaseDrafts();
            clearAllStartBatchDrafts();
            window.location.assign("/");
          } else {
            problem = i18n.m.settings.clearRecords.theRecordsCouldntBeCleared;
          }
        } finally {
          busy = false;
        }
      },
      (message) => (problem = message),
    );
  };
</script>

<details class="form-card start-afresh">
  <summary>
    <h2 class="form-heading">{i18n.m.settings.clearRecords.startAfresh}</h2>
  </summary>
  <form class="stack" onsubmit={clear}>
    <p>
      {i18n.m.settings.clearRecords.thisClearsEveryPlantBatchTray}
    </p>
    <p class="muted">
      {i18n.m.settings.clearRecords.itKeepsEveryonesSignInStaff}
    </p>
    <label>
      {#each i18n.parts( i18n.m.settings.clearRecords.typeToConfirm, { words } ) as part, index (index)}{#if part.key === "words"}<strong>
            {part.text}
          </strong>{:else}{part.text}{/if}{/each}
      <input bind:value={typed} autocomplete="off" />
    </label>
    <button type="submit" class="danger" disabled={busy || !ready}>
      {i18n.m.settings.clearRecords.clearAllRecords}
    </button>
    <SaveResult {problem} />
  </form>
</details>
