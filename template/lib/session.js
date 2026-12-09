// The cookie holds a hash of the password, never the password itself.
// Works in middleware (edge) and in route handlers.
export async function sessionValue(password) {
  const data = new TextEncoder().encode(`hq-session:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
