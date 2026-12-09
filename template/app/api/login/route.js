import { NextResponse } from "next/server";
import { sessionValue } from "@/lib/session";

export async function POST(req) {
  const form = await req.formData();
  const given = String(form.get("password") || "");
  const url = new URL(req.url);
  const expected = process.env.HQ_PASSWORD || "";
  if (!expected || given !== expected) {
    return NextResponse.redirect(new URL("/login?wrong=1", url.origin), 303);
  }
  const res = NextResponse.redirect(new URL("/", url.origin), 303);
  res.cookies.set("hq_session", await sessionValue(expected), {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return res;
}
