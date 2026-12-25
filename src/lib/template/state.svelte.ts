import type { ColorFormat } from "#lib/color/types";
import type { ThemeState } from "#lib/theme/state.svelte";
import { DEFAULT_PRESET_ID, PRESETS } from "./registry";
import { renderTemplate } from "./render";
import type { CustomTemplate, Preset } from "./types";

type StoredTemplates = {
  /** Template text by preset id. */
  drafts: Record<string, string>;
  custom: CustomTemplate[];
};

export const STORAGE_KEY = "chroma-kit:templates";

// Folder names cannot contain colons on every platform, so no preset id can
// start with this prefix.
const CUSTOM_ID_PREFIX = "custom:";

const DEFAULT_PRESET = PRESETS.find(({ id }) => id === DEFAULT_PRESET_ID) ?? PRESETS[0];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCustomTemplate(value: unknown): value is CustomTemplate {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.startsWith(CUSTOM_ID_PREFIX) &&
    typeof value.name === "string" &&
    typeof value.language === "string" &&
    typeof value.template === "string"
  );
}

function parseStored(text: string | null): StoredTemplates {
  const data: unknown = JSON.parse(text ?? "{}");
  if (!isRecord(data)) return { drafts: {}, custom: [] };

  const drafts = isRecord(data.drafts) ? Object.entries(data.drafts) : [];
  return {
    drafts: Object.fromEntries(
      drafts.filter((entry): entry is [string, string] => typeof entry[1] === "string")
    ),
    custom: Array.isArray(data.custom) ? data.custom.filter(isCustomTemplate) : [],
  };
}

export class TemplateState {
  format = $state<ColorFormat>("hex");
  #selectedId = $state(DEFAULT_PRESET_ID);
  #drafts = $state<Record<string, string>>({});
  #custom = $state<CustomTemplate[]>([]);

  readonly #themeState: ThemeState;

  selected: Preset = $derived(this.#find(this.#selectedId) ?? DEFAULT_PRESET);
  template = $derived(this.#drafts[this.selected.id] ?? this.selected.template);
  result = $derived.by(() => renderTemplate(this.template, this.#themeState.theme, this.format));

  constructor(themeState: ThemeState) {
    this.#themeState = themeState;
  }

  get custom(): readonly CustomTemplate[] {
    return this.#custom;
  }

  get hasDrafts(): boolean {
    return Object.keys(this.#drafts).length > 0;
  }

  isModified(presetId: string): boolean {
    return presetId in this.#drafts;
  }

  /** Reads the stored templates. Call it in the browser, before any change. */
  load(): void {
    try {
      const { drafts, custom } = parseStored(localStorage.getItem(STORAGE_KEY));
      this.#drafts = drafts;
      this.#custom = custom;
    } catch {
      // Unreadable storage is treated as empty.
    }
  }

  select(id: string): void {
    this.#selectedId = id;
  }

  /** Replaces the selected template's text. */
  edit(template: string): void {
    const { id } = this.selected;
    const custom = this.#findCustom(id);

    if (custom) custom.template = template;
    else if (template === this.selected.template) delete this.#drafts[id];
    else this.#drafts[id] = template;

    this.#save();
  }

  /** Restores the selected preset. */
  reset(): void {
    delete this.#drafts[this.selected.id];
    this.#save();
  }

  /** Restores every preset, keeping custom templates. */
  resetPresets(): void {
    this.#drafts = {};
    this.#save();
  }

  /** Adds an empty custom template and selects it. */
  create(): void {
    this.#add({ name: "Untitled", language: "css", template: "" });
  }

  /** Copies the selected template, with its edits, and selects the copy. */
  duplicate(): void {
    const { name, language } = this.selected;
    this.#add({ name: `${name} copy`, language, template: this.template });
  }

  /** Renames a custom template. Blank names are ignored. */
  rename(id: string, name: string): void {
    const custom = this.#findCustom(id);
    const trimmed = name.trim();
    if (!custom || !trimmed) return;

    custom.name = trimmed;
    this.#save();
  }

  /** Deletes a custom template. */
  remove(id: string): void {
    this.#custom = this.#custom.filter((template) => template.id !== id);
    this.#save();
  }

  #find(id: string): Preset | undefined {
    return PRESETS.find((preset) => preset.id === id) ?? this.#findCustom(id);
  }

  #findCustom(id: string): CustomTemplate | undefined {
    return this.#custom.find((template) => template.id === id);
  }

  #add(template: Omit<CustomTemplate, "id">): void {
    const id = `${CUSTOM_ID_PREFIX}${crypto.randomUUID()}`;
    this.#custom.push({ ...template, id });
    this.#selectedId = id;
    this.#save();
  }

  #save(): void {
    const stored: StoredTemplates = { drafts: this.#drafts, custom: this.#custom };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Without storage, changes last until the page is closed.
    }
  }
}
