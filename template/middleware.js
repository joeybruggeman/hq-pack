import { NextResponse } from "next/server";
import { sessionValue } from "./lib/session";

// One password for the whole HQ (HQ_PASSWORD in Vercel). Without it set, the HQ is open: that is only for working on this computer.
const OPEN = ["/login", "/api/login", "/manifest.webmanifest", "/icon", "/apple-icon", "/sw.js"];
const LOGO = /^\/brand\/logo[\w.-]*\.(png|svg|jpe?g|webp)$/i; // the login page shows the logo, nothing else in /brand/ is open

export async function middleware(req) {
  const password = process.env.HQ_PASSWORD;
  if (!password) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (LOGO.test(pathname) || OPEN.some((p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p + "?"))) return NextResponse.next();
  if (req.cookies.get("hq_session")?.value === (await sessionValue(password))) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/|favicon).*)"] };
