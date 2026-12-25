import { formatColor } from "#lib/color/format";
import { hexToRgb } from "#lib/color/rgb";
import { DEFAULT_CONFIG } from "#lib/theme/config";
import { ThemeState } from "#lib/theme/state.svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ExportDialog from "./ExportDialog.svelte";

const button = (name: string) => page.getByRole("button", { name, exact: true });
const editor = page.getByRole("textbox", { name: "Template", exact: true });
const result = page.getByRole("textbox", { name: "Result" });
const nameInput = page.getByRole("textbox", { name: "Template name" });
const confirmation = page.getByRole("alertdialog");

async function openDialog() {
  const themeState = new ThemeState({ ...DEFAULT_CONFIG });
  await render(ExportDialog, { themeState });
  await button("Export theme").click();
  await expect.element(editor).toBeVisible();
  return themeState;
}

const showResult = () => page.getByRole("radio", { name: "Result" }).click();

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("ExportDialog.svelte", () => {
  it("opens with the daisyUI preset selected", async () => {
    await openDialog();

    await expect.element(button("daisyUI v5")).toHaveAttribute("aria-current", "true");
    expect((editor.element() as HTMLTextAreaElement).value).toContain('@plugin "daisyui/theme"');
  });

  it("keeps the selection after closing and reopening", async () => {
    await openDialog();
    await button("CSS").click();
    await button("Close").click();
    await expect.element(editor).not.toBeInTheDocument();
    await button("Export theme").click();

    await expect.element(button("CSS")).toHaveAttribute("aria-current", "true");
  });

  it("updates the result with the format and the seed", async () => {
    const themeState = await openDialog();
    await editor.fill("{{ theme.light.primary }}");
    await showResult();
    await expect.element(result).toHaveValue(themeState.theme.light.primary);

    themeState.config.seed = "#ff0000";
    const { primary } = themeState.theme.light;
    await expect.element(result).toHaveValue(primary);

    await page.getByRole("combobox", { name: "Color format" }).selectOptions("RGB");
    await expect.element(result).toHaveValue(formatColor(hexToRgb(primary)!, "rgb"));
  });

  it("copies the result while the template is shown", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const themeState = await openDialog();
    await editor.fill("{{ theme.dark.primary }}");
    await button("Copy").click();

    expect(writeText).toHaveBeenCalledWith(themeState.theme.dark.primary);
  });

  it("shows template errors and disables copying", async () => {
    await openDialog();
    await editor.fill("\n{{ theme.light.primry }}");

    await expect
      .element(page.getByText("Line 2: undefined variable: theme.light.primry"))
      .toBeVisible();
    await expect.element(button("Copy")).toBeDisabled();
  });

  it("marks and resets an edited preset", async () => {
    await openDialog();
    const original = (editor.element() as HTMLTextAreaElement).value;
    await editor.fill("draft");
    await expect.element(button("daisyUI v5 Modified")).toBeVisible();

    await button("Reset").click();
    await expect.element(editor).toHaveValue(original);
    await expect.element(button("daisyUI v5")).toBeVisible();
  });

  it("resets every preset only after confirming", async () => {
    await openDialog();
    await editor.fill("draft");

    await button("Reset presets").click();
    await confirmation.getByRole("button", { name: "Cancel" }).click();
    await expect.element(editor).toHaveValue("draft");

    await button("Reset presets").click();
    await confirmation.getByRole("button", { name: "Reset" }).click();
    await expect.element(editor).not.toHaveValue("draft");
    await expect.element(button("Reset presets")).toBeDisabled();
  });

  it("creates, renames and deletes a custom template", async () => {
    await openDialog();
    await button("New template").click();
    await expect.element(editor).toHaveValue("");

    await nameInput.fill("My app");
    await editor.click();
    await expect.element(button("My app")).toHaveAttribute("aria-current", "true");

    await button("Delete").click();
    await confirmation.getByRole("button", { name: "Delete" }).click();
    await expect.element(button("My app")).not.toBeInTheDocument();
    await expect.element(button("daisyUI v5")).toHaveAttribute("aria-current", "true");
  });

  it("restores the name when it is left blank", async () => {
    await openDialog();
    await button("Duplicate").click();
    await nameInput.fill("  ");
    await editor.click();

    await expect.element(nameInput).toHaveValue("daisyUI v5 copy");
  });
});
