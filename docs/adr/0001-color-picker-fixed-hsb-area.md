# ADR 0001: Color picker with a fixed HSB area and format-only space selector

- **Status:** Accepted
- **Date:** 2026-12-20
- **Amended:** 2026-12-20 — added OKLCH as a fourth text format, sRGB gamut
  mapping, and the shared 8-bit RGB rule. The area renders with CSS gradients.
- **Amended:** 2026-12-20 — gamut mapping clips only rounding-level excess;
  hue preservation also covers external values; the picker passes state with
  `onchange` instead of `bind:`.
- **Amended:** 2026-12-24 — HSL and OKLCH conversions, gamut mapping and CSS
  parsing are delegated to culori; the rules above are unchanged.

## Context

Chroma Kit needs a color picker to choose the seed color fed to
`@material/material-color-utilities`. Its audience is developers, who mostly
paste an existing brand color and copy results in a specific text format.

Two reference designs were considered:

- **HeroUI `ColorArea`:** the color space (RGB, HSL, HSB) and the channels
  mapped to each axis are configurable. Changing the space changes what the
  canvas renders. The first `ColorArea` implementation (commit `aa4c20a`)
  followed this model (`colorSpace`, `xChannel`, `yChannel`).
- **RealTimeColors:** a fixed 2D area, a hue slider, and a text input whose
  format (HEX, RGB, HSL) is selected independently. The selector never changes
  the area.

### What the engine uses from the seed

In `@material/material-color-utilities@0.4.0`
(`dynamiccolor/dynamic_scheme.js`, `DynamicSchemePalettesDelegateImpl2021` and
`DynamicSchemePalettesDelegateImpl2025`), palettes are built with
`TonalPalette.fromHueAndChroma(sourceColorHct.hue, <fixed chroma>)` for most
variants:

| Variants                                                                                 | Seed hue | Seed chroma           | Seed tone                                                                              |
| ---------------------------------------------------------------------------------------- | -------- | --------------------- | -------------------------------------------------------------------------------------- |
| `TONAL_SPOT`, `NEUTRAL`, `VIBRANT`, `EXPRESSIVE`, `RAINBOW`, `FRUIT_SALAD`, `MONOCHROME` | Used     | Ignored (fixed value) | Ignored                                                                                |
| `CONTENT`, `FIDELITY`                                                                    | Used     | Used                  | Used for `primaryContainer` / `tertiaryContainer` (`color_spec_2021.js`, `isFidelity`) |

For 7 of 9 variants, including the default `TONAL_SPOT`, only the seed hue
affects the generated theme.

### The constant channel problem

A 2D area can only show two of a color's three channels; the third stays
constant. A picker therefore needs a slider for that channel, and the area and
slider must share channel state rather than a hex string: achromatic colors
(saturation 0, or brightness 0) lose their hue when converted to hex, so
round-tripping through hex makes the slider jump to 0° or stop responding.

## Decision

1. **The area is fixed to saturation × brightness (HSB)** and the slider
   always controls hue. `ColorArea` drops `colorSpace`, `xChannel` and
   `yChannel`.
2. **The format selector (HEX, RGB, HSL, OKLCH) only controls the text input
   format.** It does not affect the area, the slider, or the internal state.
   OKLCH is added to the RealTimeColors set because it is common in modern CSS.
3. **The shared state is always HSB** (`{ h, s, b }`), owned by the picker and
   passed to `ColorArea` and the hue slider, which report changes through
   `onchange`. The hex value is derived from it, never used to rebuild it after
   the picker's own changes: rounding to 8 bits would snap the state to a
   quantized color.
4. **Hue preservation happens in one place:** `rgbToHsb(rgb, previous)`, used
   for typed input and external value changes. When the color is achromatic,
   the previous hue (and saturation, for black) is kept.
5. **The input accepts any supported format** regardless of the selected one
   and reformats to the selected format on blur.
6. **Every format is derived from the same 8-bit RGB color** that becomes the
   seed hex, so switching format never changes the color. Each format uses the
   fewest decimals that still parse back to the same 8-bit color.
7. **OKLCH input outside the sRGB gamut is mapped by reducing chroma** while
   keeping lightness and hue, since the engine only accepts sRGB and relies
   mostly on hue. The only exception is excess at rounding level (OKLab
   distance below `0.001`), which is clipped: formatted text of an sRGB color
   near a gamut cusp, such as pure blue, lands just outside the gamut, and
   reducing chroma there would change the color noticeably. Implemented with
   culori's `clampRgb` (clip) and `clampChroma(color, "oklch")` (chroma
   reduction).
8. **`ColorArea` renders with CSS gradients** (black and white gradients over
   `hsl(h 100% 50%)`), which match the HSB formula within rounding. It needs
   `forced-color-adjust: none` so forced-colors mode keeps the background.
9. **Color science is delegated to [culori](https://culorijs.org/).** It
   converts between sRGB, HSL and OKLCH, maps to the gamut and parses CSS
   color functions. The app keeps only its own rules: which inputs are
   accepted (hex, `rgb()`, `hsl()` and `oklch()`, opaque and without `none`),
   the decimals of each text format, and the gamut mapping in point 7.
   `src/lib/color/culori.ts` is the only module that imports culori; it uses
   the tree-shakeable `culori/fn` entry and registers only the needed modes.
   HSB stays hand-written because hue preservation (point 4) is app logic.

## Alternatives considered

- **Configurable space and axes (HeroUI).** Rejected. It adds axis resolution,
  constant-channel detection, and channel conversion on space change, while
  only changing how chroma and tone are picked, which the engine discards for
  most variants. It does not increase control over the generated theme.
- **Sharing state through hex.** Rejected because of the achromatic hue loss
  described above.
- **Clipping each RGB channel** for out-of-gamut OKLCH. Rejected because it
  shifts hue.
- **CSS Color 4 gamut mapping.** Rejected. It clips once the result is within a
  just noticeable difference (OKLab distance `0.02`), which shifts the hue of
  light, low-chroma colors by up to ~20°. This is also what culori's
  `toGamut` implements, so it is not used.
- **Hand-written conversions and parser** (the first implementation).
  Replaced. They needed OKLab matrices, linear sRGB transfer functions, a
  chroma bisection and a tokenizer, all hard to review without color science
  background. Verified against all 16.7M sRGB colors, culori round-trips every
  text format, produces identical HEX, RGB and HSL text, and differs from the
  previous OKLCH text only in the last decimal for 0.24% of colors.

## Consequences

- Less code: `resolveAxes`, `constantChannel`, `defaultAxes`, and space
  conversion of channels are no longer needed by the picker.
- Switching format never changes what the user sees in the area.
- The RGB area mode disappears; RGB remains available as a text format.
- culori adds about 6 KB (gzip) to the bundle. Its parser also accepts `turn`
  and `rad` hue units, which is valid CSS.
- `@types/culori` declares channels as always defined, but `none` leaves them
  `undefined`, so the parser checks them explicitly.
- **Known limitation:** HSB hue is not HCT hue. Moving the area can slightly
  shift the HCT hue the engine sees, and for most variants moving the area has
  little visible effect on the theme. Both reference designs share this
  limitation.

## Revisit when

Extra sophistication should go towards exposing what the engine uses, not
towards configurable axes. Reconsider this ADR if the product needs:

- An HCT-based area (chroma × tone for a given hue), which matches the engine
  but has an irregular gamut boundary and would need canvas rendering again.
- Showing the seed's HCT values or warning when the selected variant ignores
  chroma and tone.
