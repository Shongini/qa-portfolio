import { translate } from "../i18n";
import type { Locale } from "../routing";

function DiagramNode({ x, y, width, height, lines }: { x: number; y: number; width: number; height: number; lines: readonly string[] }) {
  return <g className="architecture-node">
    <rect x={x} y={y} width={width} height={height} rx={8} />
    <text x={x + width / 2} y={y + height / 2 - (lines.length - 1) * 7.5} textAnchor="middle" dominantBaseline="central">
      {lines.map((line, i) => <tspan key={line} x={x + width / 2} dy={i === 0 ? 0 : 15}>{line}</tspan>)}
    </text>
  </g>;
}

function Arrow({ d, marker }: { d: string; marker: string }) {
  return <path className="architecture-arrow" d={d} markerEnd={`url(#${marker})`} />;
}

function ArrowMarker({ id }: { id: string }) {
  return <defs><marker id={id} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" className="architecture-arrowhead" /></marker></defs>;
}

export function ArchitectureDiagram({ locale }: { locale: Locale }) {
  const diagram = (name: "search" | "monitoring" | "provider" | "snapshots" | "events" | "notifications") => translate(locale, `cs.arch.diagram.${name}`);
  return <figure className="architecture-map" role="img" aria-label={translate(locale, "cs.arch.diagramAlt")}>
    <svg className="architecture-persistence" viewBox="0 0 360 245" aria-hidden="true">
      <ArrowMarker id="persistence-arrow" />
      <DiagramNode x={105} y={8} width={150} height={40} lines={["React"]} />
      <Arrow d="M180 48 V70" marker="persistence-arrow" />
      <DiagramNode x={105} y={72} width={150} height={40} lines={["FastAPI"]} />
      <Arrow d="M180 112 V134" marker="persistence-arrow" />
      <DiagramNode x={105} y={136} width={150} height={40} lines={["SQLAlchemy"]} />
      <Arrow d="M180 176 V198" marker="persistence-arrow" />
      <DiagramNode x={105} y={200} width={150} height={40} lines={["SQLite"]} />
      <DiagramNode x={8} y={200} width={82} height={40} lines={["Alembic"]} />
      <Arrow d="M90 220 H103" marker="persistence-arrow" />
    </svg>
    <svg className="architecture-search" viewBox="0 0 360 122" aria-hidden="true">
      <ArrowMarker id="search-arrow" />
      <DiagramNode x={40} y={4} width={280} height={42} lines={[diagram("search")]} />
      <Arrow d="M180 46 V70" marker="search-arrow" />
      <DiagramNode x={40} y={72} width={280} height={44} lines={["Playwright · Chromium"]} />
    </svg>
    <svg className="architecture-monitoring" viewBox="0 0 360 248" aria-hidden="true">
      <ArrowMarker id="monitoring-arrow" />
      <DiagramNode x={24} y={4} width={312} height={42} lines={[diagram("monitoring")]} />
      <Arrow d="M180 46 V69" marker="monitoring-arrow" />
      <DiagramNode x={24} y={71} width={312} height={42} lines={[diagram("provider")]} />
      <path className="architecture-support" d="M24 25 H9 V194 H24" />
      <DiagramNode x={24} y={144} width={312} height={100} lines={["EventBus", diagram("snapshots"), diagram("events"), diagram("notifications")]} />
    </svg>
  </figure>;
}
