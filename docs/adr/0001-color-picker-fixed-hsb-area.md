# ADR 0001: Color picker with a fixed HSB area and format-only space selector

- **Status:** Accepted
- **Date:** 2026-12-20
- **Amended:** 2026-12-20 — added OKLCH as a fourth text format, sRGB gamut
  mapping, and the shared 8-bit RGB rule. The area renders with CSS gradients.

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
   bound into `ColorArea` and the hue slider. The hex value is derived from it,
   never used to rebuild it while the user edits.
4. **Hue preservation happens in one place:** parsing typed input. When the
   parsed color is achromatic, the previous hue (and saturation, for black)
   is kept.
5. **The input accepts any supported format** regardless of the selected one
   and reformats to the selected format on blur.
6. **Every format is derived from the same 8-bit RGB color** that becomes the
   seed hex, so switching format never changes the color. Each format uses the
   fewest decimals that still parse back to the same 8-bit color.
7. **OKLCH input outside the sRGB gamut is mapped by reducing chroma** while
   keeping lightness and hue, since the engine only accepts sRGB and relies
   mostly on hue. Clipping each RGB channel is rejected because it shifts hue.
8. **`ColorArea` renders with CSS gradients** (black and white gradients over
   `hsl(h 100% 50%)`), which match the HSB formula within rounding. It needs
   `forced-color-adjust: none` so forced-colors mode keeps the background.

## Alternatives considered

- **Configurable space and axes (HeroUI).** Rejected. It adds axis resolution,
  constant-channel detection, and channel conversion on space change, while
  only changing how chroma and tone are picked, which the engine discards for
  most variants. It does not increase control over the generated theme.
- **Sharing state through hex.** Rejected because of the achromatic hue loss
  described above.

## Consequences

- Less code: `resolveAxes`, `constantChannel`, `defaultAxes`, and space
  conversion of channels are no longer needed by the picker.
- Switching format never changes what the user sees in the area.
- The RGB area mode disappears; RGB remains available as a text format.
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
