// The service worker: shows a notification, and opens the HQ when the owner taps it. A route, so an update of the pack brings it along.
const CODE = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || "Your HQ", { body: d.body || "", icon: "/icon", data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (open) => {
    for (const c of open) {
      try { await c.navigate(url); return await c.focus(); } catch {}
    }
    return self.clients.openWindow(url);
  }));
});
`;

export const dynamic = "force-static";
export const GET = () => new Response(CODE, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache" } });
