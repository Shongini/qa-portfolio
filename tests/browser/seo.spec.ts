import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { absoluteUrl, createSiteConfig, pageMetadata, personStructuredData } from "../../src/seo";
import { routes } from "../../src/routing";
import { featuredProject } from "../../src/projects";

const mode = process.env.PORTFOLIO_TEST_MODE === "release" ? "release" : "review";
test.use({ javaScriptEnabled: false });

for (const route of routes) {
  test(`SEO static metadata and assets ${route.locale} ${route.page} (${mode})`, async ({ page, baseURL }) => {
    const base = new URL(baseURL ?? "").pathname;
    const site = createSiteConfig(base, process.env.SITE_URL, mode);
    const metadata = pageMetadata(site, route);
    const response = await page.goto(route.path.slice(1) || "./");
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toContain("<h1>");
    await expect(page.locator("html")).toHaveAttribute("lang", route.locale);
    await expect(page).toHaveTitle(metadata.title);
    await expect(page.locator("title")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", metadata.canonical);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
    for (const { lang, href } of metadata.alternates) await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute("href", href);
    const expected = {
      "name:description": metadata.description, "name:robots": metadata.robots,
      "property:og:title": metadata.title, "property:og:description": metadata.description,
      "property:og:url": metadata.canonical, "property:og:type": metadata.type,
      "property:og:locale": metadata.locale, "property:og:locale:alternate": metadata.alternateLocale,
      "property:og:site_name": metadata.siteName, "property:og:image": metadata.image,
      "property:og:image:type": "image/png", "property:og:image:width": "1200", "property:og:image:height": "630", "property:og:image:alt": metadata.imageAlt,
      "name:twitter:card": "summary_large_image", "name:twitter:title": metadata.title, "name:twitter:description": metadata.description,
      "name:twitter:image": metadata.image, "name:twitter:image:alt": metadata.imageAlt,
    };
    for (const [key, value] of Object.entries(expected)) {
      const split = key.indexOf(":");
      const element = page.locator(`meta[${key.slice(0, split)}="${key.slice(split + 1)}"]`);
      await expect(element).toHaveCount(1);
      await expect(element).toHaveAttribute("content", value);
    }
    const ld = page.locator('script[type="application/ld+json"]');
    if (route.page === "home") {
      await expect(ld).toHaveCount(1);
      expect(JSON.parse(await ld.textContent() ?? "")).toEqual(personStructuredData(site));
      await expect(page.locator(".portrait img")).toHaveAttribute("fetchpriority", "high");
      await expect(page.locator('link[rel="preload"][as="image"]')).toHaveAttribute("fetchpriority", "high");
    } else await expect(ld).toHaveCount(0);

    const references = await page.evaluate(() => {
      const elements = [...document.querySelectorAll("a[href], link[href], [src], [srcset], [imagesrcset]")];
      return elements.flatMap((element) => {
        const href = element.getAttribute("href");
        const src = element.getAttribute("src");
        const candidates = (element.getAttribute("srcset") ?? element.getAttribute("imagesrcset") ?? "").split(",").map((candidate) => candidate.trim().split(/\s+/)[0] ?? "").filter(Boolean);
        return [href, src, ...candidates].filter((value): value is string => Boolean(value));
      });
    });
    const localOrigin = new URL(page.url()).origin;
    const productionOrigin = new URL(site.url).origin;
    const checked = new Map<string, string>();
    for (const reference of [...new Set(references), metadata.image]) {
      const url = new URL(reference, page.url());
      if (url.href === featuredProject.website) continue;
      if (url.origin !== localOrigin && url.origin !== productionOrigin) continue;
      expect(url.pathname.startsWith(base), url.href).toBe(true);
      const pathname = url.pathname;
      if (!checked.has(pathname)) {
        const asset = await page.request.get(`${localOrigin}${pathname}`);
        expect(asset.status(), pathname).toBe(200);
        const type = asset.headers()["content-type"] ?? "";
        checked.set(pathname, type.includes("text/html") ? await asset.text() : "");
        if (type.includes("text/css")) {
          const css = await asset.text();
          for (const match of css.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
            if (!match[1] || match[1].startsWith("data:")) continue;
            const font = new URL(match[1], `${localOrigin}${pathname}`);
            expect(font.pathname.startsWith(base)).toBe(true);
            expect((await page.request.get(font.href)).status(), font.pathname).toBe(200);
          }
        }
      }
      if (url.hash) expect(checked.get(pathname)).toContain(`id="${url.hash.slice(1)}"`);
    }
    const image = await page.request.get(`${localOrigin}${new URL(metadata.image).pathname}`);
    const bytes = await image.body();
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(bytes.equals(await readFile(`public/og-image-${route.locale}.png`))).toBe(true);
    const cv = await page.request.get(`${localOrigin}${base}cv/Dawid-Chryc-CV-${route.locale.toUpperCase()}.pdf`);
    const hash = (data: Buffer) => createHash("sha256").update(data).digest("hex");
    expect(hash(await cv.body())).toBe(hash(await readFile(`public/cv/Dawid-Chryc-CV-${route.locale.toUpperCase()}.pdf`)));
  });
}

test(`SEO robots, sitemap, favicon and genuine 404 (${mode})`, async ({ page, baseURL }) => {
  const base = new URL(baseURL ?? "").pathname;
  const site = createSiteConfig(base, process.env.SITE_URL, mode);
  const robots = await page.request.get("robots.txt");
  expect(robots.status()).toBe(200);
  const sitemap = await page.request.get("sitemap.xml");
  if (mode === "review") {
    expect(await robots.text()).toBe("User-agent: *\nDisallow: /\n");
    expect(sitemap.status()).toBe(404);
  } else {
    expect(await robots.text()).toBe(`User-agent: *\nAllow: /\nSitemap: ${absoluteUrl(site, "sitemap.xml")}\n`);
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual(routes.map((route) => absoluteUrl(site, route.path)));
    expect(xml.match(/<xhtml:link /g)).toHaveLength(12);
    for (const route of routes) {
      const block = xml.split("<url>").find((part) => part.includes(`<loc>${absoluteUrl(site, route.path)}</loc>`)) ?? "";
      for (const { lang, href } of pageMetadata(site, route).alternates) expect(block).toContain(`hreflang="${lang}" href="${href}"`);
    }
  }
  for (const [filename, size] of [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["apple-touch-icon.png", 180]] as const) {
    const response = await page.request.get(filename);
    expect(response.status()).toBe(200);
    const bytes = await response.body();
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([size, size]);
  }
  const svg = await page.request.get("favicon.svg");
  expect(svg.status()).toBe(200);
  expect(await svg.text()).toContain('viewBox="0 0 64 64"');
  const ico = await page.request.get("favicon.ico");
  expect(ico.status()).toBe(200);
  const bytes = await ico.body();
  expect(bytes.readUInt16LE(2)).toBe(1);
  const sizes = Array.from({ length: bytes.readUInt16LE(4) }, (_, index) => bytes[6 + index * 16]);
  expect(sizes).toEqual([16, 32, 48]);
  const missing = await page.goto("this-route-does-not-exist/");
  expect(missing?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", `${base}apple-touch-icon.png`);
});
