import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addPendingPhoto,
  allPendingPhotos,
  clearPendingPhotos,
  pendingPhotosFor,
  removePendingPhoto,
  updatePendingPhoto,
} from "./pendingPhotos.svelte";

describe("pendingPhotos store (item 12)", () => {
  afterEach(() => {
    clearPendingPhotos();
    vi.unstubAllGlobals();
  });

  it("keeps multiple unsaved photos per batch across remounts, isolates by person and warns on beforeunload", () => {
    const fakeWindow = new EventTarget();
    const revoked: string[] = [];
    let urlCounter = 0;
    vi.stubGlobal("window", fakeWindow);
    vi.stubGlobal("URL", {
      createObjectURL: () => `blob:photo-${++urlCounter}`,
      revokeObjectURL: (url: string) => revoked.push(url),
    });

    const first = addPendingPhoto({
      owner: "alex-id",
      batchId: "batch-1",
      containerId: "tray-1",
      trayLabel: "C000001",
      kind: "Growing",
      blob: new Blob(["a"], { type: "image/jpeg" }),
    });
    const second = addPendingPhoto({
      owner: "alex-id",
      batchId: "batch-1",
      containerId: "tray-1",
      trayLabel: "C000001",
      kind: "Packet",
      blob: new Blob(["b"], { type: "image/jpeg" }),
    });

    // Both unsaved photos stay available and isolated from other people.
    expect(pendingPhotosFor("batch-1", "alex-id")).toHaveLength(2);
    expect(pendingPhotosFor("batch-1", "sam-id")).toHaveLength(0);
    expect(allPendingPhotos("alex-id")).toHaveLength(2);

    // beforeunload warns while any unsaved photo exists.
    const beforeUnload = new Event("beforeunload", {
      cancelable: true,
    }) as Event & { returnValue: unknown };
    beforeUnload.returnValue = true;
    fakeWindow.dispatchEvent(beforeUnload);
    expect(beforeUnload.defaultPrevented).toBe(true);

    updatePendingPhoto(first.id, { problem: "No signal." });
    expect(pendingPhotosFor("batch-1", "alex-id")[0].problem).toBe(
      "No signal.",
    );

    // Removing one revokes only its URL and keeps the second photo.
    removePendingPhoto(first.id);
    expect(revoked).toEqual([first.previewUrl]);
    expect(pendingPhotosFor("batch-1", "alex-id").map((p) => p.id)).toEqual([
      second.id,
    ]);

    // Removing the last photo removes the beforeunload warning too.
    removePendingPhoto(second.id);
    expect(revoked).toEqual([first.previewUrl, second.previewUrl]);
    const cleanUnload = new Event("beforeunload", { cancelable: true });
    fakeWindow.dispatchEvent(cleanUnload);
    expect(cleanUnload.defaultPrevented).toBe(false);
  });

  it("isolates unsaved photos by containerId when two trays hold the same batch", () => {
    vi.stubGlobal("window", new EventTarget());
    let urlCounter = 0;
    vi.stubGlobal("URL", {
      createObjectURL: () => `blob:tray-photo-${++urlCounter}`,
      revokeObjectURL: () => {},
    });

    addPendingPhoto({
      owner: "alex-id",
      batchId: "shared-batch",
      containerId: "tray-a",
      trayLabel: "C000010",
      kind: "Growing",
      blob: new Blob(["a"], { type: "image/jpeg" }),
    });

    // Tray A sees its photo; Tray B (holding the same batch) sees none; batch-wide view (null) still sees it.
    expect(pendingPhotosFor("shared-batch", "alex-id", "tray-a")).toHaveLength(
      1,
    );
    expect(pendingPhotosFor("shared-batch", "alex-id", "tray-b")).toHaveLength(
      0,
    );
    expect(pendingPhotosFor("shared-batch", "alex-id", null)).toHaveLength(1);

    // A batch-level unsaved photo (containerId: null, e.g. from EditBatch or StartBatch without a tray id) still appears on the tray.
    addPendingPhoto({
      owner: "alex-id",
      batchId: "shared-batch",
      containerId: null,
      trayLabel: "C000010",
      kind: "Packet",
      blob: new Blob(["packet"], { type: "image/jpeg" }),
    });
    expect(pendingPhotosFor("shared-batch", "alex-id", "tray-a")).toHaveLength(
      2,
    );
  });
});
