import { useEffect, useState } from "react";
import { BackToTop, BrandMark, Navbar, SkipLink } from "./components/Navigation";
import { Container, SectionHeader, StatusDot } from "./components/Primitives";
import { translate } from "./i18n";
import { sections } from "./navigation";
import { languageKey, readPreference, resolveNotFoundLocale } from "./preferences";
import { routeFor, withBase } from "./routing";
import type { RouteDefinition } from "./routing";

export function NotFound({ base }: { base: string }) {
  const [locale, setLocale] = useState<"en" | "pl">("en");
  useEffect(() => {
    const preferred = resolveNotFoundLocale(readPreference(languageKey));
    setLocale(preferred);
    document.documentElement.lang = preferred;
    document.title = translate(preferred, "meta.404.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", translate(preferred, "404.text"));
  }, []);
  return <>
    <SkipLink locale={locale} />
    <header className="site-header"><Container className="header-inner"><BrandMark route={routeFor("home", locale)} base={base} /></Container></header>
    <main id="main" tabIndex={-1} className="not-found">
      <Container>
        <h1>{translate(locale, "404.title")}</h1>
        <p>{translate(locale, "404.text")}</p>
        <div className="not-found-links">
          <a lang="en" href={withBase(base, routeFor("home", "en"))}>{translate(locale, "404.homeEn")}</a>
          <a lang="pl" href={withBase(base, routeFor("home", "pl"))}>{translate(locale, "404.homePl")}</a>
        </div>
      </Container>
    </main>
  </>;
}

export default function App({ route, base }: { route: RouteDefinition; base: string }) {
  const { locale } = route;
  return <>
    <SkipLink locale={locale} />
    <Navbar route={route} base={base} />
    <main id="main" tabIndex={-1}>
      {route.page === "home" ? <>
        <Container>
          <div id="home" className="shell-heading" tabIndex={-1}>
            <h1><span>{translate(locale, "brand.name")}</span><span className="headline">{translate(locale, "brand.headline").split(/(AI-Assisted|& AI-Assisted)/).map((part, index) =>
              part.includes("AI-Assisted") ? <span className="headline-phrase" key={index}>{part}</span> : part)}</span></h1>
          </div>
        </Container>
        {sections.map((section) => <section key={section} id={section} tabIndex={-1} className="shell-section">
          <Container><SectionHeader label={translate(locale, `section.${section}.label`)} title={translate(locale, `section.${section}.h2`)} /></Container>
        </section>)}
      </> : <Container>
        <div className="shell-heading">
          <h1>{translate(locale, "cs.hero.title")}</h1>
          <p className="project-status"><StatusDot tone="warning" />{translate(locale, "cs.hero.status")}</p>
          <a href={withBase(base, routeFor("home", locale), "#projects")}>{translate(locale, "cs.back")}</a>
        </div>
      </Container>}
    </main>
    <footer className="site-footer">
      <Container className="footer-inner">
        <BrandMark route={route} base={base} />
        <p>{translate(locale, "brand.headline")}</p>
        <BackToTop locale={locale} />
      </Container>
    </footer>
  </>;
}
