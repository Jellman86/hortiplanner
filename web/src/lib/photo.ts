/** Phone photos are huge. A packet or label stays readable at this size. */
const longestSide = 1600;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Not a picture this browser can read."));
    image.src = url;
  });
}

/** Scales a photo down for upload. If the browser can't, the server still checks the original. */
export async function shrinkPhoto(
  file: File,
  longest = longestSide,
): Promise<Blob> {
  const url = URL.createObjectURL(file);

  try {
    const image = await loadImage(url);
    const scale = Math.min(
      1,
      longest / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas
      .getContext("2d")
      ?.drawImage(image, 0, 0, canvas.width, canvas.height);

    const shrunk = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );

    return shrunk ?? file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The sizes the server makes copies at: Small for thumbnails, Medium for the faint photo behind a card. */
export type PictureSize = "Small" | "Medium";

const plantPhotoVersions = new Map<string, number>();

/** Bumps a plant's photo version after adding, changing, removing or hiding its main picture so thumbnails refresh immediately. */
export function bumpPlantPhoto(plantId: string): number {
  const next = (plantPhotoVersions.get(plantId) ?? 0) + 1;
  plantPhotoVersions.set(plantId, next);
  return next;
}

/** A plant's main picture, whole or as a smaller copy, carrying the latest revision after any in-session change. */
export function plantPhotoUrl(plantId: string, size?: PictureSize): string {
  const version = plantPhotoVersions.get(plantId) ?? 0;
  const query = new URLSearchParams();
  if (size) query.set("size", size);
  if (version > 0) query.set("v", String(version));
  const suffix = query.toString();
  return suffix
    ? `/api/plants/${plantId}/photo?${suffix}`
    : `/api/plants/${plantId}/photo`;
}

/**
 * A plant's main picture as a thumbnail. Lists show dozens at once, each a few centimetres across, so they ask for a
 * small copy rather than the photo as it was taken.
 */
export const plantThumbUrl = (plantId: string): string =>
  plantPhotoUrl(plantId, "Small");

/** A photo of a place or pot size, whole, or as a smaller copy for a thumbnail or a card's background. */
export const cataloguePhotoUrl = (
  photoId: string,
  size?: PictureSize,
): string =>
  size
    ? `/api/catalogue-photos/${photoId}?size=${size}`
    : `/api/catalogue-photos/${photoId}`;

/** A photo of a batch, whole, or as a smaller copy for a thumbnail strip. */
export const batchPhotoUrl = (photoId: string, size?: PictureSize): string =>
  size
    ? `/api/batch-photos/${photoId}?size=${size}`
    : `/api/batch-photos/${photoId}`;

/** One of a plant's own photos, whole, or as a smaller copy for a thumbnail strip. */
export const plantOwnPhotoUrl = (
  photoId: string,
  size?: PictureSize,
): string =>
  size
    ? `/api/plant-photos/${photoId}?size=${size}`
    : `/api/plant-photos/${photoId}`;
