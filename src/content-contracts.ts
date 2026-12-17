export type ThemePreference = "dark" | "light";

export interface LocalizedResources<Key extends string> {
  en: Record<Key, string>;
  pl: Record<Key, string>;
}

export interface Profile<Key extends string> {
  name: string;
  headlineKey: Key;
  locationKey: Key;
  contact: { email: string; github: string; linkedin: string };
}

export interface Experience<Key extends string> {
  company: string;
  roleTitle: string;
  start: string;
  end: string | null;
  tagKeys: readonly Key[];
  responsibilityKeys: readonly Key[];
  achievementKeys: readonly Key[];
}

export type SkillCategory = "QA" | "API" | "AUT" | "DEV" | "DAT" | "AIE" | "TEL";
export type CompetencyLevel = "professional" | "familiar" | "developing";

export interface Skill<Key extends string> {
  id: `SKL-${SkillCategory}-${number}`;
  categoryId: SkillCategory;
  level: CompetencyLevel;
  labelKey: Key;
  defaultVisible: boolean;
  order: number;
  tooltipKey?: Key;
}

export type Project<Key extends string> = {
  titleKey: Key;
  descriptionKey: Key;
} & (
  | { status: "personal-beta"; website: string; caseStudy: "vela-ai" }
  | { status: "in-development" | "planned" }
);

export interface Certification {
  title: string;
  level: string;
  version: string;
  number: string;
  verifyUrl: string;
  image: string;
}

export interface CaseStudyMetrics {
  asOf: string;
  fullRegressionPassed: number;
  failed: number;
  newRegressionCases: number;
  focusedPassed: number;
  securityAndMonitoringPassed: number;
}
