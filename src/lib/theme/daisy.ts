import type { Theme, ThemeColors } from "./generate";

const DAISY_ROLES = {
  "--color-primary": "primary",
  "--color-primary-content": "onPrimary",
  "--color-secondary": "secondary",
  "--color-secondary-content": "onSecondary",
  "--color-accent": "tertiary",
  "--color-accent-content": "onTertiary",
  "--color-neutral": "inverseSurface",
  "--color-neutral-content": "inverseOnSurface",
  "--color-base-100": "surfaceContainerLowest",
  "--color-base-200": "surfaceContainer",
  "--color-base-300": "surfaceContainerHighest",
  "--color-base-content": "onSurface",
  "--color-error": "error",
  "--color-error-content": "onError",
} as const;

// Same selector daisyUI compiles for its `dark` theme, so the theme controller
// toggles these colors too.
const DARK_SELECTOR = ':root:has(input.theme-controller[value="dark"]:checked),[data-theme="dark"]';

function declarations(colors: ThemeColors): string {
  return Object.entries(DAISY_ROLES)
    .map(([variable, role]) => `${variable}:${colors[role]};`)
    .join("");
}

/**
 * Builds unlayered CSS overriding daisyUI's color variables. daisyUI themes
 * live in `@layer base`, so these rules win regardless of order.
 */
export function toDaisyCss(theme: Theme): string {
  return (
    `:root{color-scheme:light;${declarations(theme.light)}}` +
    `${DARK_SELECTOR}{color-scheme:dark;${declarations(theme.dark)}}`
  );
}
