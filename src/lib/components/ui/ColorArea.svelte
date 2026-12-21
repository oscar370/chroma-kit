<script lang="ts">
  import { hexToRgb, rgbToHex, tryHexToRgb } from "#lib/color/conversions";
  import {
    channelIndex,
    clampChannelValue,
    constantChannel,
    fractionToValue,
    getSpace,
    resolveAxes,
    valueToFraction,
  } from "#lib/color/spaces";
  import type { ChannelId, ColorChannels, ColorSpace, Rgb, SpaceId } from "#lib/color/types";
  import { untrack } from "svelte";

  const DEFAULT_HEX = "#6750a4";

  function resolveRgb(hex: string): Rgb {
    return tryHexToRgb(hex) ?? hexToRgb(DEFAULT_HEX);
  }

  type Props = {
    value?: string;
    colorSpace?: SpaceId;
    xChannel?: ChannelId;
    yChannel?: ChannelId;
    size?: number;
    ariaLabel?: string;
    onchange?: (value: string) => void;
  };

  let {
    value = $bindable(DEFAULT_HEX),
    colorSpace = "hsl",
    xChannel,
    yChannel,
    size = 256,
    ariaLabel = "Color area",
    onchange,
  }: Props = $props();

  const RES = 256;

  let canvasEl = $state<HTMLCanvasElement | undefined>(undefined);
  let dragging = $state(false);

  let lastEmitted = untrack(() => value);
  let lastSpace: SpaceId = untrack(() => colorSpace);

  let channels = $state<ColorChannels>(
    untrack(() => getSpace(colorSpace).fromRgb(resolveRgb(value)))
  );

  let space = $derived(getSpace(colorSpace));
  let axes = $derived(resolveAxes(space, xChannel, yChannel));
  let xIndex = $derived(indexOf(space, axes.x));
  let yIndex = $derived(indexOf(space, axes.y));
  let constantChannelInfo = $derived(constantChannel(space, axes.x, axes.y));
  let constantIndex = $derived(indexOf(space, constantChannelInfo.id));

  let xValue = $derived(channels[xIndex]);
  let yValue = $derived(channels[yIndex]);
  let constantValue = $derived(channels[constantIndex]);

  let markerLeft = $derived(valueToFraction(space.channels[xIndex], xValue) * 100);
  let markerTop = $derived((1 - valueToFraction(space.channels[yIndex], yValue)) * 100);

  let valueText = $derived.by(() => {
    const xChannelInfo = space.channels[xIndex];
    const yChannelInfo = space.channels[yIndex];
    return `${xChannelInfo.label} ${format(xValue)}, ${yChannelInfo.label} ${format(yValue)}, ${constantChannelInfo.label} ${format(constantValue)} (${value})`;
  });

  function indexOf(space: ColorSpace, id: ChannelId): 0 | 1 | 2 {
    return channelIndex(space, id) as 0 | 1 | 2;
  }

  function format(value: number): string {
    return String(Math.round(value));
  }

  $effect(() => {
    const currentSpace = getSpace(colorSpace);
    const externalChange = value !== lastEmitted;
    const spaceChanged = currentSpace.id !== lastSpace;

    if (externalChange || spaceChanged) {
      lastEmitted = value;
      lastSpace = currentSpace.id;
      channels = currentSpace.fromRgb(resolveRgb(value));
    }
  });

  $effect(() => {
    draw(space, xIndex, yIndex, constantIndex, constantValue);
  });

  function draw(
    space: ColorSpace,
    xIdx: 0 | 1 | 2,
    yIdx: 0 | 1 | 2,
    cIdx: 0 | 1 | 2,
    constant: number
  ): void {
    const canvas = canvasEl;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const image = ctx.createImageData(RES, RES);
    const data = image.data;
    const xChannel = space.channels[xIdx];
    const yChannel = space.channels[yIdx];
    const out: ColorChannels = [0, 0, 0];
    out[cIdx] = constant;

    for (let py = 0; py < RES; py++) {
      const ny = (py + 0.5) / RES;
      const yVal = fractionToValue(yChannel, ny, true);
      for (let px = 0; px < RES; px++) {
        const nx = (px + 0.5) / RES;
        const xVal = fractionToValue(xChannel, nx, false);
        out[xIdx] = xVal;
        out[yIdx] = yVal;
        const rgb = space.toRgb(out);
        const offset = (py * RES + px) * 4;
        data[offset] = rgb[0];
        data[offset + 1] = rgb[1];
        data[offset + 2] = rgb[2];
        data[offset + 3] = 255;
      }
    }

    ctx.putImageData(image, 0, 0);
  }

  function setFromPointer(event: PointerEvent): void {
    const canvas = canvasEl;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const xVal = fractionToValue(space.channels[xIndex], nx, false);
    const yVal = fractionToValue(space.channels[yIndex], ny, true);
    updateChannels(xVal, yVal);
  }

  function updateChannels(xVal: number, yVal: number): void {
    const next: ColorChannels = [channels[0], channels[1], channels[2]];
    next[xIndex] = xVal;
    next[yIndex] = yVal;
    channels = next;
    commit(rgbToHex(space.toRgb(next)));
  }

  function commit(color: string): void {
    lastEmitted = color;
    value = color;
    onchange?.(color);
  }

  function handleKeydown(event: KeyboardEvent): void {
    const xChannelInfo = space.channels[xIndex];
    const yChannelInfo = space.channels[yIndex];
    let xVal = channels[xIndex];
    let yVal = channels[yIndex];

    // Arrow keys move the x/y channels; PageUp/PageDown take large y steps.
    switch (event.key) {
      case "ArrowLeft":
        xVal -= xChannelInfo.step;
        break;
      case "ArrowRight":
        xVal += xChannelInfo.step;
        break;
      case "ArrowUp":
        yVal += yChannelInfo.step;
        break;
      case "ArrowDown":
        yVal -= yChannelInfo.step;
        break;
      case "PageUp":
        yVal += yChannelInfo.step * 10;
        break;
      case "PageDown":
        yVal -= yChannelInfo.step * 10;
        break;
      case "Home":
        xVal = xChannelInfo.min;
        break;
      case "End":
        xVal = xChannelInfo.max;
        break;
      default:
        return;
    }

    event.preventDefault();
    updateChannels(clampChannelValue(xChannelInfo, xVal), clampChannelValue(yChannelInfo, yVal));
  }

  function handlePointerDown(event: PointerEvent): void {
    dragging = true;
    canvasEl?.setPointerCapture(event.pointerId);
    setFromPointer(event);
  }

  function handlePointerMove(event: PointerEvent): void {
    if (!dragging) return;
    setFromPointer(event);
  }

  function handlePointerUp(event: PointerEvent): void {
    if (!dragging) return;
    dragging = false;
    canvasEl?.releasePointerCapture(event.pointerId);
  }
</script>

<div class="relative" style="width: {size}px; height: {size}px">
  <canvas
    bind:this={canvasEl}
    width={RES}
    height={RES}
    class="block h-full w-full cursor-crosshair touch-none rounded-md focus-visible:shadow-[0_0_0_2px_rgba(0,0,0,0.55),0_0_0_4px_rgba(255,255,255,0.9)] focus-visible:outline-none"
    role="slider"
    tabindex="0"
    aria-label={ariaLabel}
    aria-valuemin={space.channels[xIndex].min}
    aria-valuemax={space.channels[xIndex].max}
    aria-valuenow={Math.round(xValue)}
    aria-valuetext={valueText}
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointercancel={handlePointerUp}
    onkeydown={handleKeydown}
  ></canvas>

  <div
    class="pointer-events-none absolute"
    style="left: {markerLeft}%; top: {markerTop}%; transform: translate(-50%, -50%);"
    aria-hidden="true"
  >
    <div
      class="h-4 w-4 rounded-full"
      style="box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55), 0 0 0 3px rgba(255, 255, 255, 0.9);"
    ></div>
  </div>
</div>
