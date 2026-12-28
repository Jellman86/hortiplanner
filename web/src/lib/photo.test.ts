import { describe, expect, it } from "vitest";
import {
  batchPhotoUrl,
  bumpPlantPhoto,
  cataloguePhotoUrl,
  plantOwnPhotoUrl,
  plantPhotoUrl,
  plantThumbUrl,
} from "./photo";

describe("photo addresses", () => {
  it("asks for a small copy of a plant's main picture for a thumbnail", () => {
    expect(plantThumbUrl("abc")).toBe("/api/plants/abc/photo?size=Small");
    expect(plantPhotoUrl("abc")).toBe("/api/plants/abc/photo");
  });

  it("busts browser caches for a plant after its photo changes without touching other plants", () => {
    expect(plantPhotoUrl("plant-1")).toBe("/api/plants/plant-1/photo");
    expect(bumpPlantPhoto("plant-1")).toBe(1);
    expect(plantPhotoUrl("plant-1")).toBe("/api/plants/plant-1/photo?v=1");
    expect(plantThumbUrl("plant-1")).toBe(
      "/api/plants/plant-1/photo?size=Small&v=1",
    );
    expect(plantThumbUrl("plant-2")).toBe(
      "/api/plants/plant-2/photo?size=Small",
    );
    expect(bumpPlantPhoto("plant-1")).toBe(2);
    expect(plantThumbUrl("plant-1")).toBe(
      "/api/plants/plant-1/photo?size=Small&v=2",
    );
  });

  it("asks for a place photo whole, or at the size it is shown", () => {
    expect(cataloguePhotoUrl("p1")).toBe("/api/catalogue-photos/p1");
    expect(cataloguePhotoUrl("p1", "Small")).toBe(
      "/api/catalogue-photos/p1?size=Small",
    );
    expect(cataloguePhotoUrl("p1", "Medium")).toBe(
      "/api/catalogue-photos/p1?size=Medium",
    );
  });

  it("asks for batch and plant strip photos whole, or at a thumbnail size", () => {
    expect(batchPhotoUrl("b1")).toBe("/api/batch-photos/b1");
    expect(batchPhotoUrl("b1", "Small")).toBe(
      "/api/batch-photos/b1?size=Small",
    );
    expect(plantOwnPhotoUrl("pp1")).toBe("/api/plant-photos/pp1");
    expect(plantOwnPhotoUrl("pp1", "Small")).toBe(
      "/api/plant-photos/pp1?size=Small",
    );
  });
});
