import { brand } from "@/lib/hq";

export default function manifest() {
  const b = brand();
  return {
    name: `${b.name} HQ`,
    short_name: `${b.name} HQ`.slice(0, 12),
    start_url: "/",
    display: "standalone",
    background_color: b.background,
    theme_color: b.primary,
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
