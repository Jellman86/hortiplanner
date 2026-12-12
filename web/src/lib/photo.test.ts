import { describe, expect, it } from "vitest";
import { cataloguePhotoUrl, plantThumbUrl } from "./photo";

describe("photo addresses", () => {
  it("asks for a small copy of a plant's main picture for a thumbnail", () => {
    expect(plantThumbUrl("abc")).toBe("/api/plants/abc/photo?size=Small");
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
});
