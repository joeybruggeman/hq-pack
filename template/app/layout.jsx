import "./globals.css";
import { Bricolage_Grotesque, DM_Mono, Fraunces } from "next/font/google";
import { brand } from "@/lib/hq";

// One fixed look for every HQ (the Stilo HQ look). The owner's own branding can come later, after a brand scan.
const serif = Fraunces({ subsets: ["latin"], variable: "--f-serif", display: "swap", axes: ["SOFT", "WONK", "opsz"] });
const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

export function generateMetadata() {
  const b = brand();
  return { title: { default: `${b.name} HQ`, template: `%s · ${b.name} HQ` }, appleWebApp: { capable: true, title: `${b.name} HQ`, statusBarStyle: "default" } };
}

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#f7f6f5" };

export default function RootLayout({ children }) {
  const b = brand();
  return (
    <html lang={b.language && b.language.length === 2 ? b.language : "en"} className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
