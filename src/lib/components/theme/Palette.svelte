<script lang="ts">
  import type { Theme } from "#lib/theme/generate";
  import Swatch from "./Swatch.svelte";

  type Props = {
    theme: Theme;
  };

  const uid = $props.id();

  let { theme }: Props = $props();

  let roles = $derived(Object.keys(theme.light));
</script>

<section
  class="@container flex flex-col gap-4 rounded-box border border-base-300 p-4"
  aria-labelledby="{uid}-title"
>
  <div>
    <h2 id="{uid}-title" class="text-xl font-bold">Material palette</h2>
    <p class="text-sm text-base-content/70">Select a color to copy its HEX value.</p>
  </div>

  <div class="grid grid-cols-2 gap-3 @lg:grid-cols-4">
    <Swatch {theme} color="primary" on="onPrimary" />
    <Swatch {theme} color="secondary" on="onSecondary" />
    <Swatch {theme} color="tertiary" on="onTertiary" />
    <Swatch {theme} color="error" on="onError" />

    <Swatch {theme} color="primaryContainer" on="onPrimaryContainer" />
    <Swatch {theme} color="secondaryContainer" on="onSecondaryContainer" />
    <Swatch {theme} color="tertiaryContainer" on="onTertiaryContainer" />
    <Swatch {theme} color="errorContainer" on="onErrorContainer" />

    <Swatch {theme} color="surface" on="onSurface" />
    <Swatch {theme} color="surfaceContainerLowest" on="onSurface" />
    <Swatch {theme} color="surfaceContainerLow" on="onSurface" />
    <Swatch {theme} color="surfaceContainer" on="onSurface" />
    <Swatch {theme} color="surfaceContainerHigh" on="onSurface" />
    <Swatch {theme} color="surfaceContainerHighest" on="onSurface" />
    <Swatch {theme} color="outline" />
    <Swatch {theme} color="outlineVariant" />
  </div>

  <details class="collapse-arrow collapse block overflow-clip border border-base-300">
    <summary class="collapse-title">All {roles.length} roles</summary>
    <div class="collapse-content grid grid-cols-2 gap-3 transition-none @lg:grid-cols-4">
      {#each roles as role (role)}
        <Swatch {theme} color={role} />
      {/each}
    </div>
  </details>
</section>
