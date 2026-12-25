export type PresetMeta = {
  name: string;
  /** Language of the exported code, used for highlighting. */
  language: "css";
};

export type Preset = PresetMeta & { id: string; template: string };

/** Template created by the user, stored only in their browser. */
export type CustomTemplate = Preset;

export type RenderResult =
  { ok: true; output: string } | { ok: false; message: string; line?: number };
