import { ImageResponse } from "next/og";

interface RenderPwaIconOptions {
  width: number;
  height: number;
  roundedOuter: boolean;
}

/**
 * Renders the LeadPilot AI dark-navy rounded monogram icon via next/og ImageResponse.
 */
export function renderPwaIcon({
  width,
  height,
  roundedOuter,
}: RenderPwaIconOptions): ImageResponse {
  const badgeSize = Math.round(width * 0.72);
  const badgeRadius = Math.round(badgeSize * 0.26);
  const outerRadius = roundedOuter ? Math.round(width * 0.22) : 0;
  const fontSize = Math.round(width * 0.36);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b1120",
          borderRadius: outerRadius,
        }}
      >
        <div
          style={{
            width: badgeSize,
            height: badgeSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: badgeRadius,
            background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
            border: "2px solid rgba(125, 211, 252, 0.45)",
            boxShadow: "0 10px 28px rgba(37, 99, 235, 0.45)",
            color: "#f8fafc",
            fontSize,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            fontFamily: "sans-serif",
          }}
        >
          LP
        </div>
      </div>
    ),
    {
      width,
      height,
    }
  );
}
