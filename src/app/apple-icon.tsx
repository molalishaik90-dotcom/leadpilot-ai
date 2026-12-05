import { renderPwaIcon } from "@/lib/pwa-icon";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

/** Generates the 180x180 iOS Safari home screen touch icon. */
export default function AppleIcon() {
  return renderPwaIcon({
    width: size.width,
    height: size.height,
    roundedOuter: false,
  });
}
