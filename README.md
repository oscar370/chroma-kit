<div align="center">

<img src="./src/lib/assets/favicon.svg" alt="Chroma Kit logo" width="96" />

# Chroma Kit

**Material Design 3 theme generator for developers: start from a color or an image, export the theme as code.**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Svelte](https://img.shields.io/badge/Svelte_5-FF3E00?logo=svelte&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![daisyUI](https://img.shields.io/badge/daisyUI_5-1AD1A5?logo=daisyui&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![License](https://img.shields.io/badge/license-GPLv3-blue)

[**Web**](https://chroma-kit.vercel.app/) · [**Report a Bug**](https://github.com/oscar370/chroma-kit/issues) · [**Contribute a Preset**](./CONTRIBUTING.md)

</div>

![Chroma Kit showing a palette generated from an image and a preview of daisyUI components](./docs/chromakit-demo.gif)

---

## About the Project

Material Design 3 derives a complete color system from a single color, but that system still has to
reach your project in the format your tools expect. Chroma Kit generates the light and dark themes
with Google's own color engine, previews them on real components, and exports them through templates
you can edit. It is inspired by [RealTimeColors](https://www.realtimecolors.com/).

## Features

- Generate a theme from a color (HEX, RGB, HSL or OKLCH) or from an image
- Adjust the Material variant, contrast, spec version and platform
- See the theme applied to the whole app, in light and dark mode
- Copy any color of the palette with a click
- Export to daisyUI, Tailwind CSS or plain CSS, in the color format you choose
- Edit the export templates or create your own, with autocompletion
- Share a theme through its URL

## Tech Stack

| Layer        | Technology                                                                                  | Why                                                                        |
| ------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Frontend     | [SvelteKit](https://svelte.dev/docs/kit) + Svelte 5                                         | Runes recompute the theme on every change; SSR avoids a flash of colors    |
| Styling      | [Tailwind CSS](https://tailwindcss.com/) + [daisyUI](https://daisyui.com/)                  | Themes are CSS variables, so the generated colors apply to every component |
| Color engine | [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) | Google's implementation of the Material 3 color system                     |
| Conversions  | [culori](https://culorijs.org/)                                                             | Tested color science instead of hand-written OKLCH and gamut mapping       |
| Export       | [LiquidJS](https://liquidjs.com/) + [CodeMirror](https://codemirror.net/)                   | A known template syntax that does not clash with CSS, with editor support  |
| Testing      | [Vitest](https://vitest.dev/) + [Playwright](https://playwright.dev/)                       | Components are tested in a real browser, pure logic in Node                |

## Project structure

```
src/
├── routes/           # Page, layout and global CSS
└── lib/
    ├── color/        # Color conversions, parsing and formatting
    ├── theme/        # Theme config, generation, state and daisyUI mapping
    ├── template/     # Template rendering, state and export presets
    └── components/   # Layout, theme, template and UI components
```

</details>

## Getting Started

### Prerequisites

- [Bun](https://bun.sh)
- _(Optional)_ [devenv](https://devenv.sh), which provides Bun and the browsers used by the tests

### Installation

```bash
git clone https://github.com/oscar370/chroma-kit.git
cd chroma-kit
bun install
bun run dev
```

**With devenv:** run `devenv shell` in the project folder before `bun install`.

### Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `bun run dev`     | Start the development server |
| `bun run build`   | Build for production         |
| `bun run preview` | Preview the production build |
| `bun run check`   | Type-check the project       |
| `bun run lint`    | Check formatting and lint    |
| `bun run format`  | Format the code              |
| `bun run test`    | Run the tests                |

Component tests need Chromium. Without devenv, install it with `bunx playwright install chromium`.

## Contributing

Export presets are the easiest way to contribute: each one is a folder with a template and its
name. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Use of AI

Most of the code was written collaboratively, often within the same
file, so I don't label individual parts as human or AI-written.

All the generated code was reviewed manually and through tests.

- [Architecture decisions](docs/adr/): what I chose, what I rejected and why
- [AGENTS.md](AGENTS.md): the rules the agents follow in this repo

## License

Distributed under the GNU General Public License v3.0. See [`LICENSE`](./LICENSE) for details.
