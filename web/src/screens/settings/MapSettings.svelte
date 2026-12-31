<script lang="ts">
  import ImageUp from "@lucide/svelte/icons/image-up";
  import PageHeader from "../PageHeader.svelte";
  import ExternalLink from "@lucide/svelte/icons/external-link";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { onMount } from "svelte";
  import { api } from "../../api/client";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { shrinkPhoto } from "../../lib/photo";
  import { attempt } from "../../lib/types";
  import LoadError from "../LoadError.svelte";
  import Loading from "../work/Loading.svelte";
  import { i18n } from "../../lib/i18n";
  import SaveResult from "./SaveResult.svelte";

  // What places are drawn on: Esri's satellite pictures with a key, a street map without, or the nursery's own
  // picture, such as an aerial photo or a plan.
  let { onBack }: { onBack: () => void } = $props();

  // Big enough to zoom into a greenhouse on an aerial photo, small enough to load quickly on a phone.
  const pictureSide = 4096;

  const loader = createLoader(
    i18n.m.settings.mapSettings.mapSettingsCouldntBeLoadedJust,
  );
  let hasMapKey = $state(false);
  let onPicture = $state(false);
  let pictureChangedAt = $state<string | null>(null);
  let busy = $state(false);
  let mapKey = $state("");
  // Each card says how its own change went.
  type Card = "key" | "picture";
  let answer = $state<{ card: Card; problem?: string; saved?: string } | null>(
    null,
  );

  const setKeyProblem = (problem: string) =>
    (answer = { card: "key", problem });
  const setPictureProblem = (problem: string) =>
    (answer = { card: "picture", problem });
  const pictureSaved = (saved: string) => (answer = { card: "picture", saved });

  async function load(reset = false) {
    await loader.run(
      async () => {
        const data = expectLoaded(
          await api.GET("/api/locations/map"),
          i18n.m.settings.mapSettings.mapSettingsCouldntBeLoadedJust,
        );
        hasMapKey = !!data.imageryKey;
        onPicture = !!data.onPicture;
        pictureChangedAt = data.pictureChangedAt ?? null;
      },
      { reset },
    );
  }

  const upload = (event: Event) =>
    attempt(async () => {
      const input = event.currentTarget as HTMLInputElement;
      const file = input.files?.[0];
      input.value = "";

      if (!file) {
        return;
      }

      if (
        pictureChangedAt &&
        !confirm(i18n.m.settings.mapSettings.replaceThePicturePlacesDrawnOn)
      ) {
        return;
      }

      busy = true;
      answer = null;

      try {
        const response = await fetch("/api/settings/map/picture", {
          method: "PUT",
          body: await shrinkPhoto(file, pictureSide),
        });
        if (response.ok) {
          pictureSaved(i18n.m.settings.mapSettings.thePictureHasBeenSavedAnd);
        } else {
          setPictureProblem(
            i18n.m.settings.mapSettings.thatPictureCouldntBeUsedUse,
          );
        }
        await load();
      } finally {
        busy = false;
      }
    }, setPictureProblem);

  const usePicture = (use: boolean) =>
    attempt(async () => {
      answer = null;
      const { response } = await api.PUT("/api/settings/map/use-picture", {
        body: { use },
      });
      if (!response.ok) {
        setPictureProblem(
          i18n.m.settings.mapSettings.thatChangeCouldntBeSavedJust,
        );
        return;
      }
      pictureSaved(
        use
          ? i18n.m.settings.mapSettings.placesAreDrawnOnYourPicture
          : i18n.m.settings.mapSettings.placesAreDrawnOnTheMap,
      );
      await load();
    }, setPictureProblem);

  const removePicture = () => {
    if (!confirm(i18n.m.settings.mapSettings.removeThePicturePlacesDrawnOn)) {
      return;
    }

    return attempt(async () => {
      answer = null;
      const { response } = await api.DELETE("/api/settings/map/picture");
      if (!response.ok) {
        setPictureProblem(
          i18n.m.settings.mapSettings.thePictureCouldntBeRemovedJust,
        );
        return;
      }
      pictureSaved(i18n.m.settings.mapSettings.thePictureHasBeenRemovedSo);
      await load();
    }, setPictureProblem);
  };

  onMount(() => void load());

  const saveMapKey = (event: SubmitEvent | null, key: string) => {
    event?.preventDefault();

    return attempt(async () => {
      answer = null;
      const { response } = await api.PUT("/api/settings/map", {
        body: { imageryKey: key },
      });
      if (response.ok) {
        answer = {
          card: "key",
          saved: key
            ? i18n.m.settings.mapSettings.theSatelliteKeyHasBeenSaved
            : i18n.m.settings.mapSettings.theSatelliteKeyHasBeenRemoved,
        };
      } else {
        setKeyProblem(i18n.m.settings.mapSettings.thatDoesntLookLikeAnEsri);
      }
      mapKey = "";
      await load();
    }, setKeyProblem);
  };
