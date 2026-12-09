"use server";
// The buttons in the HQ. Each click is one row in the database; `npm run sync` later writes it into the files.
import { revalidatePath } from "next/cache";
import { addEvent } from "@/lib/db";

const str = (fd, k, max = 2000) => String(fd.get(k) || "").trim().slice(0, max);

export async function tick(fd) {
  const text = str(fd, "text", 500);
  if (!text) return;
  await addEvent({ kind: "tick", target: text, value: str(fd, "done") === "1" ? "done" : "open" });
  revalidatePath("/", "layout");
}

export async function decide(fd) {
  const target = str(fd, "target", 300);
  const value = str(fd, "value", 20);
  if (!target || !/^(kept|wiped|open|\d{1,2})$/.test(value)) return;
  await addEvent({ kind: "decide", target, value, note: str(fd, "note") });
  revalidatePath("/", "layout");
}

export async function ask(fd) {
  const note = str(fd, "note");
  if (!note) return;
  await addEvent({ kind: "request", target: str(fd, "for", 60), note });
  revalidatePath("/", "layout");
}
