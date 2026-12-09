import "./globals.css";
import { brand, fontsHref, onColor } from "@/lib/hq";

export function generateMetadata() {
  const b = brand();
  return { title: { default: `${b.name} HQ`, template: `%s · ${b.name} HQ` }, appleWebApp: { capable: true, title: `${b.name} HQ`, statusBarStyle: "default" } };
}

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  const b = brand();
  const vars = {
    "--primary": b.primary,
    "--on-primary": onColor(b.primary),
    "--accent": b.accent,
    "--on-accent": onColor(b.accent),
    "--bg": b.background,
    "--surface": b.surface,
    "--text": b.text,
    "--heading-font": `"${b.headingFont}", system-ui, sans-serif`,
    "--body-font": `"${b.bodyFont}", system-ui, sans-serif`,
  };
  return (
    <html lang={b.language && b.language.length === 2 ? b.language : "en"} style={vars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontsHref(b)} />
      </head>
      <body>{children}</body>
    </html>
  );
}
