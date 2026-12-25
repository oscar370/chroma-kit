import { describe, expect, it } from "vitest";
import { converter, parse } from "./culori";

describe("culori entry point", () => {
  it.each(["rgb", "lrgb", "oklab", "oklch", "hsl"] as const)("registers the %s mode", (mode) => {
    expect(converter(mode)({ mode: "rgb", r: 1, g: 0, b: 0 })).toMatchObject({ mode });
  });

  it("parses the supported CSS functions", () => {
    expect(parse("oklch(62.8% 0.2577 29.23)")).toMatchObject({ mode: "oklch", l: 0.628 });
    expect(parse("hsl(120 100% 50%)")).toMatchObject({ mode: "hsl", h: 120 });
  });
});
