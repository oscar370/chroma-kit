import { clamp, hsbToRgb, hslToRgb, rgbToHsb, rgbToHsl } from "./conversions";
import type { Channel, ChannelId, ColorSpace, SpaceId } from "./types";

const rgbChannels: readonly [Channel, Channel, Channel] = [
  { id: "red", label: "Red", min: 0, max: 255, step: 1 },
  { id: "green", label: "Green", min: 0, max: 255, step: 1 },
  { id: "blue", label: "Blue", min: 0, max: 255, step: 1 },
];

const hueChannel: Channel = { id: "hue", label: "Hue", min: 0, max: 360, step: 1, cyclic: true };
const saturationChannel: Channel = {
  id: "saturation",
  label: "Saturation",
  min: 0,
  max: 100,
  step: 1,
};

const hslChannels: readonly [Channel, Channel, Channel] = [
  hueChannel,
  saturationChannel,
  { id: "lightness", label: "Lightness", min: 0, max: 100, step: 1 },
];

const hsbChannels: readonly [Channel, Channel, Channel] = [
  hueChannel,
  saturationChannel,
  { id: "brightness", label: "Brightness", min: 0, max: 100, step: 1 },
];

const registry: Record<SpaceId, ColorSpace> = {
  rgb: {
    id: "rgb",
    label: "RGB",
    channels: rgbChannels,
    fromRgb: (rgb) => rgb,
    toRgb: (channels) => channels,
  },
  hsl: {
    id: "hsl",
    label: "HSL",
    channels: hslChannels,
    fromRgb: (rgb) => rgbToHsl(rgb),
    toRgb: (channels) => hslToRgb(channels),
  },
  hsb: {
    id: "hsb",
    label: "HSB",
    channels: hsbChannels,
    fromRgb: (rgb) => rgbToHsb(rgb),
    toRgb: (channels) => hsbToRgb(channels),
  },
};

export const defaultAxes: Record<SpaceId, { x: ChannelId; y: ChannelId }> = {
  rgb: { x: "red", y: "green" },
  hsl: { x: "saturation", y: "lightness" },
  hsb: { x: "saturation", y: "brightness" },
};

export function getSpace(id: SpaceId): ColorSpace {
  return registry[id];
}

export function channelIndex(space: ColorSpace, channelId: ChannelId): number {
  return space.channels.findIndex((channel) => channel.id === channelId);
}

export function getChannel(space: ColorSpace, channelId: ChannelId): Channel {
  const channel = space.channels.find((candidate) => candidate.id === channelId);

  if (!channel) {
    throw new Error(`Channel "${channelId}" is not part of color space "${space.id}".`);
  }

  return channel;
}

export function constantChannel(space: ColorSpace, x: ChannelId, y: ChannelId): Channel {
  const channel = space.channels.find((candidate) => candidate.id !== x && candidate.id !== y);

  if (!channel) {
    throw new Error(
      `No constant channel left in color space "${space.id}" for axes "${x}" and "${y}".`
    );
  }

  return channel;
}

export function resolveAxes(
  space: ColorSpace,
  x?: ChannelId,
  y?: ChannelId
): { x: ChannelId; y: ChannelId } {
  const fallback = defaultAxes[space.id];
  const resolvedX = x !== undefined && channelIndex(space, x) !== -1 ? x : fallback.x;
  const resolvedY = y !== undefined && channelIndex(space, y) !== -1 ? y : fallback.y;

  if (resolvedX === resolvedY) {
    return fallback;
  }

  return { x: resolvedX, y: resolvedY };
}

export function clampChannelValue(channel: Channel, value: number): number {
  if (channel.cyclic) {
    const range = channel.max - channel.min;
    return ((((value - channel.min) % range) + range) % range) + channel.min;
  }

  return clamp(channel.min, channel.max, value);
}

export function fractionToValue(channel: Channel, fraction: number, inverted = false): number {
  const normalized = clamp(0, 1, inverted ? 1 - fraction : fraction);
  return clampChannelValue(channel, channel.min + normalized * (channel.max - channel.min));
}

export function valueToFraction(channel: Channel, value: number): number {
  const clamped = clampChannelValue(channel, value);
  return (clamped - channel.min) / (channel.max - channel.min);
}
