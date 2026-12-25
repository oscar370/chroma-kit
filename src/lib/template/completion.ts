import type { Theme } from "#lib/theme/generate";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Names available after a path: `["theme", "dark"]` returns the dark roles. */
export function completePath(theme: Theme, path: readonly string[]): string[] {
  let current: unknown = { theme };
  for (const key of path) {
    if (!isObject(current) || !Object.hasOwn(current, key)) return [];
    current = current[key];
  }
  return isObject(current) ? Object.keys(current) : [];
}
