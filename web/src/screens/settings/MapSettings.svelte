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
  let problem = $state("");
  let saved = $state("");

  const setProblem = (message: string) => (problem = message);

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

      try {
        const response = await fetch("/api/settings/map/picture", {
          method: "PUT",
          body: await shrinkPhoto(file, pictureSide),
        });
        problem = response.ok
          ? ""
          : i18n.m.settings.mapSettings.thatPictureCouldntBeUsedUse;
        saved = response.ok
          ? i18n.m.settings.mapSettings.thePictureHasBeenSavedAnd
          : "";
        await load();
      } finally {
        busy = false;
      }
    }, setProblem);

  const usePicture = (use: boolean) =>
    attempt(async () => {
      problem = "";
      const { response } = await api.PUT("/api/settings/map/use-picture", {
        body: { use },
      });
      if (!response.ok) {
        saved = "";
        problem = i18n.m.settings.mapSettings.thatChangeCouldntBeSavedJust;
        return;
      }
      saved = use
        ? i18n.m.settings.mapSettings.placesAreDrawnOnYourPicture
        : i18n.m.settings.mapSettings.placesAreDrawnOnTheMap;
      await load();
    }, setProblem);

  const removePicture = () => {
    if (!confirm(i18n.m.settings.mapSettings.removeThePicturePlacesDrawnOn)) {
      return;
    }

    return attempt(async () => {
      problem = "";
      const { response } = await api.DELETE("/api/settings/map/picture");
      if (!response.ok) {
        saved = "";
        problem = i18n.m.settings.mapSettings.thePictureCouldntBeRemovedJust;
        return;
      }
      saved = i18n.m.settings.mapSettings.thePictureHasBeenRemovedSo;
      await load();
    }, setProblem);
  };

  onMount(() => void load());

  const saveMapKey = (event: SubmitEvent | null, key: string) => {
    event?.preventDefault();

    return attempt(async () => {
      const { response } = await api.PUT("/api/settings/map", {
        body: { imageryKey: key },
      });
      saved = response.ok
        ? key
          ? i18n.m.settings.mapSettings.theSatelliteKeyHasBeenSaved
          : i18n.m.settings.mapSettings.theSatelliteKeyHasBeenRemoved
        : "";
      problem = response.ok
        ? ""
        : i18n.m.settings.mapSettings.thatDoesntLookLikeAnEsri;
      mapKey = "";
      await load();
    }, setProblem);
  };
</script>

<main>
  <PageHeader title={i18n.m.settings.mapSettings.map} />
  <p class="muted">
    {i18n.m.settings.mapSettings.thisSetsThePictureBehindThe}
  </p>

  {#if loader.loading}
    <Loading text={i18n.m.settings.mapSettings.loadingMapSettings} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    {#if problem}<p class="problem" role="alert">{problem}</p>{/if}
    {#if saved}<p class="card done" role="status">{saved}</p>{/if}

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
      </div>
    </div>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>
