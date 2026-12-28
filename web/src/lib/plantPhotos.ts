import { i18n } from "./i18n";
import type { Schemas } from "./types";

export type PlantPhotoKind = Schemas["PlantPhotoKind"];

/** What a photo of a plant can show, in the order they're offered. */
export const plantPhotoKinds: {
  kind: PlantPhotoKind;
  readonly label: string;
}[] = [
  {
    kind: "Flower",
    get label() {
      return i18n.m.work.plantPhotos.kinds.Flower;
    },
  },
  {
    kind: "Foliage",
    get label() {
      return i18n.m.work.plantPhotos.kinds.Foliage;
    },
  },
  {
    kind: "Habit",
    get label() {
      return i18n.m.work.plantPhotos.kinds.Habit;
    },
  },
  {
    kind: "Label",
    get label() {
      return i18n.m.work.plantPhotos.kinds.Label;
    },
  },
  {
    kind: "Other",
    get label() {
      return i18n.m.work.plantPhotos.kinds.Other;
    },
  },
];

/** The words for a photo's kind, as shown under it. "Something else" reads better as "Photo" there. */
export function plantPhotoKindLabel(kind: PlantPhotoKind): string {
  const m = i18n.m.work.plantPhotos;
  return kind === "Other"
    ? m.fallbackKind
    : (plantPhotoKinds.find((item) => item.kind === kind)?.label ??
        m.fallbackKind);
}

/** What a screen reader says for a photo: its caption, or its kind if it has none. */
export function plantPhotoAlt(
  photo: { kind: PlantPhotoKind; caption?: string | null },
  plant: string,
): string {
  const m = i18n.m.work.plantPhotos;
  const what = photo.caption?.trim();
  return what
    ? i18n.t(m.altCaption, { plant, caption: what })
    : i18n.t(m.altKind, { kind: plantPhotoKindLabel(photo.kind), plant });
}

/** Why a photo couldn't be saved, from the server's answer. */
export function plantPhotoProblem(status: number): string {
  const m = i18n.m.work.plantPhotos.problems;
  switch (status) {
    case 409:
      return m.maxReached;
    case 413:
      return m.tooBig;
    case 415:
      return m.notAPhoto;
    case 0:
      return m.offline;
    default:
      return m.generic;
  }
}
