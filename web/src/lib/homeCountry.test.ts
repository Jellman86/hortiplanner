// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { homeCountry, rememberHomeCountry } from "./homeCountry";

let passports = true;
vi.mock("./features.svelte", () => ({ isOn: () => passports }));

beforeEach(() => {
  passports = true;
  localStorage.clear();
});

describe("homeCountry", () => {
  it("is Great Britain while UK plant passports are on", () => {
    rememberHomeCountry("IE");
    expect(homeCountry()).toBe("GB");
  });

  it("is left for the person to choose once they're off, then remembered", () => {
    passports = false;
    expect(homeCountry()).toBe("");
    rememberHomeCountry("ie ");
    expect(homeCountry()).toBe("IE");
  });

  it("doesn't remember half a code", () => {
    passports = false;
    rememberHomeCountry("I");
    expect(homeCountry()).toBe("");
  });
});
