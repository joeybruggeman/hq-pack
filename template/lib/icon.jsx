import { ImageResponse } from "next/og";
import { brand, onColor } from "./hq";

// A simple icon in the brand colour with the first letter, for the phone home screen.
export function brandIcon(size) {
  const b = brand();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: b.primary, color: onColor(b.primary), fontSize: size * 0.55, fontWeight: 700, fontFamily: "sans-serif" }}>
        {b.name.slice(0, 1).toUpperCase()}
      </div>
    ),
    { width: size, height: size }
  );
}
