import { describe, expect, it } from "vitest";
import { packetLabel } from "./seedDisplay";

describe("packetLabel", () => {
  it("extracts a quoted cultivar name for the printed seed packet sleeve", () => {
    expect(packetLabel("Gazania 'New Day Tiger Stripes'")).toBe(
      "New Day Tiger Stripes",
    );
    expect(packetLabel("Tomato ‘Artisan Blush Tiger’")).toBe(
      "Artisan Blush Tiger",
    );
  });

  it("strips trailing seed counts when there is no quoted cultivar", () => {
    expect(packetLabel("Honeywort")).toBe("Honeywort");
    expect(packetLabel("Tomato Moneymaker, 250 seeds")).toBe(
      "Tomato Moneymaker",
    );
    expect(packetLabel("Wildflower mix approx. 10g")).toBe("Wildflower mix");
  });
});
