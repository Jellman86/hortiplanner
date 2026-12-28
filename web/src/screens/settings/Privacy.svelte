<script lang="ts">
  import PageHeader from "../PageHeader.svelte";
  import { i18n } from "../../lib/i18n";
  let { onBack }: { onBack: () => void } = $props();
</script>

<main>
  <PageHeader title={i18n.m.settings.privacy.yourDataAndPrivacy} />
  <p class="muted">
    {i18n.m.settings.privacy.whatHortiplannerKeepsAboutPeopleWho}
  </p>

  <div class="split even">
    <section class="stack">
      <div class="form-card stack">
        <h2 class="form-heading">
          {i18n.m.settings.privacy.whatHortiplannerKeepsAboutYou}
        </h2>
        <p>
          {i18n.m.settings.privacy.hortiplannerKeepsYourNameTheWay}
        </p>
        <p>
          {i18n.m.settings.privacy.whenYouRecordDailyNurseryWork}
        </p>
        <p>
          {i18n.m.settings.privacy.ifYouUseAskHortiplannerWhile}
        </p>
      </div>

      <div class="form-card stack">
        <h2 class="form-heading">
          {i18n.m.settings.privacy.whyItIsKeptAndWho}
        </h2>
        <p>
          {i18n.m.settings.privacy.nurseryRecordsAreKeptSoThe}
        </p>
        <p>
          {i18n.m.settings.privacy.colleaguesSignedInOnRecognisedDevices}
        </p>
        <p>
          {i18n.m.settings.privacy.nobodyElseInHortiplannerCanRead}
        </p>
      </div>
    </section>

    <section class="stack">
      <div class="form-card stack">
        <h2 class="form-heading">{i18n.m.settings.privacy.howLongItIsKept}</h2>
        <p>
          {i18n.m.settings.privacy.savedAskHortiplannerConversationsAreRemoved}
        </p>
        <p>
          {i18n.m.settings.privacy.outgoingEmailDeliveryLogsAreRemoved}
        </p>
        <p>
          {i18n.m.settings.privacy.nurseryWorkRecordsAndPlantHealth}
        </p>
      </div>

      <div class="form-card stack">
        <h2 class="form-heading">
          {i18n.m.settings.privacy.whenYouLeaveOrWantDetails}
        </h2>
        <p>
          {i18n.m.settings.privacy.whenTheOwnerMarksYouAs}
        </p>
        <p>
          {i18n.m.settings.privacy.afterYouHaveLeftTheOwner}
        </p>
        <p class="muted">
          {i18n.m.settings.privacy.ifYouHaveAQuestionAbout}
        </p>
      </div>
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
