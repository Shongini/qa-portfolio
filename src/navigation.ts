export const HEADER_HEIGHT = 72;
export const sections = ["about", "experience", "skills", "projects", "approach", "certifications", "contact"] as const;
export type Section = (typeof sections)[number];
export type NavSection = "home" | Exclude<Section, "approach">;
export const navSections = ["home", "about", "experience", "skills", "projects", "certifications", "contact"] as const;

export function navSection(section: Section): NavSection {
  return section === "approach" ? "projects" : section;
}

export function activeSection(
  scrollY: number,
  height: number,
  maxScroll: number,
  sectionTops: readonly { section: Section; top: number }[],
): NavSection {
  if (scrollY < 8) return "home";
  if (maxScroll - scrollY <= 2) return "contact";
  let active: NavSection = "home";
  for (const { section, top } of sectionTops) {
    if (top <= HEADER_HEIGHT + height * 0.3) active = navSection(section);
  }
  return active;
}
