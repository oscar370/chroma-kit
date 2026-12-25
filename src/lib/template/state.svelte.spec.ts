import { DEFAULT_CONFIG } from "#lib/theme/config";
import { ThemeState } from "#lib/theme/state.svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PRESET_ID, PRESETS } from "./registry";
import { STORAGE_KEY, TemplateState } from "./state.svelte";

const DEFAULT_PRESET = PRESETS[0];

function createState(): TemplateState {
  const state = new TemplateState(new ThemeState({ ...DEFAULT_CONFIG }));
  state.load();
  return state;
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("TemplateState", () => {
  it("starts with the default preset in hex", () => {
    const state = createState();

    expect(state.selected.id).toBe(DEFAULT_PRESET_ID);
    expect(state.format).toBe("hex");
    expect(state.template).toBe(DEFAULT_PRESET.template);
    expect(state.result.ok).toBe(true);
  });

  it("updates the result with the template, the format and the theme", () => {
    const themeState = new ThemeState({ ...DEFAULT_CONFIG });
    const state = new TemplateState(themeState);
    const primary = () => themeState.theme.light.primary;

    state.edit("{{ theme.light.primary }}");
    expect(state.result).toEqual({ ok: true, output: primary() });

    const previous = primary();
    themeState.config.seed = "#ff0000";
    expect(primary()).not.toBe(previous);
    expect(state.result).toEqual({ ok: true, output: primary() });

    state.format = "rgb";
    expect(state.result.ok && state.result.output).toMatch(/^rgb\(/);
  });
});

describe("presets", () => {
  it("keeps drafts per preset and restores them after reloading", () => {
    const state = createState();
    state.edit("daisy draft");
    state.select("css");
    state.edit("css draft");

    const reloaded = createState();
    expect(reloaded.template).toBe("daisy draft");
    reloaded.select("css");
    expect(reloaded.template).toBe("css draft");
    expect(reloaded.isModified("tailwind")).toBe(false);
  });

  it("resets only the selected preset", () => {
    const state = createState();
    state.edit("daisy draft");
    state.select("css");
    state.edit("css draft");
    state.reset();

    expect(state.isModified("css")).toBe(false);
    expect(createState().isModified(DEFAULT_PRESET_ID)).toBe(true);
  });

  it("drops the draft when the original text is restored by hand", () => {
    const state = createState();
    state.edit("draft");
    state.edit(DEFAULT_PRESET.template);

    expect(state.hasDrafts).toBe(false);
  });

  it("resets every preset without touching custom templates", () => {
    const state = createState();
    state.edit("daisy draft");
    state.create();
    state.edit("mine");
    state.resetPresets();

    const reloaded = createState();
    expect(reloaded.hasDrafts).toBe(false);
    expect(reloaded.custom).toMatchObject([{ template: "mine" }]);
  });
});

describe("custom templates", () => {
  it("creates empty templates and selects them", () => {
    const state = createState();
    state.create();
    state.create();

    expect(state.custom).toHaveLength(2);
    expect(state.selected.id).toBe(state.custom[1].id);
    expect(state.template).toBe("");
  });

  it("duplicates the edited text and leaves the original alone", () => {
    const state = createState();
    state.edit("draft");
    state.duplicate();
    state.edit("copy");

    expect(state.selected).toMatchObject({ name: "daisyUI v5 copy", template: "copy" });
    state.select(DEFAULT_PRESET_ID);
    expect(state.template).toBe("draft");
  });

  it("renames and ignores blank names", () => {
    const state = createState();
    state.create();
    const { id } = state.selected;
    state.rename(id, "  My app ");
    state.rename(id, "   ");

    expect(createState().custom).toMatchObject([{ id, name: "My app" }]);
  });

  it("falls back to the default preset when the selected one is deleted", () => {
    const state = createState();
    state.create();
    state.remove(state.selected.id);

    expect(state.selected.id).toBe(DEFAULT_PRESET_ID);
    expect(createState().custom).toEqual([]);
  });
});

describe("storage", () => {
  it.each(["not json", "null", "[]", '{"drafts":[],"custom":{}}'])("ignores %j", (text) => {
    localStorage.setItem(STORAGE_KEY, text);
    const state = createState();

    expect(state.hasDrafts).toBe(false);
    expect(state.custom).toEqual([]);
  });

  it("keeps custom templates in unknown languages", () => {
    const custom = [{ id: "custom:1", name: "Mine", language: "unknown", template: "" }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ custom }));

    expect(createState().custom).toEqual(custom);
  });

  it("keeps valid entries next to invalid ones", () => {
    const valid = { id: "custom:1", name: "Mine", language: "css", template: "" };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ drafts: { css: "draft", tailwind: 1 }, custom: [valid, { id: "css" }] })
    );
    const state = createState();

    expect(state.isModified("css")).toBe(true);
    expect(state.isModified("tailwind")).toBe(false);
    expect(state.custom).toEqual([valid]);
  });

  it("keeps changes in memory when storage is unavailable", () => {
    const fail = () => {
      throw new DOMException("Denied", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(fail);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);

    const state = createState();
    state.edit("draft");
    expect(state.template).toBe("draft");
  });
});
