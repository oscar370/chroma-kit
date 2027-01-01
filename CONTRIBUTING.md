# Contributing to Chroma Kit

Thanks for helping! This guide covers export presets, the easiest way to
contribute. For any other change, open an issue first so we can agree on the
approach, and read [`AGENTS.md`](AGENTS.md) for the project's conventions.

## Setup

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

## Adding a preset

A preset is a [Liquid](https://liquidjs.com/) template that turns the generated
colors into code for a language, framework or library.

### 1. Write it in the app

Open **Export theme**, create a template, and use the Result view to check the
output. The editor suggests every color and filter. Then paste the result into
a real project: a preset must work there, not only render.

### 2. Create its folder

Add a folder to `src/lib/template/presets/`. No other file needs changes. Its
name is the preset's id, in kebab-case, and cannot change later because users'
edits are stored under it.

```
src/lib/template/presets/scss/
  preset.ts
  template.liquid
```

`preset.ts` describes the preset:

```ts
import type { PresetMeta } from "../../types";

export default { name: "SCSS", language: "scss" } satisfies PresetMeta;
```

- `name` is shown in the list. Include the major version if the output depends
  on it, as in `Tailwind CSS v4`.
- `language` sets the highlighting. It must be a name or alias from
  [CodeMirror's catalog](https://code.haverbeke.berlin/codemirror/language-data/src/branch/main/src/language-data.ts).

`template.liquid` is the template:

```liquid
$primary: {{ theme.light.primary }};
$on-primary: {{ theme.light.onPrimary }};
```

### 3. Check it

```sh
bunx vitest --run --project server src/lib/template
bun run lint
```

The tests render every preset in every color format, and fail on unknown colors,
unknown filters or an unknown language. You do not need to write new ones.

### 4. Open a pull request

Name it `feat: add <name> preset` and include:

- where you tested the output, with versions,
- a link to the documentation of the format it follows.

## Template reference

| Syntax                            | Result                                       |
| --------------------------------- | -------------------------------------------- |
| `{{ theme.light.primary }}`       | The color in the format chosen by the user   |
| `{{ theme.dark.primary \| hex }}` | Always HEX. Also `rgb`, `hsl` and `oklch`    |
| `{{ "onPrimary" \| kebab }}`      | `on-primary`                                 |
| `{% raw %}{{ }}{% endraw %}`      | Literal braces, for targets that use `{{ }}` |

To export every color, loop over a mode. Each item is a name and value pair:

```liquid
{%- for color in theme.light %}
  --{{ color[0] | kebab }}: {{ color[1] }};
{%- endfor %}
```

## Guidelines

- **Follow one standard.** Use what the target's documentation recommends. A
  variation, such as a different dark mode strategy, is a separate preset that
  states the difference in its name.
- **Map colors by hand** when the target defines its own names, like daisyUI.
  Loops are for generic targets that accept any name.
- **Choose colors by what each token does**, not by its name or by how another
  preset maps it. Text must be readable, and surfaces, buttons and borders must
  be easy to tell apart in both modes, even if that means using a Material role
  outside its intended purpose. See the
  [color mapping criteria](docs/adr/0003-template-export.md#color-mapping-criteria).
- **Include both modes** if the target supports dark mode.
- **Force a format only when needed.** If the target does not accept every
  format, use a filter such as `| hex`, so the output is always valid.
- **Export only the theme.** Leave out installation steps and unrelated
  settings.

The reasons behind this design are in
[ADR 0003](docs/adr/0003-template-export.md).
