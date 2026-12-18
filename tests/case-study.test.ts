import { expect, it } from "vitest";
import { caseLists, caseSections, metrics, roadmap } from "../src/case-study";
import { resources } from "../src/i18n";

it("contains every approved case study section in order and all bilingual content", () => {
  expect(caseSections.map(({ id }) => id)).toEqual(["overview", "problem", "objectives", "features", "stack", "architecture", "workflow", "testing", "results", "security", "challenges", "limitations", "roadmap", "screenshots"]);
  expect(Object.values(caseLists).map((list) => list.length)).toEqual([5, 11, 6, 7, 9, 7, 6, 7]);
  for (const copy of Object.values(resources)) {
    for (const { id, heading } of caseSections) {
      expect(copy[heading].trim()).not.toBe("");
      expect(copy[`cs.toc.${id}`].trim()).not.toBe("");
    }
    for (const key of Object.values(caseLists).flat()) expect(copy[key].trim()).not.toBe("");
  }
});

it("preserves the documented metric values and date without aggregation", () => {
  expect(metrics.map(({ value }) => value)).toEqual([1691, 0, 93, 307, 93, "PASS", "PASS", "PASS", "PASS"]);
  for (const metric of metrics) {
    expect(metric.status).toBe("documented");
    expect(metric.asOf).toBe("2026-12-16");
    for (const copy of Object.values(resources)) expect(copy[metric.key].split(": ")[1]?.startsWith(String(metric.value))).toBe(true);
  }
});

it("keeps roadmap statuses distinct", () => {
  expect(roadmap.map(({ status }) => status)).toEqual(["completed", "completed", "completed", "current", "planned", "planned"]);
});
