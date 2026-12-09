import "./globals.css";
import Link from "next/link";
import { brand, fontsHref, onColor } from "@/lib/hq";

export function generateMetadata() {
  const b = brand();
  return { title: `${b.name} HQ`, appleWebApp: { capable: true, title: `${b.name} HQ`, statusBarStyle: "default" } };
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
    "--text": b.text,
    "--heading-font": `"${b.headingFont}", system-ui, sans-serif`,
    "--body-font": `"${b.bodyFont}", system-ui, sans-serif`,
  };
  return (
    <html lang="en" style={vars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontsHref(b)} />
      </head>
      <body>
        <header className="top">
          <Link href="/" className="brandmark">
            {b.logo ? <img src={b.logo} alt={b.name} /> : <span className="wordmark">{b.name}</span>}
            <span className="hqtag">HQ</span>
          </Link>
          {b.website ? (
            <a className="site" href={b.website} target="_blank" rel="noreferrer">
              website
            </a>
          ) : null}
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
