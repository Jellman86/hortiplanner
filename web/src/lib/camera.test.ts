import { describe, expect, it } from "vitest";
import { cameraProblem } from "./camera";

describe("a camera that doesn't start", () => {
  it("says why and what to do instead", () => {
    const words = (name: string) => cameraProblem(new DOMException("", name));
    expect(words("NotAllowedError")).toContain("isn't allowed to use");
    expect(words("NotAllowedError")).toContain("browser's settings");
    expect(words("NotFoundError")).toContain("couldn't find a camera");
    expect(words("NotReadableError")).toContain("another app");
  });

  it("offers the code and search whatever went wrong", () => {
    for (const error of [
      new DOMException("", "NotAllowedError"),
      new DOMException("", "NotFoundError"),
      new DOMException("", "NotReadableError"),
      new TypeError("undefined is not an object"),
      "nothing useful",
    ]) {
      expect(cameraProblem(error)).toContain(
        "type the code or search for the tray below",
      );
    }
  });
});
