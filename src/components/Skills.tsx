import { useEffect, useRef, useState } from "react";
import { ChevronDown, CodeXml, Cpu, Database, Info, Network, RadioTower, Server, ShieldCheck } from "lucide-react";
import { skills, categories } from "../skills";
import { translate } from "../i18n";
import type { Locale } from "../routing";
import { Container, SectionHeader } from "./Primitives";

type Level = (typeof skills)[number]["level"];
const icons = { qa: ShieldCheck, api: Network, automation: CodeXml, telecom: RadioTower, devops: Server, data: Database, ai: Cpu };

function Marker({ level }: { level: Level }) {
  return <span aria-hidden="true" className={`level-marker ${level}`} />;
}

function Explanation({ locale, label, id }: { locale: Locale; label: string; id: string }) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !host.current?.contains(event.target)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return <span className="explanation" ref={host} onMouseEnter={() => { setOpen(true); }} onMouseLeave={() => { setOpen(false); }}>
    <button type="button" aria-label={translate(locale, "skills.tooltip.trigger").replace("{skill}", label)} aria-describedby={open ? id : undefined}
      onFocus={() => { setOpen(true); }} onBlur={() => { setOpen(false); }} onClick={() => { setOpen(true); }}><Info aria-hidden="true" size={16} /></button>
    {open && <span className="skill-tip" id={id} role="tooltip">{translate(locale, "skills.tooltip.performance")}</span>}
  </span>;
}

function SkillCard({ category, locale }: { category: (typeof categories)[number]; locale: Locale }) {
  const [expanded, setExpanded] = useState(false);
  const [name, prefix] = category;
  const items = skills.filter((skill) => skill.id.startsWith(`SKL-${prefix}-`));
  const hidden = items.filter((skill) => !skill.visible).length;
  const Icon = icons[name];
  return <article className={`skill-card category-${name}`}>
    <header><Icon aria-hidden="true" size={20} /><h3 aria-label={name === "telecom" ? translate(locale, "skills.cat.telecom.aria") : undefined}>{translate(locale, `skills.cat.${name}`)}</h3><span>{items.length}</span></header>
    <ul id={`skills-${name}`}>{items.filter((skill) => expanded || skill.visible).map((skill) => {
      const label = translate(locale, `skill.${skill.id}`);
      return <li key={skill.id} data-skill={skill.id}><Marker level={skill.level} />
        <span>{label}<span className="sr-only"> {translate(locale, "skills.levelHidden")} {translate(locale, `skills.level.${skill.level}`)}</span>
        {(skill.id === "SKL-QA-07" || skill.id === "SKL-QA-15") && <Explanation locale={locale} label={label} id={`tip-${skill.id}`} />}</span>
      </li>;
    })}</ul>
    <button type="button" className="disclosure" aria-controls={`skills-${name}`} aria-expanded={expanded} onClick={() => { setExpanded(!expanded); }}>
      {expanded ? translate(locale, "skills.showLess") : translate(locale, "skills.showMore").replace("{n}", String(hidden))}<ChevronDown size={16} aria-hidden="true" />
    </button>
  </article>;
}

export function Skills({ locale }: { locale: Locale }) {
  const summary = translate(locale, "skills.legend.summary").replace("{skills}", String(skills.length)).replace("{categories}", String(categories.length));
  return <section className="profile-section" id="skills" tabIndex={-1}><Container>
    <SectionHeader label={translate(locale, "section.skills.label")} title={translate(locale, "section.skills.h2")} />
    <p>{translate(locale, "section.skills.subline")}</p>
    <div className="skill-grid">{categories.map((category) => <SkillCard key={category[0]} category={category} locale={locale} />)}
      <aside className="skill-card legend"><h3>{translate(locale, "skills.legend.title")}</h3>
        <ul>{(["professional", "familiar", "developing"] as const).map((level) => <li key={level}><Marker level={level} />{translate(locale, `skills.level.${level}`)}</li>)}</ul>
        <p>{summary}</p>
      </aside>
    </div>
  </Container></section>;
}
