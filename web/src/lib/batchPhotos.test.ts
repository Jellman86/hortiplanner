import { describe, expect, it } from "vitest";
import { pendingPhotoHeading, photoCaption } from "./batchPhotos";

describe("photo captions", () => {
  it("gives the day and stage of a photo of the plants", () => {
    expect(
      photoCaption({ kind: "Growing", day: 12, stage: "Germinated" }),
    ).toBe("Day 12 · Germinated");
  });

  it("names what else a photo is of", () => {
    expect(photoCaption({ kind: "Packet", day: 1, stage: "Sown" })).toBe(
      "Day 1 · Seed packet",
    );
    expect(photoCaption({ kind: "Growing", day: null, stage: null })).toBe(
      "Photo",
    );
  });

  it("uses natural UK English sentences for unsaved photos", () => {
    expect(pendingPhotoHeading("Growing")).toBe(
      "This photo of the plants hasn't been saved yet.",
    );
    expect(pendingPhotoHeading("Packet")).toBe(
      "This seed packet photo hasn't been saved yet.",
    );
    expect(pendingPhotoHeading("Label")).toBe(
      "This label photo hasn't been saved yet.",
    );
    expect(pendingPhotoHeading("Packaging")).toBe(
      "This packaging photo hasn't been saved yet.",
    );
  });
});
