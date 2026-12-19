import { expect, it } from "vitest";
import { categories, skills } from "../src/skills";
import { roleDates, roles } from "../src/roles";
import { resources } from "../src/i18n";

it("preserves every bilingual competency ID, its category and dictionary order", () => {
  const counts = [19, 10, 8, 10, 9, 7, 9];
  const visible = [7, 6, 6, 7, 6, 5, 5];
  categories.forEach(([, prefix], index) => {
    const group = skills.filter(({ id }) => id.startsWith(`SKL-${prefix}-`));
    expect(group).toHaveLength(counts[index] ?? 0);
    expect(group.filter((item) => item.visible)).toHaveLength(visible[index] ?? 0);
    group.forEach(({ id }, position) => {
      expect(id).toBe(`SKL-${prefix}-${String(position + 1).padStart(2, "0")}`);
      for (const resource of Object.values(resources)) expect(resource[`skill.${id}`].trim()).not.toBe("");
    });
  });
  expect(new Set(skills.map((skill) => skill.id)).size).toBe(72);
  expect(skills.filter((skill) => skill.visible)).toHaveLength(42);
  expect(["professional", "familiar", "developing"].map((level) => skills.filter((skill) => skill.level === level).length)).toEqual([59, 9, 4]);
});

it("preserves all responsibilities, achievements and localized employment titles", () => {
  expect(roles.map((role) => [role.responsibilities.length, role.achievements.length])).toEqual([[8, 4], [7, 3], [4, 1]]);
  expect(roles.map(({ id }) => resources.en[`exp.${id}.role`])).toEqual(["IoT Validation and Test Engineer", "Software Test Engineer", "Quality Assurance and Documentation Specialist"]);
  expect(roles.map(({ id }) => resources.pl[`exp.${id}.role`])).toEqual(["Inżynier Walidacji i Testów IoT", "Tester Oprogramowania", "Specjalista Jakości i Dokumentacji"]);
});

it("formats the approved employment periods in both locales", () => {
  for (const role of roles) {
    for (const locale of ["en", "pl"] as const) {
      expect(roleDates(role, locale)).toBe(resources[locale][`exp.${role.id}.dates`]);
    }
  }
});
