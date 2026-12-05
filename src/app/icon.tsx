import { renderPwaIcon } from "@/lib/pwa-icon";

export const size = {
  width: 192,
  height: 192,
};

export const contentType = "image/png";

/** Generates the 192x192 Android / Chrome PWA app icon. */
export default function Icon() {
  return renderPwaIcon({
    width: size.width,
    height: size.height,
    roundedOuter: true,
  });
}
