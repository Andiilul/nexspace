/** Choose the higher-contrast dot color, independent of the app palette. */
export function canvasGridColor(background: string): string {
  const hex = /^#[\da-f]{6}$/i.test(background) ? background : '#FFFFFF';
  const channels = [1, 3, 5].map(offset => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? '#00000070' : '#FFFFFF70';
}
