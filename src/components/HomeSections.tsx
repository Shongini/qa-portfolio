import { BriefcaseBusiness, Check, CodeXml, Mail } from "lucide-react";
import { translate } from "../i18n";
import { certification, featuredProject, moreProjects } from "../projects";
import { routeFor, withBase } from "../routing";
import type { Locale, RouteDefinition } from "../routing";
import { BackToTop, CvDownload } from "./Navigation";
import { Container, SectionHeader, StatusDot } from "./Primitives";
import { ImageLightbox } from "./ImageLightbox";

type Localized = { locale: Locale; base: string };

const contacts = [
  { id: "email", href: "mailto:dawid.chryc.99@gmail.com", icon: Mail },
  { id: "linkedin", href: "https://www.linkedin.com/in/dawid-c-2aa79521b/", icon: BriefcaseBusiness },
  { id: "github", href: "https://github.com/Shongini", icon: CodeXml },
] as const;

function ExternalNote({ locale }: { locale: Locale }) {
  return <span className="sr-only"> {translate(locale, "ui.externalNewTab")}</span>;
}

function Projects({ locale, base }: Localized) {
  return <section id="projects" tabIndex={-1} className="profile-section"><Container>
    <SectionHeader label={translate(locale, "section.projects.label")} title={translate(locale, "section.projects.h2")} />
    <article className="featured-project" data-status={featuredProject.status}>
      <div className="featured-copy">
        <p className="project-status"><StatusDot tone="warning" />{translate(locale, "vela.status")}</p>
        <h3>{translate(locale, "vela.name")}</h3>
        <p className="project-subtitle">{translate(locale, "vela.subtitle")}</p>
        <p>{translate(locale, "vela.description.p1")}</p>
        <p>{translate(locale, "vela.description.p2")}</p>
        <ul className="project-highlights">{(["1", "2", "3", "4"] as const).map((n) => <li key={n}><Check size={18} aria-hidden="true" />{translate(locale, `vela.hl.${n}`)}</li>)}</ul>
        <p className="project-tech">{translate(locale, "vela.tech")}</p>
        <div className="project-actions">
          <a className="button button-primary" href={withBase(base, routeFor("vela-ai", locale))}>{translate(locale, "vela.viewCaseStudy")}</a>
          <a className="button" href={featuredProject.website} target="_blank" rel="noopener noreferrer">{translate(locale, "vela.website")}<ExternalNote locale={locale} /></a>
        </div>
      </div>
      <div className="project-window"><div className="window-bar" aria-hidden="true"><i /><i /><i /></div><ImageLightbox locale={locale} base={base} kind="vela" /></div>
    </article>
    <h3 className="more-heading">{translate(locale, "more.heading")}</h3>
    <ul className="more-projects">{moreProjects.map(({ id, status }) => <li className="project-row" data-project={id} data-status={status} key={id}>
      <h4>{translate(locale, `more.${id}.name`)}</h4>
      <p>{translate(locale, `more.${id}.desc`)}</p>
      <p className="project-tech">{translate(locale, `more.${id}.tech`)}</p>
      <span className="row-status">{status === "in-development" && <StatusDot tone="success" />}{translate(locale, `more.${id}.status`)}</span>
    </li>)}</ul>
  </Container></section>;
}

function Approach({ locale }: { locale: Locale }) {
  return <section id="approach" tabIndex={-1} className="profile-section approach-section"><Container>
    <SectionHeader label={translate(locale, "section.approach.label")} title={translate(locale, "section.approach.h2")} />
    <ol className="approach-steps">{(["1", "2", "3", "4", "5", "6"] as const).map((step) => <li key={step}>
      <span className="step-number" aria-hidden="true">{step.padStart(2, "0")}</span>
      <div><h3>{translate(locale, `approach.${step}.t`)}</h3><p>{translate(locale, `approach.${step}.d`)}</p></div>
    </li>)}</ol>
    <blockquote className="approach-quote">{translate(locale, "approach.quote")}</blockquote>
  </Container></section>;
}

function Certifications({ locale, base }: Localized) {
  return <section id="certifications" tabIndex={-1} className="profile-section"><Container>
    <SectionHeader label={translate(locale, "section.certifications.label")} title={translate(locale, "section.certifications.h2")} />
    <article className="certification-layout">
      <ImageLightbox locale={locale} base={base} kind="certificate" />
      <div className="certification-copy"><h3>{translate(locale, "cert.title")}</h3>
        <dl><div><dt>{translate(locale, "cert.levelLabel")}</dt><dd>{translate(locale, "cert.level")}</dd></div>
          <div><dt>{translate(locale, "cert.numberLabel")}</dt><dd>{certification.number}</dd></div></dl>
        <a className="button" href={certification.verifyUrl} target="_blank" rel="noopener noreferrer">{translate(locale, "cert.verify")}<ExternalNote locale={locale} /></a>
      </div>
    </article>
  </Container></section>;
}

function Contact({ locale, base }: Localized) {
  return <section id="contact" tabIndex={-1} className="profile-section contact-section"><Container>
    <SectionHeader label={translate(locale, "section.contact.label")} title={translate(locale, "section.contact.h2")} />
    <p>{translate(locale, "contact.text")}</p>
    <p className="contact-status"><StatusDot tone="success" />{translate(locale, "contact.status")}</p>
    <div className="contact-actions">{contacts.map(({ id, href, icon: Icon }) => <a className="button contact-link" href={href} key={id} target={id === "email" ? undefined : "_blank"} rel={id === "email" ? undefined : "noopener noreferrer"}>
      <Icon size={20} aria-hidden="true" /><span><strong>{translate(locale, `contact.${id}.label`)}</strong><span className="contact-value">{translate(locale, `contact.${id}.value`)}</span></span>{id !== "email" && <ExternalNote locale={locale} />}
    </a>)}<CvDownload locale={locale} base={base} primary /></div>
  </Container></section>;
}

export function HomeSections({ locale, base }: Localized) {
  return <div className="home-sections"><Projects locale={locale} base={base} /><Approach locale={locale} /><Certifications locale={locale} base={base} /><Contact locale={locale} base={base} /></div>;
}

export function PortfolioFooter({ route, base }: { route: RouteDefinition; base: string }) {
  const { locale } = route;
  return <footer className="site-footer"><Container className="portfolio-footer">
    <div className="footer-identity"><a className="wordmark" href={withBase(base, routeFor("home", locale), "#home")} aria-label={`${translate(locale, "brand.wordmark")} ${translate(locale, "brand.name")}`}>DC<span>.</span></a><p>{translate(locale, "footer.identity")}</p></div>
    <ul className="footer-links">{[contacts[2], contacts[1], contacts[0]].map(({ id, href }) => <li key={id}><a href={href} target={id === "email" ? undefined : "_blank"} rel={id === "email" ? undefined : "noopener noreferrer"}>{translate(locale, `contact.${id}.label`)}{id !== "email" && <ExternalNote locale={locale} />}</a></li>)}</ul>
    <div className="footer-meta"><p>{translate(locale, "footer.copyright").replace("{year}", String(new Date().getFullYear()))}</p><BackToTop locale={locale} /></div>
  </Container></footer>;
}
