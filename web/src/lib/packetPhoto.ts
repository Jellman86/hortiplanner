import { i18n } from "./i18n";

export type PendingPhoto = { photoId: string; blob: Blob };

export async function uploadPacket(stockId: string, photo: PendingPhoto) {
  const response = await fetch(
    `/api/seed-stock/${stockId}/photos?photoId=${photo.photoId}`,
    { method: "POST", body: photo.blob },
  );
  if (response.ok) return "";
  if (response.status === 409)
    return i18n.m.production.packetPhoto.limitReached;
  if (response.status === 415 || response.status === 413)
    return i18n.m.production.packetPhoto.chooseSmaller;
  return i18n.m.production.packetPhoto.saveFailed;
}

export function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
