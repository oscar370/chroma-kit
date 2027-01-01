# ADR 0003: Template export with editable Liquid presets

- **Status:** Accepted
- **Date:** 2026-12-24
- **Amended:** 2026-12-25 — added the color mapping criteria for hand-written
  presets.

## Context

Chroma Kit generates a theme (ADR 0002) but has no way to take it to another
project. The export feature must:

- produce text to copy and paste, in the color format the user chooses,
- let users edit every preset, with highlighting and autocompletion,
- let the community contribute presets through pull requests.

RealTimeColors is the reference. Its export modal offers fixed presets with
toggleable options, a format selector, and a separate Custom Code section with
its own syntax. Chroma Kit merges both ideas: every preset is an editable
template, and users can also create their own.

## Decision

1. **Templates are written in [Liquid](https://liquidjs.com/)**, rendered with
   `liquidjs`. Its delimiters (`{{ }}`, `{% %}`) do not conflict with CSS.
   Formats that use `{{` themselves can escape it with `{% raw %}`.
2. **The only template variable is `theme`**, with the shape of the `Theme`
   type: `{{ theme.dark.primary }}`. Dark mode is therefore written in the
   template, not configured in the UI.
3. **Presets have no options.** Each one follows a single standard. Variations
   are separate presets that state the difference in their name.
4. **A preset is a folder** in `src/lib/template/presets/`. The folder name is
   its id. Contributing one does not require editing shared files:

   | File              | Content                                             |
   | ----------------- | --------------------------------------------------- |
   | `preset.ts`       | `{ name, language }`; `language` sets the highlight |
   | `template.liquid` | The template                                        |

5. **Presets are shown in a flat list**, named after their language, framework
   or library. The initial ones are:

   | Preset          | Colors                                 | Dark mode                     |
   | --------------- | -------------------------------------- | ----------------------------- |
   | daisyUI v5      | Hand-written, same mapping as this app | daisyUI `light`/`dark` themes |
   | CSS             | All roles, with a loop                 | `prefers-color-scheme`        |
   | Tailwind CSS v4 | All roles, with a loop                 | `prefers-color-scheme`        |

   daisyUI is listed first and selected by default, so the first template users
   see is short and has no loops. CSS and Tailwind are generic, and also serve
   as examples of the loop syntax.

   Users can also create any number of **custom templates**, listed in their own
   group below the presets. They start empty or as a duplicate of any template,
   so adapting a preset does not require overwriting it. Duplicates keep the
   original's highlighting; empty ones use CSS.

   | Action            | Presets                   | Custom templates     |
   | ----------------- | ------------------------- | -------------------- |
   | Edit              | Yes, as a draft           | Yes                  |
   | Duplicate         | Yes, as a custom template | Yes                  |
   | Reset             | Yes                       | No, without original |
   | Rename and delete | No                        | Yes                  |

   "Reset presets" restores every preset at once and never touches custom
   templates. Both this action and deleting a template ask for confirmation,
   because they cannot be undone.

6. **Custom filters cover what `liquidjs` lacks**: it has no case conversion to
   kebab-case and no color filters.

   | Filter                       | Result                                     |
   | ---------------------------- | ------------------------------------------ |
   | `kebab`                      | `onPrimary` → `on-primary`                 |
   | `hex`, `rgb`, `hsl`, `oklch` | The color in that format, whatever its own |

   Roles are camelCase and CSS variables are usually kebab-case, so loops need
   `kebab`:

   ```liquid
   {%- for color in theme.light %}
     --{{ color[0] | kebab }}: {{ color[1] }};
   {%- endfor %}
   ```

7. **A global selector sets the default color format** (HEX, RGB, HSL, OKLCH).
   Theme colors are converted with `formatColor` from `src/lib/color/` before
   rendering.

   Format filters exist for targets that do not accept every color space. The
   template forces a supported one, `{{ theme.dark.primary | hex }}`, so the
   exported code is valid for the target whatever the selector says. Presets
   for such targets must use them. Filters read the converted text with
   `parseColor`, which is lossless because every format parses back to the same
   8-bit color (ADR 0001). A value that is not a color is an error.

8. **Rendering is a pure function**,
   `renderTemplate(template, theme, format)`, that returns either the output or
   an error with its line. Unknown variables and filters are errors.
   `src/lib/template/render.ts` is the only module that imports `liquidjs`.
9. **`TemplateState` is a runes class** that owns the selected template, the
   format, the drafts and the custom templates, and derives the current template
   and its result. The result updates when the theme changes.
10. **Drafts and custom templates are kept in `localStorage`**, separately:

    ```ts
    type CustomTemplate = {
      id: string;
      name: string;
      language: PresetMeta["language"];
      template: string;
    };

    type StoredTemplates = {
      drafts: Record<string, string>; // Template text by preset id
      custom: CustomTemplate[];
    };
    ```

    Only modified presets have a draft, so unmodified ones receive updates.
    Resetting a preset deletes its draft. Custom templates get a generated id
    that cannot match a preset's. Both are read when the modal opens, because
    `localStorage` does not exist during SSR. If storage is unavailable or
    invalid, they live only in memory.

11. **The editor is [CodeMirror 6](https://codemirror.net/)** with
    `@codemirror/lang-liquid`, using the template's language as its base. The
    language is looked up by name in `@codemirror/language-data`, CodeMirror's
    catalog, and loaded on demand, so a preset in another language needs no
    registration. Unknown languages only lose their highlighting. Role
    completions come from walking the `theme` object, as ADR 0002 requires.
    Only the editor component imports CodeMirror.
12. **The export UI is a modal** with the template list, the format selector, and
    Template and Result views. The copy button always copies the result, and is
    disabled while the template has errors. The modal's content is loaded on
    demand.

### Color mapping criteria

Hand-written presets choose a Material role for each token of the target
library. When goals conflict, they apply in this order:

1. **Legibility and distinction.** Text is readable on its background, and
   surfaces, buttons and borders can be told apart in both modes.
2. **The library's semantics.** Each token does what the library's components
   expect, even if another library uses the same name differently. `accent` is a
   brand color in daisyUI (`tertiary`) but a hover surface in shadcn
   (`surfaceContainerHighest`).
3. **Material's naming.** Roles are used for their intended purpose unless that
   conflicts with the points above. daisyUI's `base-100` is
   `surfaceContainerLowest` instead of `surface` because daisyUI also builds
   buttons and borders from its three base colors, and this mapping separates
   them more.
4. **Consistency between presets.** It only breaks ties. Presets are not
   expected to look the same across libraries.

### Module structure

```
src/lib/template/
  types.ts          # Preset, custom template and render result types
  registry.ts       # Collects presets with import.meta.glob; default and order
  render.ts         # renderTemplate and the custom filters
  completion.ts     # Theme path suggestions, independent of CodeMirror
  state.svelte.ts   # TemplateState
  presets/<id>/     # preset.ts + template.liquid
src/lib/components/template/   # Modal, template list, editor
```

### Tests

- One spec renders every preset in every format, so contributed presets are
  covered automatically. It also checks that their language is in the catalog.
- The daisyUI preset is checked against `DAISY_ROLES` in
  `src/lib/theme/daisy.ts`, since the mapping exists in both places.

## Alternatives considered

- **A custom template syntax.** Rejected. It needs a parser, error reporting,
  highlighting and documentation, all of which Liquid already has.
- **Presets as TypeScript functions.** Rejected. Users could not edit them in
  the UI.
- **Toggleable options per preset, as in RealTimeColors.** Rejected. Users can
  edit the template instead, and options add metadata and UI to every preset.
- **Preset categories.** Rejected. Descriptive names are enough for a short
  list.
- **A textarea with highlighting on top (Shiki).** Rejected. It does not
  provide autocompletion.
- **A single blank preset.** Rejected. It holds only one custom template and
  would be a preset without content.
- **Resetting custom templates along with the presets.** Rejected. They have no
  original to return to, so it would delete the user's work.

## Consequences

- Users can adapt an export without waiting for a new option or preset.
- Editing beyond simple replacements requires learning some Liquid.
- CodeMirror (`basicSetup`, Liquid and CSS) adds about 204 KB gzip and
  `liquidjs` about 25 KB, measured with esbuild. Loading them on demand keeps
  them out of the initial page.
- CSS inside a `{% for %}` block is not highlighted as CSS: `lang-liquid`
  6.3.4 only applies the base language outside blocks. This affects the CSS
  and Tailwind loops, but not the daisyUI preset.
- Presets with loops pick up roles added by library upgrades. Hand-written ones
  do not, but the preset spec fails if a role they use is removed.
- Users who edited a preset do not see later improvements to it until they
  reset it.
- Custom templates exist only in the user's browser. Clearing its data deletes
  them.

## Revisit when

- A preset needs a color syntax that `formatColor` does not produce, such as
  bare channels or `0xFFRRGGBB`.
- The list grows enough to need search or categories.
- Users ask to share edited templates or to submit them as presets from the
  app.
