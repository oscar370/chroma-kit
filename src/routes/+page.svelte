<script lang="ts">
  import placeholder from "#lib/assets/placeholder_image_component.webp";
  import ComponentPreview from "#lib/components/theme/ComponentPreview.svelte";
  import ThemeControls from "#lib/components/theme/ThemeControls.svelte";
  import ColorPicker from "#lib/components/ui/ColorPicker.svelte";
  import ImagePicker from "#lib/components/ui/ImagePicker.svelte";
  import { seedFromImage } from "#lib/theme/seed";
  import { getThemeState } from "#lib/theme/state.svelte";

  const themeState = getThemeState();

  let busy = $state(false);
  let latestRequest = 0;

  function handleImageChange(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    const file = event.currentTarget.files?.[0];
    if (file) void applyImageSeed(file);
  }

  async function applyImageSeed(file: File): Promise<void> {
    // Only the last selected image may set the seed if extractions overlap.
    const request = ++latestRequest;
    busy = true;
    try {
      const seed = await seedFromImage(file);
      if (request === latestRequest) themeState.config.seed = seed;
    } catch {
      // Undecodable images keep the previous seed.
    } finally {
      if (request === latestRequest) busy = false;
    }
  }
</script>

<main class="flex flex-col gap-6 p-6">
  <div class="tabs-box tabs">
    <input class="tab" type="radio" name="generator" aria-label="Color Picker" checked />
    <div class="tab-content border-base-300 bg-base-100 p-6">
      <div class="mx-auto flex max-w-md flex-col gap-1">
        <label for="seed" class="label">Seed color</label>
        <ColorPicker id="seed" bind:value={themeState.config.seed} />
      </div>
    </div>

    <input class="tab" type="radio" name="generator" aria-label="Image" />
    <div class="tab-content border-base-300 bg-base-100 p-6">
      <div class="mx-auto max-w-md">
        <ImagePicker defaultSrc={placeholder} onchange={handleImageChange} />
      </div>
    </div>
  </div>

  <ThemeControls
    config={themeState.config}
    onchange={(change) => {
      Object.assign(themeState.config, change);
    }}
  />

  <ComponentPreview {busy} />
</main>
