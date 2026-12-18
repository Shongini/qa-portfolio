import { expect, it } from "vitest";
import { resources } from "../src/i18n";
import { certification, featuredProject, moreProjects } from "../src/projects";

it("preserves the approved projects, order and statuses", () => {
  expect(moreProjects.map(({ id }) => id)).toEqual(["qa", "lifeos", "e2e", "api", "cicd", "perf"]);
  const projects = [featuredProject, ...moreProjects];
  expect(projects.filter(({ status }) => status === "in-development")).toHaveLength(3);
  expect(projects.filter(({ status }) => status === "planned")).toHaveLength(4);
  for (const copy of Object.values(resources)) {
    for (const { id, status } of moreProjects) {
      expect(copy[`more.${id}.status`]).toBe(copy[`more.${status === "planned" ? "e2e" : "qa"}.status`]);
    }
  }
});

it("uses the approved certificate number and verification destination", () => {
  expect(certification.number).toBe("26-138834");
  const url = new URL(certification.verifyUrl);
  expect(url.origin).toBe("https://scr.istqb.org");
  expect(url.searchParams.get("number")).toBe(certification.number);
  expect(resources.en["cert.number"]).toBe(certification.number);
  expect(resources.pl["cert.number"]).toBe(certification.number);
});
