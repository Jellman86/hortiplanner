import type { BatchPhotoKind } from "./batchPhotos";

export interface PendingBatchPhoto {
  id: string;
  owner: string | null;
  batchId: string;
  containerId: string | null;
  trayLabel: string | null;
  kind: BatchPhotoKind;
  blob: Blob;
  previewUrl: string;
  uploading: boolean;
  problem: string;
}

let items = $state<PendingBatchPhoto[]>([]);
let listeningUnload = false;

function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (items.length > 0) {
    event.preventDefault();
    event.returnValue = "";
  }
}

function syncUnloadListener() {
  if (typeof window === "undefined") {
    return;
  }
  if (items.length > 0 && !listeningUnload) {
    window.addEventListener("beforeunload", warnBeforeUnload);
    listeningUnload = true;
  } else if (items.length === 0 && listeningUnload) {
    window.removeEventListener("beforeunload", warnBeforeUnload);
    listeningUnload = false;
  }
}

function revoke(photo: PendingBatchPhoto) {
  try {
    URL.revokeObjectURL(photo.previewUrl);
  } catch {
    // Already revoked or unavailable in tests.
  }
}

/** Every unsaved photo waiting on this device for one batch while the app stays open. */
export function pendingPhotosFor(
  batchId: string,
  owner: string | null,
  containerId: string | null = null,
): PendingBatchPhoto[] {
  return items.filter(
    (item) =>
      item.batchId === batchId &&
      item.owner === owner &&
      (containerId === null ||
        item.containerId === null ||
        item.containerId === containerId),
  );
}

/** Every unsaved photo waiting on this device for the signed-in person. */
export function allPendingPhotos(owner: string | null): PendingBatchPhoto[] {
  return items.filter((item) => item.owner === owner);
}

export function getPendingPhoto(id: string): PendingBatchPhoto | undefined {
  return items.find((item) => item.id === id);
}

export function addPendingPhoto(input: {
  owner: string | null;
  batchId: string;
  containerId: string | null;
  trayLabel: string | null;
  kind: BatchPhotoKind;
  blob: Blob;
}): PendingBatchPhoto {
  const entry: PendingBatchPhoto = {
    id: crypto.randomUUID(),
    owner: input.owner,
    batchId: input.batchId,
    containerId: input.containerId,
    trayLabel: input.trayLabel,
    kind: input.kind,
    blob: input.blob,
    previewUrl: URL.createObjectURL(input.blob),
    uploading: false,
    problem: "",
  };
  items = [...items, entry];
  syncUnloadListener();
  return entry;
}

export function updatePendingPhoto(
  id: string,
  patch: Partial<Pick<PendingBatchPhoto, "uploading" | "problem">>,
) {
  items = items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function removePendingPhoto(id: string) {
  const existing = items.find((item) => item.id === id);
  if (!existing) {
    return;
  }
  revoke(existing);
  items = items.filter((item) => item.id !== id);
  syncUnloadListener();
}

export function clearPendingPhotos(owner?: string | null) {
  const toRemove =
    owner === undefined ? items : items.filter((item) => item.owner === owner);
  for (const photo of toRemove) {
    revoke(photo);
  }
  items =
    owner === undefined ? [] : items.filter((item) => item.owner !== owner);
  syncUnloadListener();
}
