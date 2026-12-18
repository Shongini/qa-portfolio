export const caseSections = [
  { id: "overview", heading: "cs.overview.h" },
  { id: "problem", heading: "cs.problem.h" },
  { id: "objectives", heading: "cs.objectives.h" },
  { id: "features", heading: "cs.features.h" },
  { id: "stack", heading: "cs.stack.h" },
  { id: "architecture", heading: "cs.arch.h" },
  { id: "workflow", heading: "cs.workflow.h" },
  { id: "testing", heading: "cs.testing.h" },
  { id: "results", heading: "cs.results.h" },
  { id: "security", heading: "cs.security.h" },
  { id: "challenges", heading: "cs.challenges.h" },
  { id: "limitations", heading: "cs.limits.h" },
  { id: "roadmap", heading: "cs.roadmap.h" },
  { id: "screenshots", heading: "cs.screens.h" },
] as const;

export type CaseSectionId = (typeof caseSections)[number]["id"];

export const caseLists = {
  objectives: ["cs.objectives.1", "cs.objectives.2", "cs.objectives.3", "cs.objectives.4", "cs.objectives.5"],
  features: ["cs.features.1", "cs.features.2", "cs.features.3", "cs.features.4", "cs.features.5", "cs.features.6", "cs.features.7", "cs.features.8", "cs.features.9", "cs.features.10", "cs.features.11"],
  arch: ["cs.arch.1", "cs.arch.2", "cs.arch.3", "cs.arch.4", "cs.arch.5", "cs.arch.6"],
  workflow: ["cs.workflow.1", "cs.workflow.2", "cs.workflow.3", "cs.workflow.4", "cs.workflow.5", "cs.workflow.6", "cs.workflow.7"],
  testing: ["cs.testing.1", "cs.testing.2", "cs.testing.3", "cs.testing.4", "cs.testing.5", "cs.testing.6", "cs.testing.7", "cs.testing.8", "cs.testing.9"],
  security: ["cs.security.1", "cs.security.2", "cs.security.3", "cs.security.4", "cs.security.5", "cs.security.6", "cs.security.7"],
  challenges: ["cs.challenges.1", "cs.challenges.2", "cs.challenges.3", "cs.challenges.4", "cs.challenges.5", "cs.challenges.6"],
  limits: ["cs.limits.1", "cs.limits.2", "cs.limits.3", "cs.limits.4", "cs.limits.5", "cs.limits.6", "cs.limits.7"],
} as const;

const documented = { status: "documented", asOf: "2026-12-16" } as const;

export const metrics = [
  { key: "cs.results.regression", value: 1691, ...documented },
  { key: "cs.results.failed", value: 0, ...documented },
  { key: "cs.results.newRegression", value: 93, ...documented },
  { key: "cs.results.focused", value: 307, ...documented },
  { key: "cs.results.security", value: 93, ...documented },
  { key: "cs.results.tls", value: "PASS", ...documented },
  { key: "cs.results.eslint", value: "PASS", ...documented },
  { key: "cs.results.build", value: "PASS", ...documented },
  { key: "cs.results.whitespace", value: "PASS", ...documented },
] as const;

export const roadmap = [
  { id: "1", status: "completed" },
  { id: "2", status: "completed" },
  { id: "3", status: "completed" },
  { id: "4", status: "current" },
  { id: "5", status: "planned" },
  { id: "6", status: "planned" },
] as const;
