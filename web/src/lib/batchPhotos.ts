import { formatNumber, i18n } from "./i18n";
import { stageLabel } from "./production";
import type { Schemas } from "./types";

export type BatchPhotoKind = Schemas["BatchPhotoKind"];

export const photoKinds: { kind: BatchPhotoKind; readonly label: string }[] = [
  {
    kind: "Growing",
    get label() {
      return i18n.m.tray.photos.kinds.Growing;
    },
  },
  {
    kind: "Packet",
    get label() {
      return i18n.m.tray.photos.kinds.Packet;
    },
  },
  {
    kind: "Label",
    get label() {
      return i18n.m.tray.photos.kinds.Label;
    },
  },
  {
    kind: "Packaging",
    get label() {
      return i18n.m.tray.photos.kinds.Packaging;
    },
  },
];

/** Under each photo in the strip: the day of the batch and its stage, or what the photo is of. */
export function photoCaption(photo: {
  kind: BatchPhotoKind;
  day?: number | string | null;
  stage?: Schemas["ProductionStage"] | null;
}): string {
  const day =
    photo.day == null
      ? ""
      : i18n.t(i18n.m.tray.photos.day, {
          day:
            typeof photo.day === "number"
              ? formatNumber(photo.day, i18n.locale)
              : photo.day,
        });
  const what =
    photo.kind === "Growing"
      ? photo.stage
        ? stageLabel(photo.stage)
        : ""
      : (photoKinds.find((item) => item.kind === photo.kind)?.label ?? "");

  return (
    [day, what].filter(Boolean).join(" · ") || i18n.m.tray.photos.photoFallback
  );
}

/** Plain heading for a batch photo kept in memory after an upload could not finish. */
export function pendingPhotoHeading(kind: BatchPhotoKind): string {
  return i18n.m.tray.photos.pending[kind];
}
