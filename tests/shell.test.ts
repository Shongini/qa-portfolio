import { describe, expect, it } from "vitest";
import { resources, translate } from "../src/i18n";
import { activeSection } from "../src/navigation";
import { readPreference, resolveNotFoundLocale, resolveTheme } from "../src/preferences";
import { resolveRoute, routeFor, routes, withBase } from "../src/routing";

describe("shell foundations", () => {
  it.each(routes)("links $locale $page to the matching alternate", ({ page, locale }) => {
    const alternate = routeFor(page, locale === "en" ? "pl" : "en");
    expect(alternate.page).toBe(page);
    expect(alternate.locale).not.toBe(locale);
    expect(withBase("/qa-portfolio/", alternate, "#skills")).toMatch(/#skills$/);
  });

  it("hydrates a directly requested physical index document on its own route", () => {
    expect(resolveRoute("/qa-portfolio/pl/index.html", "/qa-portfolio/")).toEqual(routeFor("home", "pl"));
    expect(resolveRoute("/projects/vela-ai/index.html", "/")).toEqual(routeFor("vela-ai", "en"));
  });

  it("uses the same approved translation keys in both languages", () => {
    expect(Object.keys(resources.en).sort()).toEqual(Object.keys(resources.pl).sort());
    expect(translate("pl", "ui.nav.experience")).not.toBe(translate("en", "ui.nav.experience"));
    for (const resource of Object.values(resources)) {
      for (const value of Object.values(resource)) expect(value.trim()).not.toBe("");
    }
  });

  it.each([null, "dark", "light", "invalid"])("resolves stored theme %s", (value) => {
    expect(resolveTheme(value)).toBe(value === "light" ? "light" : "dark");
  });

  it("defaults safely when storage is blocked", () => {
    const stored = readPreference("theme", () => { throw new Error("blocked"); });
    expect(resolveTheme(stored)).toBe("dark");
    expect(resolveNotFoundLocale(stored)).toBe("en");
    expect(resolveNotFoundLocale("pl")).toBe("pl");
  });

  it("prioritizes the page edges and maps Approach to Projects", () => {
    const tops = [{ section: "approach" as const, top: 300 }, { section: "certifications" as const, top: 430 }];
    expect(activeSection(7, 800, 2000, tops)).toBe("home");
    expect(activeSection(1000, 800, 2000, tops)).toBe("projects");
    expect(activeSection(1998, 800, 2000, tops)).toBe("contact");
  });
});
