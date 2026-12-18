import { ArrowUp, Download, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { translate } from "../i18n";
import { currentSection, navSection, navSections, sections, HEADER_HEIGHT } from "../navigation";
import type { NavSection } from "../navigation";
import { languageKey, readPreference, resolveTheme, storePreference, themeKey } from "../preferences";
import { routeFor, withBase } from "../routing";
import type { Locale, RouteDefinition } from "../routing";
import { Button, Container, IconButton, trapDialogTab } from "./Primitives";

export interface NavigationProps {
  route: RouteDefinition;
  base: string;
}

declare const __CV_AVAILABLE__: Record<Locale, boolean>;

export function BrandMark({ route, base }: NavigationProps) {
  return <a className="brand" href={withBase(base, routeFor("home", route.locale), "#home")} aria-label={`${translate(route.locale, "brand.wordmark")} ${translate(route.locale, "brand.name")}`}>
    <span className="wordmark" aria-hidden="true">DC<span>.</span></span>
    <span className="brand-name">{translate(route.locale, "brand.name")}</span>
  </a>;
}

export function LanguageSwitcher({ route, base }: NavigationProps) {
  return <div className="language" role="group" aria-label={translate(route.locale, "ui.lang.label")}>
    {(["en", "pl"] as const).map((locale) => locale === route.locale
      ? <span key={locale} aria-current="true" lang={locale}>{translate(route.locale, `ui.lang.${locale}`)}</span>
      : <a key={locale} href={withBase(base, routeFor(route.page, locale))} hrefLang={locale}
          aria-label={`${translate(route.locale, `ui.lang.${locale}`)}: ${translate(route.locale, locale === "pl" ? "ui.lang.toPl" : "ui.lang.toEn")}`}
          onClick={(event) => {
            event.currentTarget.href = withBase(base, routeFor(route.page, locale), window.location.hash);
            storePreference(languageKey, locale);
          }}>{translate(route.locale, `ui.lang.${locale}`)}</a>)}
  </div>;
}

function ThemeToggle({ locale, light, toggle }: { locale: Locale; light: boolean; toggle: () => void }) {
  const Icon = light ? Moon : Sun;
  return <IconButton aria-label={translate(locale, light ? "ui.theme.toDark" : "ui.theme.toLight")} onClick={toggle}>
    <Icon aria-hidden="true" size={20} strokeWidth={1.5} />
  </IconButton>;
}

export function CvDownload({ locale, base, primary = false }: { locale: Locale; base: string; primary?: boolean }) {
  const filename = `Dawid-Chryc-CV-${locale.toUpperCase()}.pdf`;
  if (!__CV_AVAILABLE__[locale]) return <span className="cv-unavailable"><Download size={16} strokeWidth={1.5} aria-hidden="true" />{translate(locale, "ui.cv.unavailable")}</span>;
  return <a className={`button cv-download${primary ? " button-primary" : ""}`} href={`${base}cv/${filename}`} download={filename}>
    <Download size={16} strokeWidth={1.5} aria-hidden="true" />{translate(locale, primary ? "hero.ctaPrimary" : "ui.cv.download")}
  </a>;
}

export function SkipLink({ locale }: { locale: Locale }) {
  return <a className="skip-link" href="#main" tabIndex={0}>{translate(locale, "ui.skip")}</a>;
}

export function BackToTop({ locale }: { locale: Locale }) {
  return <Button onClick={() => {
    document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: motionBehavior() });
  }}><ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />{translate(locale, "ui.backToTop")}</Button>;
}

function motionBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function MobileDrawer({ locale, base, children, controls }: { locale: Locale; base: string; children: ReactNode; controls: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnDesktop = () => { if (!trigger.current?.getClientRects().length) dialog.current?.close(); };
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [open]);

  return <>
    <button className="button icon-button menu-trigger" type="button" ref={trigger}
      aria-label={translate(locale, "ui.nav.menuOpen")} aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded={open}
      onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
        close.current?.focus();
      }}>
      <Menu size={24} strokeWidth={1.5} aria-hidden="true" />
    </button>
    <dialog id="mobile-menu" className="drawer" ref={dialog} aria-label={translate(locale, "ui.nav.mainAria")} onKeyDown={trapDialogTab}
      onClose={() => {
        setOpen(false);
        if (trigger.current?.getClientRects().length) trigger.current.focus();
      }}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a[href]")) dialog.current?.close();
      }}>
      <div className="drawer-header">
        <span className="wordmark" aria-hidden="true">DC<span>.</span></span>
        <button ref={close} type="button" className="button icon-button" aria-label={translate(locale, "ui.nav.menuClose")} onClick={() => dialog.current?.close()}>
          <X size={24} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      {children}
      <div className="drawer-controls">{controls}<CvDownload locale={locale} base={base} /></div>
    </dialog>
  </>;
}

