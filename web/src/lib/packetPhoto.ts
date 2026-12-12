export type PendingPhoto = { photoId: string; blob: Blob };

export async function uploadPacket(stockId: string, photo: PendingPhoto) {
  const response = await fetch(
    `/api/seed-stock/${stockId}/photos?photoId=${photo.photoId}`,
    { method: "POST", body: photo.blob },
  );
  if (response.ok) return "";
  if (response.status === 409)
    return "There may already be 30 photos. Remove one before adding another.";
  if (response.status === 415 || response.status === 413)
    return "Choose a smaller JPEG, PNG or WebP photo.";
  return "The photo couldn't be saved. Please try again.";
}

export function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
