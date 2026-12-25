# Chroma Kit

A SvelteKit app for generating and exporting Material Design 3 color themes. It
produces template-based exports of color palettes computed by the Material Color
Utilities engine, either from a single seed color or extracted from an image,
with control over the engine's construction parameters (contrast, tonal
variants, dark mode, spec version, platform, etc.). Inspired by RealTimeColors.

## Stack

- **Runtime / package manager:** [Bun](https://bun.sh)
- **Framework:** [SvelteKit](https://svelte.dev/docs/kit) on [Svelte 5](https://svelte.dev/) (runes mode enforced)
- **Language:** TypeScript (strict mode)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) + [daisyUI v5](https://daisyui.com/)
- **Icons:** [Lucide](https://lucide.dev/) through `@lucide/svelte`
- **Color engine:** [`@material/material-color-utilities`](https://github.com/material-foundation/material-color-utilities)
- **Color conversions:** [culori](https://culorijs.org/) (HSL/OKLCH, gamut mapping, CSS parsing),
  imported only through `src/lib/color/culori.ts`
- **Testing:** [Vitest](https://vitest.dev/) (browser + node projects) with Playwright
- **Lint / format:** ESLint (type-checked) + Prettier

## Commands

Run with `bun run <script>`.

| Command           | Script                           | Purpose                           |
| ----------------- | -------------------------------- | --------------------------------- |
| `bun run dev`     | `vite dev`                       | Start the dev server              |
| `bun run build`   | `vite build`                     | Production build                  |
| `bun run preview` | `vite preview`                   | Preview the production build      |
| `bun run check`   | `svelte-check`                   | Type-check `.svelte` and TS files |
| `bun run lint`    | `prettier --check . && eslint .` | Format + lint checks              |
| `bun run format`  | `prettier --write .`             | Auto-format                       |
| `bun run test`    | `vitest --run`                   | Run the full test suite           |

## Conventions

- **Module aliases:** `#lib` → `src/lib` (`#lib/*` → `src/lib/*`).
- **Svelte 5 runes** (`$state`, `$derived`, `$effect`, `$props`) are enforced
  project-wide; do not use legacy reactivity syntax.
- **TypeScript** is strict. Type Svelte props via `$props` and the generated
  `./$types` module (`LayoutProps`, `PageProps`, etc.).
- **Styling:** compose Tailwind utilities; use daisyUI components for
  interactive elements. Global styles and plugin registration live in
  `src/routes/layout.css`.
- **Formatting** is Prettier-driven (tabs off, single quotes off, trailing
  commas, print width 100, Tailwind class sorting).
- **Comments are written in English**, as are identifiers and messages.
- **Comment sparingly.** Only write a comment when the code is not
  self-explanatory, when documenting a workaround, or when a block is very long
  or has many branches (`if`/`switch`). Never restate what the code already says.
- **Components do one job.** Build primitives that do only what is necessary
  (e.g. an input without its label). Expose what composition needs (`id`,
  `ariaLabel`) instead of bundling related elements. Compose them in a separate
  component only when a real use case requires it.
- **Prefer `type` over `interface`.** Use `interface` only when declaration
  merging is genuinely required.
- **Commits follow [Conventional Commits](https://www.conventionalcommits.org/)
  without a scope** for simplicity (`feat: add color slider`, not
  `feat(picker): add color slider`).
- **Do not commit unless explicitly asked.** The agent only creates commits when
  the prompt or the agreed plan says so.
- **If an obstacle would modify the plan, stop and ask.** When implementing an
  agreed plan, if a blocking issue or ambiguity requires deviating from it,
  pause and check with the user instead of improvising.

## Project structure

```
src/
  app.d.ts          # App type declarations
  app.html          # SvelteKit HTML shell
  routes/           # SvelteKit routes (layout, page, global CSS)
  lib/
    index.ts        # `#lib` entry point
    site.ts         # Site URL, title, description, OG image and structured data
    assets/         # Static assets (favicon, etc.)
    color/          # Color conversions, parsing and formatting
    theme/          # Theme config (defaults), generation, state and daisyUI mapping
    template/       # Template export: rendering, state and presets
    components/     # Reusable components
      layout/       # Layout-level components
      template/     # Export dialog and template editor
      theme/        # Theme controls, palette and preview
      ui/           # UI primitives
static/             # Files served from the site root (robots.txt, sitemap, icons, OG image)
```

## SEO

- The site is a single English page at `https://chroma-kit.vercel.app/`. Its
  URL, title, description, Open Graph image and JSON-LD live only in
  `src/lib/site.ts`; `src/routes/+page.svelte` renders them in `<svelte:head>`.
- The canonical URL never includes the query string, because every theme is a
  shareable variant of the same page.
- `static/` holds `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, the
  `og-image.png` (1200×630, cropped from `docs/chroma-kit-homepage.webp`) and
  the icons derived from `src/lib/assets/favicon.svg` (`favicon.ico`,
  `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`). Regenerate them if
  the source images change.
- Link `static/` files with `asset()` from `$app/paths`.

## Color engine

The theme engine is
[`@material/material-color-utilities`](https://github.com/material-foundation/material-color-utilities).
Its full API is documented in
[`docs/material-color-utilities-api.md`](docs/material-color-utilities-api.md) —
read that file first when working with colors.

### Core concepts

- **HCT** — the engine's perceptually uniform color space (hue, chroma, tone).
  Convert ARGB ↔ HCT with `argbFromHex` / `hexFromArgb` / `Hct.fromInt`.
- **`DynamicScheme`** — resolves a source color into the full set of Material
  roles. The app instantiates it directly with a `variant`, not through the
  `Scheme*` subclasses (ADR 0002).
- **`Variant`** — the tonal style (see below).
- **`MaterialDynamicColors`** — the collection of color roles (`primary`,
  `onSurface`, `surfaceContainer`, etc.) and the `DynamicColor` objects backing
  them.

### Construction parameters

`DynamicScheme` takes an object with these options. The app's default values
live only in `DEFAULT_CONFIG` (`src/lib/theme/config.ts`); do not repeat them in
docs or components.

| Parameter        | Type                 | Notes                                    |
| ---------------- | -------------------- | ---------------------------------------- |
| `sourceColorHct` | `Hct`                | Seed color, from hex or image extraction |
| `variant`        | `Variant`            | Tonal style (see below)                  |
| `isDark`         | `boolean`            | Dark mode                                |
| `contrastLevel`  | `number`             | `-1..1`; `0` is standard                 |
| `specVersion`    | `"2021" \| "2025"`   | Color spec version                       |
| `platform`       | `"phone" \| "watch"` | Target platform                          |

### Tonal variants (`Variant`)

| Scheme class       | `Variant`     | Behavior                                           |
| ------------------ | ------------- | -------------------------------------------------- |
| `SchemeMonochrome` | `MONOCHROME`  | Grayscale                                          |
| `SchemeNeutral`    | `NEUTRAL`     | Near-grayscale                                     |
| `SchemeTonalSpot`  | `TONAL_SPOT`  | Default Material You (Android 12/13)               |
| `SchemeVibrant`    | `VIBRANT`     | Max colorfulness                                   |
| `SchemeExpressive` | `EXPRESSIVE`  | Detached from source color                         |
| `SchemeFidelity`   | `FIDELITY`    | Source color in `primaryContainer`                 |
| `SchemeContent`    | `CONTENT`     | Source color in `primaryContainer` (content-based) |
| `SchemeRainbow`    | `RAINBOW`     | Playful, source hue hidden                         |
| `SchemeFruitSalad` | `FRUIT_SALAD` | Playful, source hue hidden                         |

### Seed input

- **From a color:** `argbFromHex(hex)` → `Hct.fromInt(argb)`.
- **From an image:** `seedFromImage(blob)` (`src/lib/theme/seed.ts`), which
  downsamples the image and calls `sourceColorFromImageBytes`. Do not use
  `sourceColorFromImage`: it blocks the main thread on large photos.

### Resolving colors

```ts
import { DEFAULT_CONFIG } from "#lib/theme/config";
import { generateTheme } from "#lib/theme/generate";

const theme = generateTheme(DEFAULT_CONFIG);

theme.light.primary; // lowercase `#rrggbb`
theme.dark.onPrimaryContainer;
```

### Advanced helpers

- **`Contrast`** — tone-based contrast ratio helpers.
- **`Blend`** — harmonize/blend hues in HCT or CAM16-UCS.
- **`TemperatureCache`** — warm/cool, analogous, and complementary colors.
- **`DislikeAnalyzer`** — detect/fix universally disliked colors.

### SSR caveat

`@material/material-color-utilities@0.4.0` ships an ESM file that imports
`./dynamic_color` without the `.js` extension, which Node cannot resolve during
SSR. `vite.config.ts` sets
`ssr.noExternal: ["@material/material-color-utilities"]` to bundle it — keep
that setting in place if the package is upgraded.

## Architecture decisions

Decisions live in [`docs/adr/`](docs/adr/). Read the relevant ADR before
changing the area it covers.

- [ADR 0001](docs/adr/0001-color-picker-fixed-hsb-area.md) — color picker uses a
  fixed HSB area and a format-only space selector; conversions and parsing are
  delegated to culori.
- [ADR 0002](docs/adr/0002-theme-state-and-injection.md) — theme state, generation
  from `allColors`, URL persistence, and daisyUI injection with a theme-controller
  dark mode.
- [ADR 0003](docs/adr/0003-template-export.md) — template export with editable
  Liquid presets, custom templates kept in `localStorage`, and a CodeMirror
  editor.

## Testing

Vitest runs two projects (see `vite.config.ts`):

- **`client`** — browser mode via Playwright (Chromium); matches
  `src/**/*.svelte.{test,spec}.{js,ts}`.
- **`server`** — Node environment; matches `src/**/*.{test,spec}.{js,ts}`,
  excluding `.svelte` specs.

Playwright browsers come from Nix, not `playwright install`: `devenv.nix` points
`PLAYWRIGHT_BROWSERS_PATH` at `playwright-driver.browsers` from the
`nixpkgs-playwright` input pinned in `devenv.yaml`. The npm `playwright` version
in `package.json` must exactly match that nixpkgs version (checked on shell entry
by `playwright-check`). To upgrade, bump both together.

Write component tests as `.svelte.spec.ts` files (using
`vitest-browser-svelte`) and pure-logic tests as `.spec.ts`.

## Skills

Use the project skills via the `skill` tool when a task matches:

- **`daisyui`** — required whenever writing HTML/JSX (daisyUI components).
- **`svelte-code-writer`** / **`svelte5-best-practices`** — required for any Svelte component/module work.
- **`tailwind-css-patterns`**, **`typescript-advanced-types`**, **`vite`**, **`vitest`**, **`bun`**, **`playwright-best-practices`** — use as relevant.
