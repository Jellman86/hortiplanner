<script lang="ts">
  import PageHeader from "../PageHeader.svelte";
  import { i18n } from "../../lib/i18n";
  let { onBack }: { onBack: () => void } = $props();

  const words = $derived(i18n.m.settings.privacy);
  const kept = $derived([
    {
      what: words.yourNamePictureAndTune,
      who: words.everyoneButTheTune,
      howLong: words.yourPictureAndTuneGo,
    },
    {
      what: words.howYouSignIn,
      who: words.theOwnerSeesWhichWays,
      howLong: words.untilYouLeave,
    },
    {
      what: words.theWorkYouRecord,
      who: words.everyoneWhoWorksHere,
      howLong: words.forGoodSoTheNursery,
    },
    {
      what: words.yourAskConversations,
      who: words.onlyYou,
      howLong: words.aYearAfterYouLastAdd,
    },
    {
      what: words.whatYourQuestionsCost,
      who: words.youAndTheOwner,
      howLong: words.keptForGood,
    },
    {
      what: words.emailsHortiplannerSends,
      who: words.theOwner,
      howLong: words.ninetyDays,
    },
  ]);
</script>

<main>
  <PageHeader title={words.yourDataAndPrivacy} />
  <p class="muted">{words.whatHortiplannerKeepsAboutYou}</p>

  <section class="form-card">
    <!-- The headings are repeated beside each answer: read out on a desk, and shown on a phone. -->
    <div class="kept-head" aria-hidden="true">
      <span>{words.whatsKept}</span>
      <span>{words.whoCanSeeIt}</span>
      <span>{words.howLongItsKept}</span>
    </div>
    <ul class="plain-list kept-list">
      {#each kept as item (item.what)}
        <li>
          <strong>{item.what}</strong>
          <span>
            <span class="kept-label">{words.whoCanSeeIt}</span>
            {item.who}
          </span>
          <span>
            <span class="kept-label">{words.howLongItsKept}</span>
            {item.howLong}
          </span>
        </li>
      {/each}
    </ul>
  </section>

  <div class="split even">
    <section class="form-card stack">
      <h2 class="form-heading">{words.whenYouLeave}</h2>
      <ul class="kept-notes">
        <li>{words.youreSignedOutEverywhere}</li>
        <li>{words.yourPictureTuneAndEveryWay}</li>
        <li>{words.youCanAskTheOwner}</li>
        <li>{words.yourNameStaysIfItsOn}</li>
      </ul>
    </section>

    <section class="form-card stack">
      <h2 class="form-heading">{words.goodToKnow}</h2>
      <ul class="kept-notes">
        <li>{words.askHortiplannerUsesAnOutside}</li>
        <li>{words.backupsCanHoldOlderCopies}</li>
        <li>{words.ifSomethingsWrong}</li>
      </ul>
    </section>
  </div>

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
