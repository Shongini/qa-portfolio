import { useState } from "react";
import { Award, Check, ChevronDown, Cpu, ExternalLink, Layers, Network } from "lucide-react";
import { translate } from "../i18n";
import type { Locale } from "../routing";
import { Container, SectionHeader, StatusDot } from "./Primitives";
import { CvDownload } from "./Navigation";
import { Skills } from "./Skills";
import { roleDates, roles } from "../roles";

type Localized = { locale: Locale };

function Hero({ locale, base }: Localized & { base: string }) {
  const sources = (ext: string) => [600, 1200].map((w) => `${base}portraits/dawid-${String(w)}.${ext} ${String(w)}w`).join(", ");
  const sizes = "(min-width: 1280px) 490px, (min-width: 768px) 40vw, (min-width: 400px) 360px, calc(100vw - 40px)";
  const links = [
    ["github", "https://github.com/Shongini"],
    ["linkedin", "https://www.linkedin.com/in/dawid-c-2aa79521b/"],
  ] as const;
  return <section id="home" tabIndex={-1}><Container className="hero-grid">
    <div className="hero-copy">
      <div className="hero-status"><span><StatusDot tone="success" />{translate(locale, "hero.status.availability")}</span><span>{translate(locale, "hero.status.location")}</span></div>
      <h1>{translate(locale, "brand.name")}<span className="headline">{translate(locale, "brand.headline").split(/(& AI-Assisted)/).map((part) =>
        part === "& AI-Assisted" ? <span className="headline-phrase" key={part}>{part}</span> : part)}</span></h1>
      <p className="tagline">{translate(locale, "hero.tagline")}</p>
      <p>{translate(locale, "hero.intro")}</p>
      <div className="hero-actions"><CvDownload locale={locale} base={base} primary /><a className="button" href="#projects">{translate(locale, "hero.ctaSecondary")}</a></div>
      <div className="social-links">{links.map(([key, url]) => <a href={url} key={key} target="_blank" rel="noopener noreferrer">{translate(locale, `hero.link.${key}`)} <ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> {translate(locale, "ui.externalNewTab")}</span></a>)}</div>
    </div>
    <figure className="portrait"><picture>
      {(["avif", "webp"] as const).map((ext) => <source key={ext} type={`image/${ext}`} srcSet={sources(ext)} sizes={sizes} />)}
      <img {...{ fetchpriority: "high" }} src={`${base}portraits/dawid-600.jpg`} srcSet={sources("jpg")} sizes={sizes} alt={translate(locale, "hero.portraitAlt")} width={1200} height={1599} />
    </picture><figcaption>{translate(locale, "hero.portraitCaption")}</figcaption></figure>
  </Container></section>;
}

function Highlights({ locale }: Localized) {
  const cells = [["1", Layers], ["2", Award], ["3", Network], ["4", Cpu]] as const;
  return <Container><ul className="highlights">{cells.map(([n, Icon]) => <li key={n}><Icon size={20} aria-hidden="true" /><div>
    <strong>{translate(locale, `highlights.${n}.title`)}</strong><p>{translate(locale, `highlights.${n}.line`)}</p>
  </div></li>)}</ul></Container>;
}

function About({ locale }: Localized) {
  return <section id="about" tabIndex={-1} className="profile-section"><Container>
    <SectionHeader label={translate(locale, "section.about.label")} title={translate(locale, "section.about.h2")} />
    <div className="about-grid"><div>{(["1", "2", "3"] as const).map((n) => <p key={n}>{translate(locale, `about.p${n}`)}</p>)}</div>
    <ul className="traits">{(["1", "2", "3", "4", "5", "6"] as const).map((n) => <li key={n}>{translate(locale, `about.kw.${n}`)}</li>)}</ul></div>
  </Container></section>;
}

function TimelineItem({ locale, role }: Localized & { role: (typeof roles)[number] }) {
  const [expanded, setExpanded] = useState(false);
  const { id } = role;
  return <article className="timeline-item" data-expanded={expanded}>
    <div className="employer"><h3>{translate(locale, `exp.${id}.company`)}</h3><p>{roleDates(role, locale)}</p></div>
    <div><div className="role-heading"><h4 lang={id === "zmr" ? "en" : locale}>{translate(locale, `exp.${id}.role`)}</h4>
      {id === "tm" && <span><StatusDot tone="success" />{translate(locale, "ui.status.current")}</span>}</div>
      <ul className="role-tags">{translate(locale, `exp.${id}.tags`).split(" · ").map((tag) => <li key={tag}>{tag}</li>)}</ul>
      <div id={`details-${id}`}><ul className="responsibilities">{role.responsibilities.map((key) => <li key={key}>{translate(locale, key)}</li>)}</ul>
      <h5>{translate(locale, role.achievements.length === 1 ? "exp.keyAchievement" : "exp.keyAchievements")}</h5>
      <ul className="achievements">{role.achievements.map((key) => <li key={key}><Check size={16} aria-hidden="true" />{translate(locale, key)}</li>)}</ul></div>
      <button type="button" className={`disclosure ${role.responsibilities.length <= 4 ? "compact-only" : ""}`} aria-expanded={expanded} aria-controls={`details-${id}`} onClick={() => { setExpanded(!expanded); }}>{translate(locale, expanded ? "exp.showLess" : "exp.showFull")}<ChevronDown size={16} aria-hidden="true" /></button>
    </div>
  </article>;
}

export function ProfessionalProfile({ locale, base }: Localized & { base: string }) {
  return <><Hero locale={locale} base={base} /><Highlights locale={locale} /><About locale={locale} />
    <section id="experience" tabIndex={-1} className="profile-section experience"><Container>
      <SectionHeader label={translate(locale, "section.experience.label")} title={translate(locale, "section.experience.h2")} />
      <div className="timeline">{roles.map((role) => <TimelineItem key={role.id} locale={locale} role={role} />)}</div>
    </Container></section>
    <Skills locale={locale} />
  </>;
}
