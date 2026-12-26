import OgImage, { alt as ogAlt, size as ogSize } from "./opengraph-image";

// Same card as the Open Graph image, emitted as twitter:image. Declared as own
// exports (not `export … from`) so Next's metadata-image analysis sees them.
export const alt = ogAlt;
export const size = ogSize;
export const contentType = "image/png";

export default function TwitterImage() {
  return OgImage();
}
