import { createContext } from "svelte";
import type { ThemeConfig } from "./config";
import { generateTheme, type Theme } from "./generate";

export class ThemeState {
  config: ThemeConfig;
  theme: Theme;

  constructor(config: ThemeConfig) {
    this.config = $state(config);
    this.theme = $derived(generateTheme(this.config));
  }
}

export const [getThemeState, setThemeState] = createContext<ThemeState>();