</script>

<main>
  <PageHeader
    title={i18n.m.settings.mapSettings.map}
    subtitle={i18n.m.settings.mapSettings.thisSetsThePictureBehindThe}
  />

  {#if loader.loading}
    <Loading text={i18n.m.settings.mapSettings.loadingMapSettings} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <p class={hasMapKey || onPicture ? "backup-ok" : ""} role="status">
      {onPicture
        ? i18n.m.settings.mapSettings.placesAreDrawnOnYourOwn
        : hasMapKey
          ? i18n.m.settings.mapSettings.theMapIsShowingSatellitePictures
          : i18n.m.settings.mapSettings.theMapIsShowingAStreet}
    </p>
    <div class="split even">
      <form
        class="form-card stack"
        onsubmit={(event) => saveMapKey(event, mapKey)}
      >
        <h2 class="form-heading">
          {i18n.m.settings.mapSettings.satellitePictures}
        </h2>
        <p class="muted">
          {i18n.m.settings.mapSettings.theMapUnderPlacesShowsSatellite}
        </p>
        <details>
          <summary>{i18n.m.settings.mapSettings.gettingAKey}</summary>
          <ol>
            <li>
              {i18n.m.settings.mapSettings.signUpForAFreeArcgis}
              <a
                class="small-button"
                href="https://location.arcgis.com"
                target="_blank"
                rel="noopener"
              >
                {i18n.m.settings.mapSettings.goToArcgis}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </li>
            <li>
              {i18n.m.settings.mapSettings.createAnApiKeyAndTick}
            </li>
            <li>
              {i18n.t(i18n.m.settings.mapSettings.limitItToThisAddressSo, {
                origin: location.origin,
              })}
            </li>
            <li>
              {i18n.m.settings.mapSettings.pasteItHereTheFreeAllowance}
            </li>
          </ol>
        </details>
        <label>
          {i18n.m.settings.mapSettings.esriApiKey}
          <input
            bind:value={mapKey}
            type="password"
            autocomplete="off"
            placeholder={hasMapKey
              ? i18n.m.settings.assistantSettings.savedLeaveBlankToKeepIt
              : ""}
          />
        </label>
        <div class="row">
          <button type="submit" disabled={!mapKey.trim()}>
            {i18n.m.settings.mapSettings.saveKey}
          </button>
          {#if hasMapKey}
            <button
              type="button"
              class="secondary"
              onclick={() => saveMapKey(null, "")}
            >
              {i18n.m.settings.mapSettings.removeKey}
            </button>
          {/if}
        </div>
        {#if !mapKey.trim()}
          <p class="muted">
            {i18n.m.settings.mapSettings.pasteAnEsriApiKeyAbove}
          </p>
        {/if}
        {#if answer?.card === "key"}
          <SaveResult problem={answer.problem} saved={answer.saved} />
        {/if}
      </form>

      <div class="form-card stack">
        <h2 class="form-heading">
          {i18n.m.settings.mapSettings.yourOwnPicture}
        </h2>
        <p class="muted">
          {i18n.m.settings.mapSettings.noKeyUploadAnAerialPhoto}
        </p>
        {#if pictureChangedAt}
          <img
            class="map-picture-preview"
            src="/api/settings/map/picture?v={encodeURIComponent(
              pictureChangedAt,
            )}"
            alt={i18n.m.settings.mapSettings.theNurseryFromAboveAsPlaces}
          />
          <fieldset class="day-picker">
            <legend class="field-label">
              {i18n.m.settings.mapSettings.drawPlacesOn}
            </legend>
            <div class="segmented two">
              <button
                type="button"
                aria-pressed={!onPicture}
                class:secondary={onPicture}
                onclick={() => usePicture(false)}
              >
                {hasMapKey
                  ? i18n.m.settings.mapSettings.satelliteMap
                  : i18n.m.settings.mapSettings.streetMap}
              </button>
              <button
                type="button"
                aria-pressed={onPicture}
                class:secondary={!onPicture}
                onclick={() => usePicture(true)}
              >
                {i18n.m.settings.mapSettings.thisPicture}
              </button>
            </div>
          </fieldset>
        {/if}
        <label class="file-link">
          <ImageUp size={16} aria-hidden="true" />
          {pictureChangedAt
            ? i18n.m.settings.mapSettings.replaceThePicture
            : i18n.m.settings.mapSettings.uploadAPicture}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onchange={upload}
          />
        </label>
        {#if pictureChangedAt}
          <button type="button" class="link-button" onclick={removePicture}>
            <Trash2 size={16} aria-hidden="true" />{i18n.m.settings.staff
              .removeThePicture}
          </button>
        {/if}
        {#if answer?.card === "picture"}
          <SaveResult problem={answer.problem} saved={answer.saved} />
        {/if}
      </div>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
