import { nativeImage } from "electron";
import type { CanvasImageExport } from "../../shared/types/canvas";

export function canvasImageBytes(input: CanvasImageExport): Buffer {
  if (
    !input ||
    !["png", "jpg"].includes(input.format) ||
    typeof input.dataUrl !== "string" ||
    input.dataUrl.length > 48_000_000 ||
    typeof input.name !== "string" ||
    input.name.length > 200
  ) {
    throw new Error("Invalid canvas image.");
  }
  const mime = input.format === "png" ? "png" : "jpeg";
  if (
    !new RegExp(`^data:image/${mime};base64,[A-Za-z0-9+/]+={0,2}$`).test(
      input.dataUrl,
    )
  )
    throw new Error("Invalid canvas image format.");
  const image = nativeImage.createFromDataURL(input.dataUrl);
  const size = image.getSize();
  if (image.isEmpty() || size.width > 8192 || size.height > 8192)
    throw new Error("Canvas image is empty or too large.");
  return input.format === "png" ? image.toPNG() : image.toJPEG(95);
}
