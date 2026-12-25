# Material Color Utilities API Reference

> Document written with the assistance of AI, based on version `0.4.0` of `@material/material-color-utilities`

API reference for the non-deprecated surface of
[`@material/material-color-utilities`](https://www.npmjs.com/package/@material/material-color-utilities)
(v0.4.0), the library that implements the Material Design 3 (M3) color system:
the HCT color space, tonal palettes, and dynamic color.

Every export is available from the package root:

```ts
import { Hct, SchemeTonalSpot, argbFromHex, hexFromArgb } from "@material/material-color-utilities";
```

Colors are represented as **ARGB** 32-bit integers (`0xff4285f4`), not as strings.
Use the conversion helpers in this document to move between ARGB and other formats.

> Deprecated APIs (`CorePalette`, the legacy `Scheme` class, and the deprecated static properties of `MaterialDynamicColors`) are intentionally omitted.

## Table of contents

- [Color conversions](#color-conversions)
  - [Color utilities](#color-utilities)
  - [Hex utilities](#hex-utilities)
  - [Math utilities](#math-utilities)
- [Color space](#color-space)
  - [Hct](#hct)
  - [Cam16](#cam16)
  - [ViewingConditions](#viewingconditions)
- [Tonal palettes](#tonal-palettes)
  - [TonalPalette](#tonalpalette)
- [Dynamic color](#dynamic-color)
  - [Variant](#variant)
  - [DynamicScheme](#dynamicscheme)
  - [Scheme subclasses](#scheme-subclasses)
  - [DynamicColor](#dynamiccolor)
  - [MaterialDynamicColors](#materialdynamiccolors)
- [Theming helpers](#theming-helpers)
- [Contrast](#contrast)
- [Blending](#blending)
- [Color temperature](#color-temperature)
- [Dislike analysis](#dislike-analysis)
- [Quantization and color scoring](#quantization-and-color-scoring)
- [Image utilities](#image-utilities)

---

## Color conversions

### Color utilities

From `utils/color_utils`:

```ts
// RGB <-> ARGB
argbFromRgb(red: number, green: number, blue: number): number;
argbFromLinrgb(linrgb: number[]): number;
alphaFromArgb(argb: number): number;
redFromArgb(argb: number): number;
greenFromArgb(argb: number): number;
blueFromArgb(argb: number): number;
isOpaque(argb: number): boolean;

// XYZ <-> ARGB
argbFromXyz(x: number, y: number, z: number): number;
xyzFromArgb(argb: number): number[];

// L*a*b* <-> ARGB
argbFromLab(l: number, a: number, b: number): number;
labFromArgb(argb: number): number[];

// L* / luminance
argbFromLstar(lstar: number): number;
lstarFromArgb(argb: number): number;
yFromLstar(lstar: number): number;
lstarFromY(y: number): number;

// Gamma linearization

/**
 * Linearizes an RGB component (0 <= rgbComponent <= 255).
 * Returns a linear value between 0.0 and 100.0.
 */
linearized(rgbComponent: number): number;

/**
 * Delinearizes a linear RGB component (0.0 <= rgbComponent <= 100.0).
 * Returns a value between 0 and 255.
 */
delinearized(rgbComponent: number): number;

/** Standard white point; white on a sunny day. */
whitePointD65(): number[];
```

### Hex utilities

From `utils/string_utils`:

```ts
/** ARGB -> hex string, e.g. "#ff0000". */
hexFromArgb(argb: number): string;

/**
 * Hex string -> ARGB.
 * Accepts strings with or without a leading "#", and 3, 6, or 8 hex characters.
 */
argbFromHex(hex: string): number;
```

### Math utilities

From `utils/math_utils`:

```ts
/** 1 if num > 0, -1 if num < 0, and 0 if num === 0. */
signum(num: number): number;

/** Linear interpolation. Returns start when amount is 0 and stop when amount is 1. */
lerp(start: number, stop: number, amount: number): number;

/** Clamps an integer between two integers. */
clampInt(min: number, max: number, input: number): number;

/** Clamps a floating-point number between two floating-point numbers. */
clampDouble(min: number, max: number, input: number): number;

/** Normalizes degrees to an integer in [0, 360). */
sanitizeDegreesInt(degrees: number): number;

/** Normalizes degrees to a floating-point number in [0.0, 360.0). */
sanitizeDegreesDouble(degrees: number): number;

/**
 * Direction of the shortest rotation from one angle to another.
 * Returns -1 for decreasing, 1 for increasing; returns 1 when 180 degrees apart.
 */
rotationDirection(from: number, to: number): number;

/** Distance between two points on a circle, in degrees. */
differenceDegrees(a: number, b: number): number;

/** Multiplies a 1x3 row vector by a 3x3 matrix. */
matrixMultiply(row: number[], matrix: number[][]): number[];
```

---

## Color space

### Hct

Hue, Chroma, Tone — a perceptually accurate color measurement system that can
also render how colors appear under different lighting.

```ts
class Hct {
  /** hue in [0, 360); chroma >= 0; tone in [0, 100]. Invalid values are corrected. */
  static from(hue: number, chroma: number, tone: number): Hct;

  /** ARGB representation of a color in default viewing conditions. */
  static fromInt(argb: number): Hct;

  toInt(): number;

  /** Hue in degrees, [0, 360). */
  get hue(): number;
  set hue(newHue: number);

  /** Informally: colorfulness / intensity. */
  get chroma(): number;
  set chroma(newChroma: number);

  /** Lightness in [0, 100]. */
  get tone(): number;
  set tone(newTone: number);

  /** Sets a property by name: "hue", "chroma", or "tone". */
  setValue(propertyName: string, value: number): void;

  /** Translates the color into different viewing conditions. */
  inViewingConditions(vc: ViewingConditions): Hct;

  static isBlue(hue: number): boolean;
  static isYellow(hue: number): boolean;
  static isCyan(hue: number): boolean;

  toString(): string;
}
```

Reading and writing `hue`, `chroma`, or `tone` may reduce chroma if the new
combination falls outside the gamut for the given hue and tone.

### Cam16

CAM16 color appearance model, including the CAM16-UCS coordinates
(`jstar`, `astar`, `bstar`).

```ts
class Cam16 {
  readonly hue: number;
  readonly chroma: number;
  readonly j: number;
  readonly q: number;
  readonly m: number;
  readonly s: number;
  readonly jstar: number;
  readonly astar: number;
  readonly bstar: number;

  static fromInt(argb: number): Cam16;
  static fromIntInViewingConditions(argb: number, viewingConditions: ViewingConditions): Cam16;

  static fromJch(j: number, c: number, h: number): Cam16;
  static fromJchInViewingConditions(
    j: number,
    c: number,
    h: number,
    viewingConditions: ViewingConditions
  ): Cam16;

  static fromUcs(jstar: number, astar: number, bstar: number): Cam16;
  static fromUcsInViewingConditions(
    jstar: number,
    astar: number,
    bstar: number,
    viewingConditions: ViewingConditions
  ): Cam16;

  static fromXyzInViewingConditions(
    x: number,
    y: number,
    z: number,
    viewingConditions: ViewingConditions
  ): Cam16;

  /** Distance in CAM16-UCS space. */
  distance(other: Cam16): number;

  toInt(): number;

  /** ARGB representation of this color under the given viewing conditions. */
  viewed(viewingConditions: ViewingConditions): number;

  xyzInViewingConditions(viewingConditions: ViewingConditions): number[];
}
```

### ViewingConditions

The lighting environment in which a color is observed.

```ts
class ViewingConditions {
  static readonly DEFAULT: ViewingConditions;

  static make(
    whitePoint?: number[], // default: D65
    adaptingLuminance?: number, // default: 11.72 (about 200 lux)
    backgroundLstar?: number, // default: 50.0
    surround?: number, // default: 2.0
    discountingIlluminant?: boolean // default: false
  ): ViewingConditions;
}
```

`surround`: 0 is pitch dark (theater), 1.0 is a dim room, 2.0 means no
difference between the lighting on the color and around it.

---

## Tonal palettes

### TonalPalette

A palette of colors with constant hue and chroma that vary only in tone.

```ts
class TonalPalette {
  readonly hue: number;
  readonly chroma: number;
  readonly keyColor: Hct;

  /** Tones matching the color's hue and chroma. */
  static fromInt(argb: number): TonalPalette;
  static fromHct(hct: Hct): TonalPalette;
  static fromHueAndChroma(hue: number, chroma: number): TonalPalette;

  /** ARGB representation of the color with the given tone (0..100). */
  tone(tone: number): number;

  /** HCT representation of the color with the given tone. */
  getHct(tone: number): Hct;
}
```

Example:

```ts
const palette = TonalPalette.fromInt(argbFromHex("#ff0000"));
const tone40 = palette.tone(40);
console.log(hexFromArgb(tone40));
```

---

## Dynamic color

The dynamic color system resolves a set of color roles for a UI state (light or
dark mode, contrast level, and theme variant).

### Variant

Theme style, as an enum:

```ts
enum Variant {
  MONOCHROME,
  NEUTRAL,
  TONAL_SPOT,
  VIBRANT,
  EXPRESSIVE,
  FIDELITY,
  CONTENT,
  RAINBOW,
  FRUIT_SALAD,
}
```

Numeric values: `MONOCHROME = 0`, `NEUTRAL = 1`, `TONAL_SPOT = 2`,
`VIBRANT = 3`, `EXPRESSIVE = 4`, `FIDELITY = 5`, `CONTENT = 6`,
`RAINBOW = 7`, `FRUIT_SALAD = 8`.

### DynamicScheme

Describes the current UI state and exposes the resolved colors for every
Material role.

```ts
class DynamicScheme {
  static readonly DEFAULT_SPEC_VERSION = "2021";
  static readonly DEFAULT_PLATFORM = "phone";

  sourceColorHct: Hct;
  readonly sourceColorArgb: number;
  readonly variant: Variant;
  readonly contrastLevel: number; // -1..1; 0 is standard
  readonly isDark: boolean;
  readonly platform: Platform; // "phone" | "watch"
  readonly specVersion: SpecVersion; // "2021" | "2025"

  readonly primaryPalette: TonalPalette;
  readonly secondaryPalette: TonalPalette;
  readonly tertiaryPalette: TonalPalette;
  readonly neutralPalette: TonalPalette;
  readonly neutralVariantPalette: TonalPalette;
  errorPalette: TonalPalette;
  readonly colors: MaterialDynamicColors;

  constructor(args: {
    sourceColorHct: Hct;
    variant: Variant;
    contrastLevel: number;
    isDark: boolean;
    platform?: Platform;
    specVersion?: SpecVersion;
    primaryPalette?: TonalPalette;
    secondaryPalette?: TonalPalette;
    tertiaryPalette?: TonalPalette;
    neutralPalette?: TonalPalette;
    neutralVariantPalette?: TonalPalette;
    errorPalette?: TonalPalette;
  });

  /** Returns the ARGB color for a DynamicColor in this scheme. */
  getArgb(dynamicColor: DynamicColor): number;

  /** Returns the HCT color for a DynamicColor in this scheme. */
  getHct(dynamicColor: DynamicColor): Hct;

  static getPiecewiseHue(sourceColorHct: Hct, hueBreakpoints: number[], hues: number[]): number;
  static getRotatedHue(sourceColorHct: Hct, hueBreakpoints: number[], rotations: number[]): number;

  toString(): string;
}
```

Color-role getters on `DynamicScheme` (all return ARGB `number`):

- Palette key colors: `primaryPaletteKeyColor`, `secondaryPaletteKeyColor`,
  `tertiaryPaletteKeyColor`, `neutralPaletteKeyColor`,
  `neutralVariantPaletteKeyColor`, `errorPaletteKeyColor`
- Background/surface: `background`, `onBackground`, `surface`, `surfaceDim`,
  `surfaceBright`, `surfaceContainerLowest`, `surfaceContainerLow`,
  `surfaceContainer`, `surfaceContainerHigh`, `surfaceContainerHighest`,
  `onSurface`, `surfaceVariant`, `onSurfaceVariant`, `inverseSurface`,
  `inverseOnSurface`, `outline`, `outlineVariant`, `shadow`, `scrim`,
  `surfaceTint`
- Primary: `primary`, `primaryDim`, `onPrimary`, `primaryContainer`,
  `onPrimaryContainer`, `primaryFixed`, `primaryFixedDim`, `onPrimaryFixed`,
  `onPrimaryFixedVariant`, `inversePrimary`
- Secondary: `secondary`, `secondaryDim`, `onSecondary`, `secondaryContainer`,
  `onSecondaryContainer`, `secondaryFixed`, `secondaryFixedDim`,
  `onSecondaryFixed`, `onSecondaryFixedVariant`
- Tertiary: `tertiary`, `tertiaryDim`, `onTertiary`, `tertiaryContainer`,
  `onTertiaryContainer`, `tertiaryFixed`, `tertiaryFixedDim`,
  `onTertiaryFixed`, `onTertiaryFixedVariant`
- Error: `error`, `errorDim`, `onError`, `errorContainer`, `onErrorContainer`

### Scheme subclasses

Instantiate the subclass corresponding to the desired theme style. Every
constructor has the same signature:

```ts
constructor(
  sourceColorHct: Hct,
  isDark: boolean,
  contrastLevel: number,
  specVersion?: SpecVersion,
  platform?: Platform
);
```

| Class              | Behavior                                                                            |
| ------------------ | ----------------------------------------------------------------------------------- |
| `SchemeTonalSpot`  | Low-to-medium colorfulness; default Material You theme on Android 12/13.            |
| `SchemeVibrant`    | Maxes out colorfulness at each position in the primary palette.                     |
| `SchemeExpressive` | Intentionally detached from the source color.                                       |
| `SchemeFidelity`   | Places the source color in `primaryContainer`; maintains constant appearance.       |
| `SchemeContent`    | Places the source color in `primaryContainer` (content-based); constant appearance. |
| `SchemeMonochrome` | Grayscale theme.                                                                    |
| `SchemeNeutral`    | Near-grayscale theme.                                                               |
| `SchemeRainbow`    | Playful theme where the source color's hue does not appear.                         |
| `SchemeFruitSalad` | Playful theme where the source color's hue does not appear.                         |

`SpecVersion` is `"2021" | "2025"` and `Platform` is `"phone" | "watch"`.

Example:

```ts
import { Hct, SchemeTonalSpot, argbFromHex, hexFromArgb } from "@material/material-color-utilities";

const seed = Hct.fromInt(argbFromHex("#ff0000"));
const light = new SchemeTonalSpot(seed, false, 0);
const dark = new SchemeTonalSpot(seed, true, 0);

console.log(hexFromArgb(light.primary));
console.log(hexFromArgb(light.onPrimaryContainer));
console.log(hexFromArgb(dark.surface));
```

### DynamicColor

A color that resolves itself based on a `DynamicScheme`. It is a recipe
(palette + tone + background constraints), not a fixed color.

```ts
class DynamicColor {
  readonly name: string;
  readonly palette: (scheme: DynamicScheme) => TonalPalette;
  readonly tone: (scheme: DynamicScheme) => number;
  readonly isBackground: boolean;
  readonly chromaMultiplier?: (scheme: DynamicScheme) => number;
  readonly background?: (scheme: DynamicScheme) => DynamicColor | undefined;
  readonly secondBackground?: (scheme: DynamicScheme) => DynamicColor | undefined;
  readonly toneDeltaPair?: (scheme: DynamicScheme) => ToneDeltaPair | undefined;

  /** Create a DynamicColor from a TonalPalette and an HCT tone. */
  static fromPalette(args: {
    name?: string;
    palette: (scheme: DynamicScheme) => TonalPalette;
    tone?: (scheme: DynamicScheme) => number;
    chromaMultiplier?: (scheme: DynamicScheme) => number;
    isBackground?: boolean;
    background?: (scheme: DynamicScheme) => DynamicColor | undefined;
    secondBackground?: (scheme: DynamicScheme) => DynamicColor | undefined;
    contrastCurve?: (scheme: DynamicScheme) => ContrastCurve | undefined;
    toneDeltaPair?: (scheme: DynamicScheme) => ToneDeltaPair | undefined;
  }): DynamicColor;

  static getInitialToneFromBackground(
    background?: (scheme: DynamicScheme) => DynamicColor | undefined
  ): (scheme: DynamicScheme) => number;

  constructor(
    name: string,
    palette: (scheme: DynamicScheme) => TonalPalette,
    tone: (scheme: DynamicScheme) => number,
    isBackground: boolean,
    chromaMultiplier?: (scheme: DynamicScheme) => number,
    background?: (scheme: DynamicScheme) => DynamicColor | undefined,
    secondBackground?: (scheme: DynamicScheme) => DynamicColor | undefined,
    contrastCurve?: (scheme: DynamicScheme) => ContrastCurve | undefined,
    toneDeltaPair?: (scheme: DynamicScheme) => ToneDeltaPair | undefined
  );

  clone(): DynamicColor;
  clearCache(): void;

  getArgb(scheme: DynamicScheme): number;
  getHct(scheme: DynamicScheme): Hct;
  getTone(scheme: DynamicScheme): number;

  static foregroundTone(bgTone: number, ratio: number): number;
  static tonePrefersLightForeground(tone: number): boolean;
  static toneAllowsLightForeground(tone: number): boolean;
  static enableLightForeground(tone: number): number;
}

/**
 * Returns a new DynamicColor with the same base definition but extended
 * constraints for the given spec version.
 */
function extendSpecVersion(
  originalColor: DynamicColor,
  specVersion: SpecVersion,
  extendedColor: DynamicColor
): DynamicColor;
```

> `ContrastCurve` and `ToneDeltaPair` are internal types used in the callback
> signatures; you normally consume them through the `MaterialDynamicColors`
> helpers rather than constructing them directly.

### MaterialDynamicColors

Provides the `DynamicColor` definitions for all Material roles. Use the
**instance methods** (`new MaterialDynamicColors()`):

```ts
class MaterialDynamicColors {
  static contentAccentToneDelta: number;

  highestSurface(s: DynamicScheme): DynamicColor;

  primaryPaletteKeyColor(): DynamicColor;
  secondaryPaletteKeyColor(): DynamicColor;
  tertiaryPaletteKeyColor(): DynamicColor;
  neutralPaletteKeyColor(): DynamicColor;
  neutralVariantPaletteKeyColor(): DynamicColor;
  errorPaletteKeyColor(): DynamicColor;

  background(): DynamicColor;
  onBackground(): DynamicColor;
  surface(): DynamicColor;
  surfaceDim(): DynamicColor;
  surfaceBright(): DynamicColor;
  surfaceContainerLowest(): DynamicColor;
  surfaceContainerLow(): DynamicColor;
  surfaceContainer(): DynamicColor;
  surfaceContainerHigh(): DynamicColor;
  surfaceContainerHighest(): DynamicColor;
  onSurface(): DynamicColor;
  surfaceVariant(): DynamicColor;
  onSurfaceVariant(): DynamicColor;
  outline(): DynamicColor;
  outlineVariant(): DynamicColor;
  inverseSurface(): DynamicColor;
  inverseOnSurface(): DynamicColor;
  shadow(): DynamicColor;
  scrim(): DynamicColor;
  surfaceTint(): DynamicColor;

  primary(): DynamicColor;
  primaryDim(): DynamicColor | undefined;
  onPrimary(): DynamicColor;
  primaryContainer(): DynamicColor;
  onPrimaryContainer(): DynamicColor;
  inversePrimary(): DynamicColor;
  primaryFixed(): DynamicColor;
  primaryFixedDim(): DynamicColor;
  onPrimaryFixed(): DynamicColor;
  onPrimaryFixedVariant(): DynamicColor;

  secondary(): DynamicColor;
  secondaryDim(): DynamicColor | undefined;
  onSecondary(): DynamicColor;
  secondaryContainer(): DynamicColor;
  onSecondaryContainer(): DynamicColor;
  secondaryFixed(): DynamicColor;
  secondaryFixedDim(): DynamicColor;
  onSecondaryFixed(): DynamicColor;
  onSecondaryFixedVariant(): DynamicColor;

  tertiary(): DynamicColor;
  tertiaryDim(): DynamicColor | undefined;
  onTertiary(): DynamicColor;
  tertiaryContainer(): DynamicColor;
  onTertiaryContainer(): DynamicColor;
  tertiaryFixed(): DynamicColor;
  tertiaryFixedDim(): DynamicColor;
  onTertiaryFixed(): DynamicColor;
  onTertiaryFixedVariant(): DynamicColor;

  error(): DynamicColor;
  errorDim(): DynamicColor | undefined;
  onError(): DynamicColor;
  errorContainer(): DynamicColor;
  onErrorContainer(): DynamicColor;

  allColors: DynamicColor[];
}
```

You can also resolve any definition against a scheme with `getArgb`:

```ts
const scheme = new SchemeTonalSpot(seed, false, 0);
const colors = new MaterialDynamicColors();

const primary = colors.primary().getArgb(scheme);
const onPrimary = colors.onPrimary().getArgb(scheme);
```

---

## Theming helpers

From `utils/theme_utils`:

```ts
interface CustomColor {
  value: number;
  name: string;
  blend: boolean;
}

interface ColorGroup {
  color: number;
  onColor: number;
  colorContainer: number;
  onColorContainer: number;
}

interface CustomColorGroup {
  color: CustomColor;
  value: number;
  light: ColorGroup;
  dark: ColorGroup;
}

interface Theme {
  source: number;
  schemes: { light: Scheme; dark: Scheme };
  palettes: {
    primary: TonalPalette;
    secondary: TonalPalette;
    tertiary: TonalPalette;
    neutral: TonalPalette;
    neutralVariant: TonalPalette;
    error: TonalPalette;
  };
  customColors: CustomColorGroup[];
}

/** Generate a theme from a source ARGB color. */
function themeFromSourceColor(source: number, customColors?: CustomColor[]): Theme;

/** Generate a theme from an image element. */
function themeFromImage(image: HTMLImageElement, customColors?: CustomColor[]): Promise<Theme>;

/** Generate a custom color group from a source color and a target color. */
function customColor(source: number, color: CustomColor): CustomColorGroup;

/**
 * Apply a theme to an element by writing CSS custom properties.
 */
function applyTheme(
  theme: Theme,
  options?: {
    dark?: boolean;
    target?: HTMLElement;
    brightnessSuffix?: boolean;
    paletteTones?: number[];
  }
): void;
```

Example:

```ts
import { applyTheme, argbFromHex, themeFromSourceColor } from "@material/material-color-utilities";

const theme = themeFromSourceColor(argbFromHex("#f82506"), [
  { name: "custom-1", value: argbFromHex("#ff0000"), blend: true },
]);

const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

applyTheme(theme, { target: document.body, dark: systemDark });
```

---

## Contrast

From `contrast/contrast`:

```ts
class Contrast {
  /** Contrast ratio between two tones, from 1 to 21. */
  static ratioOfTones(toneA: number, toneB: number): number;
  static ratioOfYs(y1: number, y2: number): number;

  /** Returns a tone >= tone that ensures the requested ratio, or -1 if impossible. */
  static lighter(tone: number, ratio: number): number;

  /** Returns a tone <= tone that ensures the requested ratio, or -1 if impossible. */
  static darker(tone: number, ratio: number): number;

  /** Like lighter(), but always returns a tone in [0, 100] (100 when impossible). */
  static lighterUnsafe(tone: number, ratio: number): number;

  /** Like darker(), but always returns a tone in [0, 100] (0 when impossible). */
  static darkerUnsafe(tone: number, ratio: number): number;
}
```

---

## Blending

From `blend/blend`:

```ts
class Blend {
  /** Shifts designColor's HCT hue towards sourceColor's HCT hue. */
  static harmonize(designColor: number, sourceColor: number): number;

  /** Blends only the hue; chroma and tone stay constant. amount is in [0, 1]. */
  static hctHue(from: number, to: number, amount: number): number;

  /** Blends in CAM16-UCS space; hue, chroma, and tone may change. amount is in [0, 1]. */
  static cam16Ucs(from: number, to: number, amount: number): number;
}
```

---

## Color temperature

From `temperature/temperature_cache`:

```ts
class TemperatureCache {
  constructor(input: Hct);

  get hctsByTemp(): Hct[];
  get warmest(): Hct;
  get coldest(): Hct;

  /** A set of colors with differing hues, equidistant in temperature. */
  analogous(count?: number, divisions?: number): Hct[];

  /** A color that complements the input color aesthetically. */
  get complement(): Hct;

  /** Temperature relative to all colors with the same chroma and tone, in [0, 1]. */
  relativeTemperature(hct: Hct): number;
  get inputRelativeTemperature(): number;

  get tempsByHct(): Map<Hct, number>;
  get hctsByHue(): Hct[];

  static isBetween(angle: number, a: number, b: number): boolean;

  /** Raw temperature: values below 0 are cool, above 0 are warm. */
  static rawTemperature(color: Hct): number;
}
```

---

## Dislike analysis

From `dislike/dislike_analyzer`:

```ts
class DislikeAnalyzer {
  /** Whether the color is a universally disliked dark yellow-green. */
  static isDisliked(hct: Hct): boolean;

  /** Lightens a disliked color; returns the input unchanged otherwise. */
  static fixIfDisliked(hct: Hct): Hct;
}
```

---

## Quantization and color scoring

### Quantizers

Used to reduce the number of distinct colors (for example, extracted from an
image). Pixel inputs are ARGB `number[]` values.

```ts
// Recommended quantizer: Wu initialization + weighted square means K-means.
class QuantizerCelebi {
  static quantize(pixels: number[], maxColors: number): Map<number, number>;
}

class QuantizerMap {
  static quantize(pixels: number[]): Map<number, number>;
}

// Weighted square means K-means.
class QuantizerWsmeans {
  static quantize(
    inputPixels: number[],
    startingClusters: number[],
    maxColors: number
  ): Map<number, number>;
}

// Wu's recursive RGB-cube splitting.
class QuantizerWu {
  constructor();
  quantize(pixels: number[], maxColors: number): number[];
}
```

### Score

Ranks colors by suitability for use in a UI theme.

```ts
class Score {
  static score(
    colorsToPopulation: Map<number, number>,
    options?: {
      desired?: number;
      fallbackColorARGB?: number;
      filter?: boolean;
    }
  ): number[];
}
```

Returns colors sorted from most to least suitable. Always returns at least one
color (Google Blue is used as a fallback if none are suitable).

---

## Image utilities

From `utils/image_utils`:

```ts
/** Extract a source color from an HTMLImageElement. */
function sourceColorFromImage(image: HTMLImageElement): Promise<number>;

/** Extract a source color from raw RGBA image bytes. */
function sourceColorFromImageBytes(imageBytes: Uint8ClampedArray): number;
```

Both return the color most suitable for creating a UI theme.
