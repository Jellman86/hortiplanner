<script lang="ts">
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import PageHeader from "../PageHeader.svelte";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { dollars, loadAssistant } from "../../lib/assistant.svelte";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { attempt, type Schemas } from "../../lib/types";
  import FormFooter from "../FormFooter.svelte";
  import LoadError from "../LoadError.svelte";
  import ShowMore from "../ShowMore.svelte";
  import Loading from "../work/Loading.svelte";
  import { formatNumber, i18n } from "../../lib/i18n";

  // Ask Hortiplanner's set-up: the owner's OpenRouter key, kept encrypted on the server and never shown again, the model it
  // uses, and who can ask.
  let { onBack }: { onBack: () => void } = $props();

  type Model = Schemas["ModelChoice"];

  const settingsLoader = createLoader(
    i18n.m.settings.assistantSettings.theAiAssistantSettingsCouldntBe,
  );
  let settings = $state<Schemas["AssistantSettings"] | null>(null);
  let models = $state<Model[]>([]);
  let modelsProblem = $state("");
  let key = $state("");
  let model = $state("");
  let forStaff = $state(false);
  let shareBusinessData = $state(false);
  let photosOnly = $state(false);
  let filter = $state("");
  // OpenRouter offers hundreds of models, so the list starts short and grows on request.
  const listStart = 8;
  let listed = $state(listStart);
  // The model in use when the list was drawn. It leads the list if it would be out of sight, and stays put while
  // another is chosen, so nothing moves under a finger.
  let inUse = $state("");
  let problem = $state("");
  let saved = $state("");
  let saving = $state(false);

  const setProblem = (message: string) => (problem = message);

  async function loadSettings(reset = false) {
    const ok = await settingsLoader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/assistant/settings"),
          i18n.m.settings.assistantSettings.theAiAssistantSettingsCouldntBe,
        );
        settings = data;
        model = data.model ?? "";
        inUse = model;
        forStaff = !!data.forStaff;
        shareBusinessData = !!data.shareBusinessData;
      },
      { reset },
    );

    if (ok) {
      await loadModels();
    }
  }

  async function loadModels() {
    modelsProblem = "";
    try {
      const data = expectLoaded(
        await api.GET("/api/assistant/settings/models"),
        i18n.m.settings.assistantSettings.openroutersListOfModelsCouldntBe,
      );
      models = data;
    } catch {
      models = [];
      modelsProblem =
        i18n.m.settings.assistantSettings.openroutersListOfModelsCouldntBe;
    }
  }

  onMount(() => void loadSettings());

  const shown = $derived(
    models.filter(
      (item) =>
        (!photosOnly || item.readsImages) &&
        (!filter.trim() ||
          `${item.name} ${item.id}`
            .toLowerCase()
            .includes(filter.trim().toLowerCase())),
    ),
  );
  const first = $derived(shown.slice(0, listed));
  const choices = $derived.by(() => {
    const current = shown.find((item) => item.id === inUse);
    return !current || first.includes(current) ? first : [current, ...first];
  });
  const chosen = $derived(models.find((item) => item.id === model));

  function startList() {
    listed = listStart;
    inUse = model;
  }

  // A typical question with a couple of lookups is about 6,000 tokens in and 500 out.
  const perQuestion = (item: Model) =>
    (Number(item.promptPerMillion) * 6000 +
      Number(item.completionPerMillion) * 500) /
    1_000_000;

  const cents = (each: number) =>
    formatNumber(each * 100, i18n.locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

  /** What the chosen model costs and whether it reads photos, with a place for its name. */
  const usingSentence = (item: Model) => {
    const words = i18n.m.settings.assistantSettings;
    const each = perQuestion(item);
    return each === 0
      ? item.readsImages
        ? words.usingFreeReadsPhotos
        : words.usingFree
      : each < 0.001
        ? item.readsImages
          ? words.usingUnderReadsPhotos
          : words.usingUnder
        : item.readsImages
          ? words.usingAboutReadsPhotos
          : words.usingAbout;
  };

  const price = (item: Model) => {
    const each = perQuestion(item);
    return each === 0
      ? i18n.m.settings.assistantSettings.free
      : each < 0.001
        ? i18n.m.settings.assistantSettings.under01AQuestion
        : i18n.t(i18n.m.settings.assistantSettings.aboutAQuestion, {
            each: cents(each),
          });
  };

  const save = (event: SubmitEvent | null, takeKeyAway = false) => {
    event?.preventDefault();
    problem = "";
    saved = "";
    saving = true;

    return attempt(async () => {
      const { response } = await api.PUT("/api/assistant/settings", {
        body: {
          key: takeKeyAway ? null : key.trim() || null,
          model: model || null,
          forStaff,
          shareBusinessData,
          removeKey: takeKeyAway,
        },
      });
      problem = response.ok
        ? ""
        : response.status === 400
          ? i18n.m.settings.assistantSettings.thatKeyDoesntLookRightOpenrouter
          : i18n.m.settings.assistantSettings.yourAiAssistantSettingsCouldntBe;
      saved = response.ok
        ? takeKeyAway
          ? i18n.m.settings.assistantSettings.theKeyHasBeenTakenAway
          : i18n.m.settings.assistantSettings.saved
        : "";
      if (response.ok) {
        key = "";
        await loadSettings();
        await loadAssistant();
      }
    }, setProblem).finally(() => (saving = false));
  };
</script>

<main>
  <PageHeader
    title={i18n.m.settings.assistantSettings.aiAssistant}
    subtitle={i18n.m.settings.assistantSettings
      .askHortiplannerAnswersQuestionsAboutPlants}
  />

  {#if settingsLoader.loading}
    <Loading
      text={i18n.m.settings.assistantSettings.loadingAiAssistantSettings}
    />
  {:else if settingsLoader.failed || !settings}
    <LoadError
      message={settingsLoader.problem}
      onRetry={() => void loadSettings(true)}
    />
  {:else}
    {#if settingsLoader.reloadFailed}
      <LoadError
        message={settingsLoader.problem}
        onRetry={() => void loadSettings()}
      />
    {/if}
    <section class="stack">
      <form
        class="stack"
        onsubmit={(event) => save(event)}
        oninput={() => (saved = "")}
      >
        <div class="split even">
          <section class="stack">
            <div class="form-card stack">
              <h2 class="form-heading">
                {i18n.m.settings.assistantSettings.openrouterKey}
              </h2>
              <p class={settings?.hasKey ? "backup-ok" : "muted"} role="status">
                {settings?.hasKey
                  ? i18n.m.settings.assistantSettings.aKeyIsSaved
                  : i18n.m.settings.assistantSettings.noKeyHasBeenAddedYet}
                {#if settings?.spent != null}
                  {settings.limit != null
                    ? i18n.t(
                        i18n.m.settings.assistantSettings.itHasSpentOfItsLimit,
                        {
                          spent: Number(settings.spent).toFixed(2),
                          limit: Number(settings.limit).toFixed(2),
                        },
                      )
                    : i18n.t(
                        i18n.m.settings.assistantSettings.itHasSpentWithNoLimit,
                        { spent: Number(settings.spent).toFixed(2) },
                      )}
                {/if}
              </p>
              <details>
                <summary>
                  {i18n.m.settings.assistantSettings.gettingAKey}
                </summary>
                <ol>
                  <li>
                    {i18n.m.settings.assistantSettings.signUpAtOpenrouterAndAdd}
                    <a
                      class="small-button"
                      href="https://openrouter.ai"
                      target="_blank"
                      rel="noopener"
                    >
                      {i18n.m.settings.assistantSettings.goToOpenrouter}
                      <ExternalLink size={16} aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    {i18n.m.settings.assistantSettings.createAKeyAndGiveIt}
                  </li>
                  <li>
                    {i18n.m.settings.assistantSettings
                      .pasteItHereItsKeptEncrypted}
                  </li>
                </ol>
              </details>
              <label>
                {i18n.m.settings.assistantSettings.key}
                <input
                  bind:value={key}
                  type="password"
                  autocomplete="off"
                  placeholder={settings?.hasKey
                    ? i18n.m.settings.assistantSettings.savedLeaveBlankToKeepIt
                    : i18n.m.settings.assistantSettings.skOr}
                />
              </label>
              {#if settings?.hasKey}
                <button
                  type="button"
                  class="link-button"
                  onclick={() => save(null, true)}
                >
                  <Trash2 size={16} aria-hidden="true" />{i18n.m.settings
                    .assistantSettings.takeTheKeyAway}
                </button>
              {/if}
            </div>

            <div class="form-card stack">
              <h2 class="form-heading">
                {i18n.m.settings.assistantSettings.whoCanAsk}
              </h2>
              <label class="tick">
                <input type="checkbox" bind:checked={forStaff} />
                {i18n.m.settings.assistantSettings.staffCanAskTooNotOnly}
              </label>
              <p class="muted">
                {i18n.m.settings.assistantSettings.eachPersonCanAskUpTo}
              </p>
              <label class="tick">
                <input type="checkbox" bind:checked={shareBusinessData} />
                {i18n.m.settings.assistantSettings
                  .allowAskHortiplannerToReadNursery}
              </label>
              <p class="muted">
                {i18n.m.settings.assistantSettings.offByDefaultWhenTurnedOn}
              </p>
            </div>
          </section>

          <section class="form-card stack">
            <h2 class="form-heading">
              {i18n.m.settings.assistantSettings.model}
            </h2>
            {#if modelsProblem}
              <LoadError
                message={modelsProblem}
                onRetry={() => void loadModels()}
              />
              {#if model}
                <p>
                  {#each i18n.parts( i18n.m.settings.assistantSettings.youreUsing, { model } ) as part, index (index)}{#if part.key === "model"}<strong>
                        {part.text}
                      </strong>{:else}{part.text}{/if}{/each}
                </p>
              {/if}
            {:else}
              {#if chosen}
                <p>
                  {#each i18n.parts( usingSentence(chosen), { model: chosen.name, cents: cents(perQuestion(chosen)) } ) as part, index (index)}{#if part.key === "model"}<strong>
                        {part.text}
                      </strong>{:else}{part.text}{/if}{/each}
                </p>
              {:else if model}
                <p>
                  {#each i18n.parts( i18n.m.settings.assistantSettings.youreUsing, { model } ) as part, index (index)}{#if part.key === "model"}<strong>
                        {part.text}
                      </strong>{:else}{part.text}{/if}{/each}
                </p>
              {:else}
                <p class="muted">
                  {i18n.m.settings.assistantSettings
                    .chooseOneThenPressSaveEvery}
                </p>
              {/if}
              <div class="field-grid model-find">
                <label>
                  {i18n.m.common.find}
                  <input
                    bind:value={filter}
                    oninput={startList}
                    placeholder={i18n.m.settings.assistantSettings
                      .claudeGeminiGpt}
                  />
                </label>
                <label class="tick">
                  <input
                    type="checkbox"
                    bind:checked={photosOnly}
                    onchange={startList}
                  />
                  {i18n.m.settings.assistantSettings.onlyOnesThatReadPhotos}
                </label>
              </div>
              <div
                class="model-list"
                role="radiogroup"
                aria-label={i18n.m.settings.assistantSettings.model}
              >
                {#each choices as item (item.id)}
                  <label class="model-choice" class:chosen={item.id === model}>
                    <input
                      type="radio"
                      name="model"
                      value={item.id}
                      bind:group={model}
                    />
                    <span class="stack tight">
                      <strong>{item.name}</strong>
                      <span class="muted">
                        {item.readsImages
                          ? i18n.t(
                              i18n.m.settings.assistantSettings.readsPhotos,
                              { item: price(item) },
                            )
                          : `${price(item)}`}
                      </span>
                    </span>
                  </label>
                {:else}
                  <p class="muted">
                    {i18n.m.settings.assistantSettings.noModelsMatchThat}
                  </p>
                {/each}
              </div>
              <ShowMore
                shown={choices.length}
                total={shown.length}
                noun={i18n.m.settings.assistantSettings.models}
                onMore={() => (listed += 25)}
              />
            {/if}
          </section>
        </div>

        <FormFooter
          primaryLabel={i18n.m.common.save}
          primaryType="submit"
          {saving}
          {problem}
          {saved}
        />
      </form>
    </section>

    <section class="form-card stack" aria-labelledby="spend-heading">
      <h2 class="form-heading" id="spend-heading">
        {i18n.m.settings.assistantSettings.spentByEachPerson}
      </h2>
      {#if settings && settings.people.length > 0}
        <ul class="spend-list">
          {#each settings.people as person, index (index)}
            <li>
              <strong>{person.name}</strong>
              <span>
                {Number(person.thisMonthQuestions) > 0
                  ? i18n.plural(
                      i18n.m.settings.assistantSettings.thisMonthQuestions,
                      person.thisMonthQuestions,
                      { amount: dollars(Number(person.thisMonth)) },
                    )
                  : i18n.t(i18n.m.settings.assistantSettings.thisMonth, {
                      amount: dollars(Number(person.thisMonth)),
                    })}
              </span>
              <span class="muted">
                {i18n.t(i18n.m.settings.assistantSettings.inAll, {
                  inAll: dollars(Number(person.inAll)),
                })}
              </span>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="note-empty muted">
          {i18n.m.settings.assistantSettings.nobodyHasAskedAnythingYet}
        </p>
      {/if}
      <p class="muted">
        {i18n.m.settings.assistantSettings.theseAreInUsDollarsBecause}
      </p>
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
