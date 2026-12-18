import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { caseSections } from "../case-study";
import type { CaseSectionId } from "../case-study";
import { translate } from "../i18n";
import { HEADER_HEIGHT } from "../navigation";
import type { Locale } from "../routing";

export function CaseContents({ locale }: { locale: Locale }) {
  const [active, setActive] = useState<CaseSectionId | null>(null);
  const [expanded, setExpanded] = useState(false);
  const navigationLock = useRef<number | null>(null);
  const pinnedScroll = useRef<number | null>(null);
  const unlock = useRef<number>();
  const initialized = useRef(false);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: CaseSectionId) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    setActive(id);
    pinnedScroll.current = null;
    navigationLock.current = -1;
    setExpanded(false);
    requestAnimationFrame(() => {
      const top = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, section.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT - 8));
      navigationLock.current = top;
      window.clearTimeout(unlock.current);
      unlock.current = window.setTimeout(() => { navigationLock.current = null; }, 1200);
      section.focus({ preventScroll: true });
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  }

  useEffect(() => {
    let frame = 0;
    let disposed = false;
    const update = () => {
      frame = 0;
      if (!initialized.current) return;
      if (navigationLock.current !== null) {
        if (Math.abs(window.scrollY - navigationLock.current) <= 2) {
          pinnedScroll.current = window.scrollY;
          navigationLock.current = null;
          window.clearTimeout(unlock.current);
        }
        return;
      }
      if (pinnedScroll.current !== null) {
        if (Math.abs(window.scrollY - pinnedScroll.current) <= 2) return;
        pinnedScroll.current = null;
      }
      let current: CaseSectionId | null = null;
      for (const { id } of caseSections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= HEADER_HEIGHT + window.innerHeight * .3) current = id;
      }
      if (window.scrollY > 0 && document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2) current = "screenshots";
      setActive(current);
      if (current && window.location.hash !== `#${current}`) window.history.replaceState(null, "", `#${current}`);
      if (!current && caseSections.some(({ id }) => window.location.hash === `#${id}`)) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const syncHash = () => {
      const target = caseSections.find(({ id }) => window.location.hash === `#${id}`);
      navigationLock.current = null;
      window.clearTimeout(unlock.current);
      if (target) {
        document.getElementById(target.id)?.scrollIntoView({ behavior: "instant" });
        setActive(target.id);
        pinnedScroll.current = window.scrollY;
      } else if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: "instant" });
        pinnedScroll.current = null;
        setActive(null);
      }
      initialized.current = true;
      schedule();
    };
    void document.fonts.ready.then(() => { if (!disposed) syncHash(); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("popstate", syncHash);
    return () => {
      disposed = true;
      initialized.current = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(unlock.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  return <nav className="case-toc" aria-label={translate(locale, "cs.toc.aria")} data-expanded={expanded}>
    <p className="case-toc-heading">{translate(locale, "cs.toc.label")}</p>
    <button className="button case-toc-toggle" type="button" aria-expanded={expanded} aria-controls="case-contents-links" onClick={() => { setExpanded(!expanded); }}>
      {translate(locale, "cs.toc.label")}<ChevronDown size={18} aria-hidden="true" />
    </button>
    <ul id="case-contents-links">{caseSections.map(({ id }) => <li key={id}><a href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={(event) => { navigate(event, id); }}>{translate(locale, `cs.toc.${id}`)}</a></li>)}</ul>
  </nav>;
}
