export type Rgb = [number, number, number];

export type ColorChannels = [number, number, number];

export type SpaceId = "rgb" | "hsl" | "hsb";

export type ChannelId =
  "red" | "green" | "blue" | "hue" | "saturation" | "lightness" | "brightness";

export type Channel = {
  id: ChannelId;
  label: string;
  min: number;
  max: number;
  step: number;
  cyclic?: boolean;
};

export type ColorSpace = {
  id: SpaceId;
  label: string;
  channels: readonly [Channel, Channel, Channel];
  fromRgb: (rgb: Rgb) => ColorChannels;
  toRgb: (channels: ColorChannels) => Rgb;
};
