import type { Preset, PresetMeta } from "./types";

export const DEFAULT_PRESET_ID = "daisyui";

const metas = import.meta.glob<PresetMeta>("./presets/*/preset.ts", {
  eager: true,
  import: "default",
});
const templates = import.meta.glob<string>("./presets/*/template.liquid", {
  eager: true,
  import: "default",
  query: "?raw",
});

function toPreset([path, meta]: [string, PresetMeta]): Preset {
  const folder = path.slice(0, path.lastIndexOf("/"));
  const id = folder.slice(folder.lastIndexOf("/") + 1);
  const template = templates[`${folder}/template.liquid`];
  if (template === undefined) throw new Error(`Preset "${id}" has no template.liquid`);

  return { ...meta, id, template };
}

function comparePresets(a: Preset, b: Preset): number {
  if (a.id === DEFAULT_PRESET_ID) return -1;
  if (b.id === DEFAULT_PRESET_ID) return 1;
  return a.name.localeCompare(b.name, "en");
}

/** Every preset, with the default one first and the rest sorted by name. */
export const PRESETS: readonly Preset[] = Object.entries(metas).map(toPreset).sort(comparePresets);
