// The date filter the owner picked, read from their browser (only used on the server).
import { cookies } from "next/headers";
import { COOKIE, parse } from "@/lib/period";

export const choice = async () => parse((await cookies()).get(COOKIE)?.value);
export const now = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Brussels" });
