<script lang="ts">
  import { formatColor, parseColor } from "#lib/color/format";
  import { hsbToRgb, rgbToHsb } from "#lib/color/hsb";
  import { hexToRgb, rgbToHex } from "#lib/color/rgb";
  import type { ColorFormat, Hsb } from "#lib/color/types";
  import ColorArea from "./ColorArea.svelte";
  import HueSlider from "./HueSlider.svelte";

  type Props = {
    value?: string;
    format?: ColorFormat;
    id?: string;
    onchange?: (value: string) => void;
  };

  const DEFAULT_VALUE = "#6750a4";
  const FORMATS: { value: ColorFormat; label: string }[] = [
    { value: "hex", label: "HEX" },
    { value: "rgb", label: "RGB" },
    { value: "hsl", label: "HSL" },
    { value: "oklch", label: "OKLCH" },
  ];

  const uid = $props.id();

  let {
    value = $bindable(DEFAULT_VALUE),
    format = $bindable("hex"),
    id = `${uid}-input`,
    onchange,
  }: Props = $props();

  const popoverId = `${uid}-popover`;
  const anchorName = `--${uid}-anchor`;

  // `current` mirrors the latest HSB so external hex values can reuse its hue
  // (grays) and saturation (black). `emitted` marks hex values this picker
  // produced, which must not rebuild `hsb`: rounding to 8 bits would snap small
  // keyboard steps back to the previous color.
  let current: Hsb = rgbToHsb(hexToRgb(DEFAULT_VALUE) ?? { r: 0, g: 0, b: 0 });
  let emitted: string | undefined;

  let hsb = $derived(syncFromValue(value));
  let rgb = $derived(hsbToRgb(hsb));
  let hex = $derived(rgbToHex(rgb));

  let draft = $state<string | null>(null);
  let invalid = $state(false);
  let text = $derived(draft ?? formatColor(rgb, format));

  function syncFromValue(next: string): Hsb {
    if (next === emitted) return current;

    const parsed = hexToRgb(next);
    if (parsed) current = rgbToHsb(parsed, current);
    return current;
  }

  function commit(next: Hsb): void {
    current = next;
    hsb = next;

    const nextHex = rgbToHex(hsbToRgb(next));
    if (nextHex === value) return;

    emitted = nextHex;
    value = nextHex;
    onchange?.(nextHex);
  }

  function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
    draft = event.currentTarget.value;
    invalid = false;

    const parsed = parseColor(draft);
    if (parsed) commit(rgbToHsb(parsed, current));
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (draft === null) return;

    if (event.key === "Enter") {
      if (parseColor(draft)) draft = null;
      else invalid = true;
    } else if (event.key === "Escape") {
      draft = null;
      invalid = false;
    }
  }

  function handleBlur(): void {
    draft = null;
    invalid = false;
  }
</script>

<div class="join" style:anchor-name={anchorName}>
  <button
    type="button"
    class="btn join-item px-3"
    popovertarget={popoverId}
    aria-label="Open color picker"
  >
    <span
      class="size-5 rounded-field border border-base-content/20"
      style:background-color={hex}
      aria-hidden="true"
    ></span>
  </button>
  <input
    {id}
    type="text"
    class={["input join-item w-[calc(28ch+2rem)] tabular-nums", { "input-error": invalid }]}
    value={text}
    spellcheck="false"
    autocomplete="off"
    aria-invalid={invalid}
    oninput={handleInput}
    onkeydown={handleKeydown}
    onblur={handleBlur}
  />
  <select class="select join-item w-24" aria-label="Color format" bind:value={format}>
    {#each FORMATS as option (option.value)}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
</div>

<div
  id={popoverId}
  popover="auto"
  role="dialog"
  aria-label="Color picker"
  class="dropdown mt-1 rounded-box bg-base-200 p-4 shadow-sm [position-try-fallbacks:flip-block]"
  style:position-anchor={anchorName}
>
  <div class="flex flex-col gap-3">
    <ColorArea autofocus {hsb} onchange={commit} />
    <HueSlider hue={hsb.h} onchange={(h: number) => commit({ ...hsb, h })} />
  </div>
</div>
