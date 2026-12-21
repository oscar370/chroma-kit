<script lang="ts">
  import { hueName } from "#lib/color/hue";

  type Props = {
    hue: number;
    ariaLabel?: string;
    onchange?: (hue: number) => void;
  };

  let { hue = $bindable(), ariaLabel = "Hue", onchange }: Props = $props();

  // The thumb center never reaches the input edges, so the end stops are inset
  // by half a thumb to keep the color under the thumb equal to its hue.
  const TRACK =
    "linear-gradient(to right, #f00 calc(var(--range-thumb-size) / 2), #ff0, #0f0, #0ff, #00f, #f0f, #f00 calc(100% - var(--range-thumb-size) / 2))";

  let valueText = $derived(`${Math.round(hue)} degrees, ${hueName(hue)}`);

  function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
    const next = event.currentTarget.valueAsNumber;
    if (next === hue) return;

    hue = next;
    onchange?.(next);
  }
</script>

<input
  type="range"
  min="0"
  max="360"
  step="1"
  class="range w-full forced-color-adjust-none"
  style:--range-fill="0"
  style:--range-bg="transparent"
  style:--range-thumb="hsl({hue} 100% 50%)"
  style:background={TRACK}
  value={hue}
  aria-label={ariaLabel}
  aria-valuetext={valueText}
  oninput={handleInput}
/>
