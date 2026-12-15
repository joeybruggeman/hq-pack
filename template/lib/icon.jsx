import { ImageResponse } from "next/og";
import { brand } from "./hq";

// A simple icon in the HQ look (ink on butter) with the first letter, for the phone home screen.
export function brandIcon(size) {
  const b = brand();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fbe7b8", color: "#1b1512", fontSize: size * 0.55, fontWeight: 700, fontFamily: "sans-serif" }}>
        {b.name.slice(0, 1).toUpperCase()}
      </div>
    ),
    { width: size, height: size }
  );
}
