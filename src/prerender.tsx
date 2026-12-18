import { renderToString } from "react-dom/server";
import App, { NotFound } from "./App";
import { translate } from "./i18n";
import { routes } from "./routing";
import { createSiteConfig, escapeHtml, pageMetadata, personStructuredData, publicationFiles } from "./seo";
import type { BuildMode, SiteConfig } from "./seo";

export { approvedPublicAssets, missingReleaseAssets, releaseAssets } from "./seo";

function meta(name: string, value: string, attribute = "name") {
  return `<meta ${attribute}="${name}" content="${escapeHtml(value)}">`;
}

function favicons(site: SiteConfig) {
  return [
    `<link rel="icon" href="${site.base}favicon.ico" sizes="any">`,
    `<link rel="icon" type="image/svg+xml" href="${site.base}favicon.svg">`,
    `<link rel="icon" type="image/png" sizes="16x16" href="${site.base}favicon-16x16.png">`,
    `<link rel="icon" type="image/png" sizes="32x32" href="${site.base}favicon-32x32.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${site.base}apple-touch-icon.png">`,
  ].join("");
}

function fillDocument(template: string, page: { lang: string; title: string; head: string; markup: string; notFound?: boolean }) {
  return template
    .replace('<html lang="en">', `<html lang="${page.lang}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>${page.head}`)
    .replace('<div id="root"></div>', () => `<div id="root"${page.notFound ? ' data-document="not-found"' : ""}>${page.markup}</div>`);
}

export function renderSite(template: string, siteUrl: string | undefined, mode: BuildMode) {
  const site = createSiteConfig(import.meta.env.BASE_URL, siteUrl, mode);
  const icons = favicons(site);
  const pages = routes.map((route) => {
    const metadata = pageMetadata(site, route);
    const alternates = metadata.alternates.map(({ lang, href }) => `<link rel="alternate" hreflang="${lang}" href="${escapeHtml(href)}">`).join("");
    const structuredData = route.page === "home" ? `<script type="application/ld+json">${JSON.stringify(personStructuredData(site)).replaceAll("<", "\\u003c")}</script>` : "";
    const head = [
      meta("description", metadata.description),
      meta("robots", metadata.robots),
      `<link rel="canonical" href="${escapeHtml(metadata.canonical)}">`, alternates,
      meta("og:title", metadata.title, "property"),
      meta("og:description", metadata.description, "property"),
      meta("og:url", metadata.canonical, "property"),
      meta("og:type", metadata.type, "property"),
      meta("og:locale", metadata.locale, "property"),
      meta("og:locale:alternate", metadata.alternateLocale, "property"),
      meta("og:site_name", metadata.siteName, "property"),
      meta("og:image", metadata.image, "property"),
      meta("og:image:type", "image/png", "property"),
      meta("og:image:width", "1200", "property"),
      meta("og:image:height", "630", "property"),
      meta("og:image:alt", metadata.imageAlt, "property"),
      meta("twitter:card", "summary_large_image"),
      meta("twitter:title", metadata.title),
      meta("twitter:description", metadata.description),
      meta("twitter:image", metadata.image),
      meta("twitter:image:alt", metadata.imageAlt),
      structuredData, icons,
    ].join("");
    return {
      path: `${route.path.slice(1)}index.html`, base: site.base, lang: route.locale,
      html: fillDocument(template, {
        lang: route.locale, title: metadata.title, head,
        markup: renderToString(<App route={route} base={site.base} />),
      }),
    };
  });
  const documents = [...pages, {
    path: "404.html", base: site.base, lang: "en",
    html: fillDocument(template, {
      lang: "en", title: translate("en", "meta.404.title"),
      head: meta("description", translate("en", "404.text")) + meta("robots", "noindex") + icons,
      markup: renderToString(<NotFound base={site.base} />),
      notFound: true,
    }),
  }];
  return { documents, ...publicationFiles(site) };
}
