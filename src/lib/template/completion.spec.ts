import type { Theme } from "#lib/theme/generate";
import { describe, expect, it } from "vitest";
import { completePath } from "./completion";

const THEME: Theme = {
  light: { primary: "#6750a4", onPrimary: "#ffffff" },
  dark: { primary: "#d0bcff" },
};

describe("completePath", () => {
  it.each([
    [[], ["theme"]],
    [["theme"], ["light", "dark"]],
    [
      ["theme", "light"],
      ["primary", "onPrimary"],
    ],
    [["theme", "dark"], ["primary"]],
  ])("completes %j", (path, names) => {
    expect(completePath(THEME, path)).toEqual(names);
  });

  it.each([
    [["color"]],
    [["theme", "sepia"]],
    [["theme", "toString"]],
    [["theme", "light", "primary"]],
  ])("has nothing after %j", (path) => {
    expect(completePath(THEME, path)).toEqual([]);
  });
});
