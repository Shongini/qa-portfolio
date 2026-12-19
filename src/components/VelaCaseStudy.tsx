import { AlertCircle, BookOpen, ChartNoAxesColumn, Check, CodeXml, FlaskConical, Images, Layers, Network, Route, Search, ShieldCheck, Target, Workflow, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { caseLists, caseSections, metrics, roadmap } from "../case-study";
import type { CaseSectionId } from "../case-study";
import { translate } from "../i18n";
import type { TranslationKey } from "../i18n";
import { featuredProject } from "../projects";
import { routeFor, withBase } from "../routing";
import type { Locale } from "../routing";
import { Container, StatusDot } from "./Primitives";
import { ImageLightbox, CaseScreenshotGallery } from "./ImageLightbox";
import { CaseContents } from "./CaseContents";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

type Localized = { locale: Locale; base: string };

function CaseBlock({ locale, id, icon: Icon, children }: { locale: Locale; id: CaseSectionId; icon: LucideIcon; children: ReactNode }) {
  const heading = caseSections.find((section) => section.id === id)?.heading;
  if (!heading) throw new Error(`Unknown case study section: ${id}`);
  return <section id={id} tabIndex={-1} className="case-section" aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`}><Icon size={28} aria-hidden="true" />{translate(locale, heading)}</h2>
    {children}
  </section>;
}

function CaseList({ locale, keys, checked = false }: { locale: Locale; keys: readonly TranslationKey[]; checked?: boolean }) {
  return <ul className={checked ? "case-checked-list" : "case-bullet-list"}>{keys.map((key) => <li key={key}>
    {checked && <Check size={18} aria-hidden="true" />}{translate(locale, key)}
  </li>)}</ul>;
}

function CaseHero({ locale, base }: Localized) {
  return <header className="case-hero">
    <a className="case-back" href={withBase(base, routeFor("home", locale), "#projects")}>{translate(locale, "cs.back")}</a>
    <div className="case-hero-grid">
      <div className="case-hero-copy">
        <p className="project-status"><StatusDot tone="warning" />{translate(locale, "cs.hero.status")}</p>
        <h1>{translate(locale, "cs.hero.title")}</h1>
        <p className="case-subtitle">{translate(locale, "cs.hero.subtitle")}</p>
        <p>{translate(locale, "cs.hero.websiteNote")}</p>
        <p>{translate(locale, "cs.hero.privateNote")}</p>
        <a className="button button-primary" href={featuredProject.website} target="_blank" rel="noopener noreferrer">{translate(locale, "cs.hero.website")}<span className="sr-only"> {translate(locale, "ui.externalNewTab")}</span></a>
      </div>
      <div className="project-window case-hero-window"><div className="window-bar" aria-hidden="true"><i /><i /><i /></div><ImageLightbox locale={locale} base={base} kind="vela" eager /></div>
    </div>
  </header>;
}

function Results({ locale }: { locale: Locale }) {
  return <>
    <p className="case-report-date"><time dateTime={metrics[0].asOf}>{translate(locale, "cs.results.date")}</time></p>
    <p>{translate(locale, "cs.results.source")}</p>
    <ul className="case-metrics">{metrics.map(({ key, value, status, asOf }) => {
      const wording = translate(locale, key);
      const [label, result] = wording.split(": ");
      const valueText = String(value);
      return <li key={key} data-metric={key} data-status={status} data-as-of={asOf}>
        <span className="metric-label">{label}: </span>
        <span className="metric-result"><strong>{valueText}</strong>{result?.slice(valueText.length)}</span>
      </li>;
    })}</ul>
    <p className="case-note">{translate(locale, "cs.results.overlapNote")}</p>
  </>;
}

export function VelaCaseStudy({ locale, base }: Localized) {
  return <Container className="case-study">
    <CaseHero locale={locale} base={base} />
    <div className="case-layout">
      <CaseContents locale={locale} />
      <article className="case-reading">
        <CaseBlock locale={locale} id="overview" icon={BookOpen}>
          <p>{translate(locale, "cs.overview.p1")}</p><p>{translate(locale, "cs.overview.p2")}</p>
        </CaseBlock>
        <CaseBlock locale={locale} id="problem" icon={Search}><p>{translate(locale, "cs.problem.body")}</p></CaseBlock>
        <CaseBlock locale={locale} id="objectives" icon={Target}><CaseList locale={locale} keys={caseLists.objectives} /></CaseBlock>
        <CaseBlock locale={locale} id="features" icon={Layers}><CaseList locale={locale} keys={caseLists.features} checked /></CaseBlock>
        <CaseBlock locale={locale} id="stack" icon={CodeXml}>
          <dl className="case-stack">{(["frontend", "backend", "browser", "quality"] as const).map((id) => <div key={id}><dt>{translate(locale, `cs.stack.${id}.label`)}</dt><dd>{translate(locale, `cs.stack.${id}.items`)}</dd></div>)}</dl>
          <p className="case-note">{translate(locale, "cs.stack.playwrightNote")}</p>
        </CaseBlock>
        <CaseBlock locale={locale} id="architecture" icon={Network}>
          <p>{translate(locale, "cs.arch.intro")}</p><ArchitectureDiagram locale={locale} /><CaseList locale={locale} keys={caseLists.arch} />
        </CaseBlock>
        <CaseBlock locale={locale} id="workflow" icon={Workflow}>
          <ol className="case-workflow">{caseLists.workflow.map((key) => <li key={key}>{translate(locale, key)}</li>)}</ol>
          <p className="case-note">{translate(locale, "cs.workflow.note")}</p>
        </CaseBlock>
        <CaseBlock locale={locale} id="testing" icon={FlaskConical}><CaseList locale={locale} keys={caseLists.testing} /></CaseBlock>
        <CaseBlock locale={locale} id="results" icon={ChartNoAxesColumn}><Results locale={locale} /></CaseBlock>
        <CaseBlock locale={locale} id="security" icon={ShieldCheck}>
          <CaseList locale={locale} keys={caseLists.security} /><p className="case-note">{translate(locale, "cs.security.note")}</p>
        </CaseBlock>
        <CaseBlock locale={locale} id="challenges" icon={Wrench}>
          <p>{translate(locale, "cs.challenges.intro")}</p><CaseList locale={locale} keys={caseLists.challenges} />
        </CaseBlock>
        <CaseBlock locale={locale} id="limitations" icon={AlertCircle}>
          <CaseList locale={locale} keys={caseLists.limits} /><p className="case-note">{translate(locale, "cs.limits.note")}</p>
        </CaseBlock>
        <CaseBlock locale={locale} id="roadmap" icon={Route}>
          <p>{translate(locale, "cs.roadmap.note")}</p>
          <ol className="case-roadmap">{roadmap.map(({ id, status }) => <li key={id} data-status={status}>
            <div><h3>{translate(locale, `cs.roadmap.${id}.t`)}</h3><p>{translate(locale, `cs.roadmap.${id}.d`)}</p></div>
            <span className="roadmap-status"><span aria-hidden="true" className={`roadmap-dot ${status}`} />{translate(locale, `cs.roadmap.status.${status}`)}</span>
          </li>)}</ol>
        </CaseBlock>
        <CaseBlock locale={locale} id="screenshots" icon={Images}><CaseScreenshotGallery locale={locale} base={base} /></CaseBlock>
      </article>
    </div>
  </Container>;
}
