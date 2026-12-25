<script lang="ts">
  import { CopyFeedback } from "#lib/components/ui/copy-feedback.svelte";
  import type { Theme } from "#lib/theme/generate";

  type Props = {
    theme: Theme;
    color: string;
    on?: string;
  };

  let { theme, color, on }: Props = $props();

  const feedback = new CopyFeedback();

  const bothModes = (role: string) => `light-dark(${theme.light[role]}, ${theme.dark[role]})`;

  function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
    const isDark = getComputedStyle(event.currentTarget).colorScheme === "dark";
    void feedback.copy(theme[isDark ? "dark" : "light"][color]);
  }
</script>

<button
  type="button"
  class="flex min-w-0 cursor-pointer flex-col gap-1 rounded-field text-start text-xs focus-visible:outline-2 focus-visible:outline-offset-2"
  onclick={handleClick}
>
  <span
    class="grid h-12 w-full place-items-center rounded-field border border-base-content/10 text-base font-medium"
    style:background-color={bothModes(color)}
    style:color={on && bothModes(on)}
    aria-hidden="true"
  >
    {#if on}Aa{/if}
  </span>
  <span class="w-full wrap-anywhere" aria-live="polite">{feedback.label(color)}</span>
</button>