export function Navbar({ route, base }: NavigationProps) {
  const [active, setActive] = useState<NavSection>(route.page === "home" ? "home" : "projects");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const header = useRef<HTMLElement>(null);
  const navigationLock = useRef<number | null>(null);
  const pinnedScroll = useRef<number | null>(null);
  const initialized = useRef(false);
  const unlock = useRef<number>();
  const { locale } = route;

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const sync = () => { element.toggleAttribute("data-scrolled", window.scrollY > 0); };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => { window.removeEventListener("scroll", sync); };
  }, []);

  useEffect(() => {
    const sync = () => { setTheme(resolveTheme(document.documentElement.dataset.theme ?? readPreference(themeKey))); };
    sync();
    const restore = () => {
      const stored = readPreference(themeKey);
      if (stored === null) return;
      const current = resolveTheme(stored);
      document.documentElement.dataset.theme = current;
      setTheme(current);
    };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) restore(); };
    window.addEventListener("pageshow", onPageShow);
    return () => { window.removeEventListener("pageshow", onPageShow); };
  }, []);

  useEffect(() => {
    if (route.page !== "home") return;
    let frame = 0;
    let disposed = false;
    const update = () => {
      frame = 0;
      if (!initialized.current) return;
      if (navigationLock.current !== null) {
        if (Math.abs(window.scrollY - navigationLock.current) <= 2) {
          pinnedScroll.current = window.scrollY;
          window.clearTimeout(unlock.current);
          navigationLock.current = null;
        }
        return;
      }
      if (pinnedScroll.current !== null) {
        if (Math.abs(window.scrollY - pinnedScroll.current) <= 2) return;
        pinnedScroll.current = null;
      }
      const tops = sections.flatMap((section) => {
        const element = document.getElementById(section);
        return element ? [{ section, top: element.getBoundingClientRect().top }] : [];
      });
      const current = currentSection(window.scrollY, window.innerHeight, document.documentElement.scrollHeight - window.innerHeight, tops);
      setActive(current === "home" ? current : navSection(current));
      if ((current !== "home" || window.location.hash) && window.location.hash !== `#${current}`) window.history.replaceState(null, "", `#${current}`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const syncHash = () => {
      const hash = window.location.hash.slice(1);
      const section = sections.find((id) => id === hash);
      navigationLock.current = null;
      pinnedScroll.current = null;
      window.clearTimeout(unlock.current);
      if (section) {
        document.getElementById(section)?.scrollIntoView({ behavior: "instant" });
        setActive(navSection(section));
        pinnedScroll.current = window.scrollY;
      } else if (hash === "home") {
        window.scrollTo({ top: 0, behavior: "instant" });
        setActive("home");
        pinnedScroll.current = window.scrollY;
      } else {
        schedule();
      }
      initialized.current = true;
    };
    void document.fonts.ready.then(() => { if (!disposed) syncHash(); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("popstate", syncHash);
    schedule();
    return () => {
      disposed = true;
      initialized.current = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(unlock.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("popstate", syncHash);
    };
  }, [route.page]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: NavSection, inDrawer: boolean) {
    if (route.page !== "home" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    setActive(id);
    pinnedScroll.current = null;
    const top = Math.min(document.documentElement.scrollHeight - window.innerHeight,
      Math.max(0, target.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT));
    const behavior = motionBehavior();
    navigationLock.current = behavior === "instant" ? null : top;
    window.clearTimeout(unlock.current);
    unlock.current = window.setTimeout(() => { navigationLock.current = null; }, 1200);
    if (!inDrawer) target.focus({ preventScroll: true });
    window.scrollTo({ top, behavior });
    if (behavior === "instant") pinnedScroll.current = window.scrollY;
  }

  const links = (inDrawer: boolean) => <nav aria-label={translate(locale, "ui.nav.mainAria")} className={inDrawer ? "drawer-links" : "desktop-links"}>
    {navSections.map((id) => <a key={id}
      href={route.page === "home" ? `#${id}` : withBase(base, routeFor("home", locale), `#${id}`)}
      aria-current={id === active ? (route.page === "home" ? "location" : "page") : undefined}
      onClick={(event) => { navigate(event, id, inDrawer); }}>{translate(locale, `ui.nav.${id}`)}</a>)}
  </nav>;
  const controls = <>
    <LanguageSwitcher route={route} base={base} />
    <ThemeToggle locale={locale} light={theme === "light"} toggle={() => {
      const next = theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      storePreference(themeKey, next);
      setTheme(next);
    }} />
  </>;

  return <header className="site-header" ref={header}>
    <Container className="header-inner">
      <BrandMark route={route} base={base} />
      {links(false)}
      <div className="header-controls">{controls}<span className="desktop-cv"><CvDownload locale={locale} base={base} /></span></div>
      <MobileDrawer locale={locale} base={base} controls={controls}>{links(true)}</MobileDrawer>
    </Container>
  </header>;
}
