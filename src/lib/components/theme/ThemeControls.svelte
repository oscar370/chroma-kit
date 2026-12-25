<script lang="ts">
  import {
    DEFAULT_CONFIG,
    effectiveSpecVersion,
    platformApplies,
    PLATFORMS,
    SPEC_VERSIONS,
    supportsSpec2025,
    type ThemeConfig,
  } from "#lib/theme/config";
  import { Variant } from "@material/material-color-utilities";
  import { untrack } from "svelte";

  type Props = {
    config: ThemeConfig;
    onchange?: (change: Partial<ThemeConfig>) => void;
  };

  const VARIANTS: { value: Variant; label: string }[] = [
    { value: Variant.TONAL_SPOT, label: "Tonal spot" },
    { value: Variant.NEUTRAL, label: "Neutral" },
    { value: Variant.VIBRANT, label: "Vibrant" },
    { value: Variant.EXPRESSIVE, label: "Expressive" },
    { value: Variant.FIDELITY, label: "Fidelity" },
    { value: Variant.CONTENT, label: "Content" },
    { value: Variant.MONOCHROME, label: "Monochrome" },
    { value: Variant.RAINBOW, label: "Rainbow" },
    { value: Variant.FRUIT_SALAD, label: "Fruit salad" },
  ];

  const PLATFORM_LABELS: Record<ThemeConfig["platform"], string> = {
    phone: "Phone",
    watch: "Watch",
  };

  const uid = $props.id();

  let { config, onchange }: Props = $props();

  let specSupported = $derived(supportsSpec2025(config.variant));
  let platformEnabled = $derived(platformApplies(config));
  // The engine resolves watch themes with dark tones in both modes.
  let platformHint = $derived(
    !platformEnabled
      ? "Only applies with the 2025 spec."
      : config.platform === "watch"
        ? "Watch themes are always dark."
        : undefined
  );

  // Only the initial state: later changes must not close it while it is in use.
  let advancedOpen = $state(
    untrack(
      () =>
        config.specVersion !== DEFAULT_CONFIG.specVersion ||
        config.platform !== DEFAULT_CONFIG.platform
    )
  );

  const ids = {
    variant: `${uid}-variant`,
    contrast: `${uid}-contrast`,
    spec: `${uid}-spec`,
    specHint: `${uid}-spec-hint`,
    platform: `${uid}-platform`,
    platformHint: `${uid}-platform-hint`,
  };
</script>

<div class="@container flex flex-col gap-4">
  <div class="grid gap-4 @md:grid-cols-2">
    <div class="flex flex-col gap-1">
      <label for={ids.variant} class="label">Variant</label>
      <select
        id={ids.variant}
        class="select w-full"
        value={config.variant}
        onchange={(event) => onchange?.({ variant: Number(event.currentTarget.value) })}
      >
        {#each VARIANTS as option (option.value)}
          <option value={option.value}>{option.label}</option>
        {/each}
      </select>
    </div>

    <div class="flex flex-col gap-1">
      <div class="flex justify-between">
        <label for={ids.contrast} class="label">Contrast</label>
        <output for={ids.contrast} class="label tabular-nums">{config.contrast.toFixed(1)}</output>
      </div>
      <input
        id={ids.contrast}
        type="range"
        class="range w-full"
        min="-1"
        max="1"
        step="0.1"
        value={config.contrast}
        oninput={(event) => onchange?.({ contrast: Number(event.currentTarget.value) })}
      />
    </div>
  </div>

  <details
    class="collapse-arrow collapse block overflow-clip border border-base-300"
    bind:open={advancedOpen}
  >
    <summary class="collapse-title">Advanced</summary>
    <div class="collapse-content grid gap-4 transition-none @md:grid-cols-2">
      <div class="flex flex-col gap-1">
        <label for={ids.spec} class="label">Spec version</label>
        <select
          id={ids.spec}
          class="select w-full"
          value={effectiveSpecVersion(config)}
          disabled={!specSupported}
          aria-describedby={specSupported ? undefined : ids.specHint}
          onchange={(event) =>
            onchange?.({ specVersion: event.currentTarget.value as ThemeConfig["specVersion"] })}
        >
          {#each SPEC_VERSIONS as version (version)}
            <option value={version}>{version}</option>
          {/each}
        </select>
        {#if !specSupported}
          <p id={ids.specHint} class="label text-xs">This variant only supports the 2021 spec.</p>
        {/if}
      </div>

      <div class="flex flex-col gap-1">
        <label for={ids.platform} class="label">Platform</label>
        <select
          id={ids.platform}
          class="select w-full"
          value={config.platform}
          disabled={!platformEnabled}
          aria-describedby={platformHint && ids.platformHint}
          onchange={(event) =>
            onchange?.({ platform: event.currentTarget.value as ThemeConfig["platform"] })}
        >
          {#each PLATFORMS as platform (platform)}
            <option value={platform}>{PLATFORM_LABELS[platform]}</option>
          {/each}
        </select>
        {#if platformHint}
          <p id={ids.platformHint} class="label text-xs">{platformHint}</p>
        {/if}
      </div>
    </div>
  </details>
</div>
