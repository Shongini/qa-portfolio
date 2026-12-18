import { renderToString } from "react-dom/server";
import App, { NotFound } from "./App";
import { translate } from "./i18n";
import { routes } from "./routing";

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function documents(template: string) {
  const base = import.meta.env.BASE_URL;
  const pages = routes.map((route) => {
    const prefix = route.page === "home" ? "meta.home" : "meta.cs";
    const title = translate(route.locale, `${prefix}.title`);
    const description = translate(route.locale, `${prefix}.description`);
    return {
      path: `${route.path.slice(1)}index.html`, base, lang: route.locale,
      html: fillDocument(template, {
        lang: route.locale,
        title,
        description,
        locale: translate(route.locale, "meta.og.locale"),
        noIndex: route.page === "vela-ai",
        markup: renderToString(<App route={route} base={base} />),
      }),
    };
  });
  return [...pages, {
    path: "404.html", base, lang: "en",
    html: fillDocument(template, {
      lang: "en",
      title: translate("en", "meta.404.title"),
      description: translate("en", "404.text"),
      markup: renderToString(<NotFound base={base} />),
      notFound: true,
    }),
  }];
}

function fillDocument(template: string, page: {
  lang: string; title: string; description: string; markup: string; locale?: string; notFound?: boolean; noIndex?: boolean;
}) {
  const meta = `<meta name="description" content="${escapeHtml(page.description)}">`
    + (page.locale ? `<meta property="og:locale" content="${page.locale}">` : "")
    + (page.notFound || page.noIndex ? '<meta name="robots" content="noindex">' : "");
  return template
    .replace('<html lang="en">', `<html lang="${page.lang}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>${meta}`)
    .replace('<div id="root"></div>', () => `<div id="root"${page.notFound ? ' data-document="not-found"' : ""}>${page.markup}</div>`);
}
