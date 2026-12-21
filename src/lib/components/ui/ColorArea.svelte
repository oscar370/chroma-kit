<script lang="ts">
  import { clamp } from "#lib/color/math";
  import type { Hsb } from "#lib/color/types";

  type Props = {
    hsb: Hsb;
    size?: number;
    ariaLabel?: string;
    autofocus?: boolean;
    onchange?: (hsb: Hsb) => void;
  };

  let {
    hsb = $bindable(),
    size = 256,
    ariaLabel = "Saturation and brightness",
    autofocus = false,
    onchange,
  }: Props = $props();

  let dragging = false;

  let valueText = $derived(`Saturation ${Math.round(hsb.s)}%, brightness ${Math.round(hsb.b)}%`);

  function update(s: number, b: number): void {
    const next: Hsb = { h: hsb.h, s: clamp(0, 100, s), b: clamp(0, 100, b) };
    if (next.s === hsb.s && next.b === hsb.b) return;

    hsb = next;
    onchange?.(next);
  }

  type AreaPointerEvent = PointerEvent & { currentTarget: HTMLDivElement };

  function setFromPointer(event: AreaPointerEvent): void {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    update(x * 100, (1 - y) * 100);
  }

  function handleKeydown(event: KeyboardEvent): void {
    let { s, b } = hsb;

    // Horizontal keys move saturation; vertical keys move brightness.
    switch (event.key) {
      case "ArrowLeft":
        s -= 1;
        break;
      case "ArrowRight":
        s += 1;
        break;
      case "ArrowUp":
        b += 1;
        break;
      case "ArrowDown":
        b -= 1;
        break;
      case "PageUp":
        b += 10;
        break;
      case "PageDown":
        b -= 10;
        break;
      case "Home":
        s = 0;
        break;
      case "End":
        s = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    update(s, b);
  }

  function handlePointerDown(event: AreaPointerEvent): void {
    if (event.button !== 0) return;
    dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event);
  }

  function handlePointerMove(event: AreaPointerEvent): void {
    if (!dragging) return;
    setFromPointer(event);
  }

  function handlePointerUp(event: AreaPointerEvent): void {
    if (!dragging) return;
    dragging = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }
</script>

<!-- Consumers opt in, e.g. to move focus into a popover when it opens. -->
<!-- svelte-ignore a11y_autofocus -->
<div
  {autofocus}
  class="relative cursor-crosshair touch-none rounded-md forced-color-adjust-none focus-visible:shadow-[0_0_0_2px_rgba(0,0,0,0.55),0_0_0_4px_rgba(255,255,255,0.9)] focus-visible:outline-none"
  style:width="{size}px"
  style:height="{size}px"
  style:background="linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff,
  transparent), hsl({hsb.h} 100% 50%)"
  role="slider"
  tabindex="0"
  aria-label={ariaLabel}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(hsb.s)}
  aria-valuetext={valueText}
  onpointerdown={handlePointerDown}
  onpointermove={handlePointerMove}
  onpointerup={handlePointerUp}
  onpointercancel={handlePointerUp}
  onkeydown={handleKeydown}
>
  <div
    class="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
    style:left="{hsb.s}%"
    style:top="{100 - hsb.b}%"
    style:box-shadow="0 0 0 1px rgba(0, 0, 0, 0.55), 0 0 0 3px rgba(255, 255, 255, 0.9)"
    aria-hidden="true"
  ></div>
</div>
