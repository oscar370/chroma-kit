import { describe, expect, it } from "vitest";
import { hexToRgb, rgbToHex, roundRgb } from "./rgb";

describe("hexToRgb", () => {
  it("parses six- and three-digit hex, with or without #", () => {
    expect(hexToRgb("#6750a4")).toEqual({ r: 103, g: 80, b: 164 });
    expect(hexToRgb("6750A4")).toEqual({ r: 103, g: 80, b: 164 });
    expect(hexToRgb("#abc")).toEqual({ r: 170, g: 187, b: 204 });
    expect(hexToRgb("  #fff  ")).toEqual({ r: 255, g: 255, b: 255 });
  });

  it.each(["", "#", "#12345", "#1234567", "#ggg", "#abcd", "rgb(0 0 0)"])("rejects %j", (hex) => {
    expect(hexToRgb(hex)).toBeNull();
  });
});

describe("rgbToHex", () => {
  it("formats lowercase six-digit hex", () => {
    expect(rgbToHex({ r: 103, g: 80, b: 164 })).toBe("#6750a4");
    expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe("#000000");
  });

  it("rounds and clamps channels", () => {
    expect(rgbToHex({ r: 102.6, g: -4, b: 300 })).toBe("#6700ff");
  });
});

describe("roundRgb", () => {
  it("returns 8-bit integer channels", () => {
    expect(roundRgb({ r: 0.4, g: 127.5, b: 255.2 })).toEqual({ r: 0, g: 128, b: 255 });
  });
});
