<script lang="ts">
  import placeholder from "#lib/assets/placeholder_image_component.webp";
  import ComponentPreview from "#lib/components/theme/ComponentPreview.svelte";
  import Palette from "#lib/components/theme/Palette.svelte";
  import ThemeControls from "#lib/components/theme/ThemeControls.svelte";
  import ColorPicker from "#lib/components/ui/ColorPicker.svelte";
  import ImagePicker from "#lib/components/ui/ImagePicker.svelte";
  import { seedFromImage } from "#lib/theme/seed";
  import { getThemeState } from "#lib/theme/state.svelte";

  const DESCRIPTION =
    "Generate Material Design 3 color themes from a color or an image, and export them as code.";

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

<svelte:head>
  <title>Chroma Kit</title>
  <meta name="description" content={DESCRIPTION} />
</svelte:head>

<main class="mx-auto flex max-w-7xl flex-col gap-6 p-6 pb-28">
  <header>
    <h1 class="text-3xl font-bold">Chroma Kit</h1>
    <p class="mt-1 text-base-content/70">{DESCRIPTION}</p>
  </header>

  <div class="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[25rem_minmax(0,1fr)]">
    <aside
      class="flex flex-col gap-6 rounded-box border border-base-300 p-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto"
      aria-label="Theme options"
    >
      <div class="tabs-border tabs">
        <input class="tab grow" type="radio" name="generator" aria-label="Color" checked />
        <div class="tab-content pt-4">
          <div class="flex flex-col gap-1">
            <label for="seed" class="label">Seed color</label>
            <ColorPicker id="seed" bind:value={themeState.config.seed} />
          </div>
        </div>

        <input class="tab grow" type="radio" name="generator" aria-label="Image" />
        <div class="tab-content pt-4">
          <ImagePicker defaultSrc={placeholder} onchange={handleImageChange} />
        </div>
      </div>

      <ThemeControls
        config={themeState.config}
        onchange={(change) => {
          Object.assign(themeState.config, change);
        }}
      />
    </aside>

    <div class="flex flex-col gap-6">
      <Palette theme={themeState.theme} />
      <ComponentPreview {busy} />
    </div>
  </div>
</main>
