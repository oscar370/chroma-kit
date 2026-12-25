import { modeHsl, modeLrgb, modeOklab, modeOklch, modeRgb, useMode } from "culori/fn";

useMode(modeRgb);
useMode(modeLrgb);
useMode(modeOklab);
useMode(modeOklch);
useMode(modeHsl);

export { clampChroma, clampRgb, converter, differenceEuclidean, parse } from "culori/fn";
export type { Color } from "culori/fn";
