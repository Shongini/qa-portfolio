import { describe, expect, it } from "vitest";
import { normalizeBase, resolveRoute, routes, withBase } from "../src/routing";

describe("static route foundations", () => {
  it.each(routes)("resolves $locale $page under both hosting bases", (route) => {
    for (const base of ["/", "/qa-portfolio/"]) {
      expect(resolveRoute(withBase(base, route), base)).toEqual(route);
    }
  });

  it("preserves a section on an equivalent locale URL", () => {
    expect(withBase("/qa-portfolio", routes[1], "#skills")).toBe("/qa-portfolio/pl/#skills");
  });

  it("rejects unknown pages and paths outside the deployment base", () => {
    expect(resolveRoute("/qa-portfolio/blog/", "/qa-portfolio/")).toBeUndefined();
    expect(resolveRoute("/pl/", "/qa-portfolio/")).toBeUndefined();
  });

  it("rejects external URLs and traversal in build base configuration", () => {
    expect(() => normalizeBase("https://example.com/")).toThrow();
    expect(() => normalizeBase("/../")).toThrow();
  });
});
