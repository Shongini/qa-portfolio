import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";

test("legacy migration retires only the portfolio worker and its precache", async ({ page, browser, baseURL }) => {
  const retirement = await readFile("scripts/retire-legacy-worker.js", "utf8");
  if (new URL(baseURL ?? "").pathname === "/qa-portfolio/") {
    expect(await readFile("dist/sw.js", "utf8")).toBe(retirement);
  } else {
    await expect(readFile("dist/sw.js")).rejects.toThrow(/ENOENT/);
  }

  let release = false;
  const legacy = `
    self.addEventListener('install', event => event.waitUntil((async () => {
      const cache = await caches.open('workbox-precache-v2-' + self.registration.scope);
      await cache.put(self.registration.scope, new Response('stale application shell'));
      await self.skipWaiting();
    })()));
    self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
    self.addEventListener('fetch', event => {
      if (event.request.mode === 'navigate') {
        event.respondWith(caches.match(self.registration.scope));
      }
    });`;
  const server = createServer((request, response) => {
    if (request.url === "/qa-portfolio/sw.js" || request.url === "/vela-ai/sw.js") {
      response.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
      response.end(release && request.url === "/qa-portfolio/sw.js" ? retirement : legacy);
    } else {
      response.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "no-store" });
      response.end("<h1>current static page</h1>");
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
  const portfolio = `${origin}/qa-portfolio/`;
  const vela = `${origin}/vela-ai/`;
  try {
    await page.goto(portfolio);
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/qa-portfolio/sw.js");
      await navigator.serviceWorker.ready;
      await navigator.serviceWorker.register("/vela-ai/sw.js");
      await caches.open(`workbox-precache-v2-${location.origin}/`);
      await caches.open("unrelated-cache");
    });
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(`${portfolio}sw.js`);
    await expect.poll(() => page.evaluate(() => caches.keys())).toContain(`workbox-precache-v2-${vela}`);
    await page.reload();
    await expect(page.locator("body")).toHaveText("stale application shell");

    release = true;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration("/qa-portfolio/");
      await registration?.update();
    });
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((item) => item.scope))).toEqual([vela]);
    expect(await page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([
      `workbox-precache-v2-${vela}`, `workbox-precache-v2-${origin}/`, "unrelated-cache",
    ]));
    expect(await page.evaluate(() => caches.keys())).not.toContain(`workbox-precache-v2-${portfolio}`);
    await page.reload();
    await expect(page.getByRole("heading")).toHaveText("current static page");
    expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
    const freshContext = await browser.newContext();
    try {
      const fresh = await freshContext.newPage();
      await fresh.goto(portfolio);
      await expect(fresh.getByRole("heading")).toHaveText("current static page");
      expect(await fresh.evaluate(() => navigator.serviceWorker.getRegistrations())).toEqual([]);
    } finally {
      await freshContext.close();
    }
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => {
      server.close(() => { resolve(); });
    });
  }
});
