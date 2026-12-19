import { translate } from "./i18n";
import { certification } from "./projects";
import { normalizeBase, routeFor, routes } from "./routing";
import type { RouteDefinition } from "./routing";

export const productionOrigin = "https://shongini.github.io";
export type BuildMode = "review" | "release";

export interface SiteConfig {
  base: string;
  url: string;
  mode: BuildMode;
}

export function createSiteConfig(base: string, siteUrl?: string, mode: BuildMode = "review"): SiteConfig {
  const normalizedBase = normalizeBase(base);
  const url = new URL(siteUrl ?? normalizedBase, productionOrigin);
  if (siteUrl && !/^https:\/\//i.test(siteUrl)) throw new Error("SITE_URL must be an absolute HTTPS site URL");
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("SITE_URL must be HTTPS without credentials, query parameters or fragments");
  }
  if (normalizeBase(url.pathname) !== normalizedBase) throw new Error("SITE_URL pathname must match VITE_BASE");
  url.pathname = normalizedBase;
  return { base: normalizedBase, url: url.href, mode };
}

export function absoluteUrl(site: SiteConfig, path: string): string {
  return new URL(path.replace(/^\//, ""), site.url).href;
}

export function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function languageAlternates(site: SiteConfig, route: RouteDefinition) {
  const en = absoluteUrl(site, routeFor(route.page, "en").path);
  const pl = absoluteUrl(site, routeFor(route.page, "pl").path);
  return [{ lang: "en", href: en }, { lang: "pl", href: pl }, { lang: "x-default", href: en }];
}

export function pageMetadata(site: SiteConfig, route: RouteDefinition) {
  const { locale, page } = route;
  const prefix = page === "home" ? "meta.home" : "meta.cs";
  return {
    title: translate(locale, `${prefix}.title`),
    description: translate(locale, `${prefix}.description`),
    canonical: absoluteUrl(site, route.path),
    alternates: languageAlternates(site, route),
    locale: translate(locale, "meta.og.locale"),
    alternateLocale: translate(locale === "en" ? "pl" : "en", "meta.og.locale"),
    type: page === "home" ? "website" : "article",
    image: absoluteUrl(site, `og-image-${locale}.png`),
    imageAlt: translate(locale, "meta.og.imageAlt"),
    siteName: translate(locale, "meta.og.siteName"),
    robots: site.mode === "release" ? "index,follow" : "noindex",
  };
}

export function personStructuredData(site: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Dawid Chryc",
    jobTitle: translate("en", "exp.tm.role"),
    url: absoluteUrl(site, "/"),
    image: absoluteUrl(site, "portraits/dawid-1200.jpg"),
    sameAs: ["https://github.com/Shongini", "https://www.linkedin.com/in/dawid-c-2aa79521b/"],
    address: { "@type": "PostalAddress", addressLocality: "Kraków", addressCountry: "PL" },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      name: translate("en", "cert.title"),
      credentialCategory: "certification",
      url: certification.verifyUrl,
    },
  };
}

export const releaseAssets = [
  "cv/Dawid-Chryc-CV-EN.pdf", "cv/Dawid-Chryc-CV-PL.pdf",
  "og-image-en.png", "og-image-pl.png", "favicon.svg", "favicon.ico", "favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "portraits/dawid-1200.jpg",
] as const;

export const approvedPublicAssets = [
  ...releaseAssets,
  "portraits/dawid-600.avif", "portraits/dawid-600.webp", "portraits/dawid-600.jpg",
  "portraits/dawid-1200.avif", "portraits/dawid-1200.webp",
  "certifications/ISTQB-CTFL-Certificate-Original.png", "certifications/istqb-ctfl.jpg", "certifications/istqb-ctfl.webp",
  "projects/VELA-AI-Screenshot-Desktop-Original.png", "projects/vela-desktop.jpg", "projects/vela-desktop.webp",
  ...["hero", "features", "engineering", "roadmap"].flatMap((name) =>
    [`projects/vela-mobile/${name}-original.png`, `projects/vela-mobile/${name}.jpg`, `projects/vela-mobile/${name}.webp`]),
] as const;

export function missingReleaseAssets(available: ReadonlySet<string>) {
  return releaseAssets.filter((asset) => !available.has(asset));
}

export function publicationFiles(site: SiteConfig) {
  if (site.mode === "review") return { robots: "User-agent: *\nDisallow: /\n", sitemap: null };
  const entries = routes.map((route) => {
    const alternates = languageAlternates(site, route).map(({ lang, href }) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeHtml(href)}" />`).join("\n");
    return `  <url>\n    <loc>${escapeHtml(absoluteUrl(site, route.path))}</loc>\n${alternates}\n  </url>`;
  });
  return {
    robots: `User-agent: *\nAllow: /\nSitemap: ${absoluteUrl(site, "sitemap.xml")}\n`,
    sitemap: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`,
  };
}
