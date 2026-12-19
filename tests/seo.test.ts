import { expect, it } from "vitest";
import { absoluteUrl, createSiteConfig, languageAlternates, missingReleaseAssets, pageMetadata, personStructuredData, publicationFiles, releaseAssets } from "../src/seo";
import { routes } from "../src/routing";

it("uses the production base and supports a configurable HTTPS root", () => {
  const production = createSiteConfig("/qa-portfolio/");
  expect(production.url).toBe("https://shongini.github.io/qa-portfolio/");
  expect(absoluteUrl(production, "/pl/projects/vela-ai/")).toBe("https://shongini.github.io/qa-portfolio/pl/projects/vela-ai/");
  const custom = createSiteConfig("/", "https://portfolio.example/");
  expect(absoluteUrl(custom, "cv/Dawid-Chryc-CV-EN.pdf")).toBe("https://portfolio.example/cv/Dawid-Chryc-CV-EN.pdf");
  expect(() => createSiteConfig("/qa-portfolio/", "https://portfolio.example/")).toThrow("match VITE_BASE");
  for (const invalid of ["http://portfolio.example/", "//portfolio.example/", "https://user:pass@portfolio.example/", "https://portfolio.example/?q=1", "https://portfolio.example/#about"]) {
    expect(() => createSiteConfig("/", invalid)).toThrow();
  }
});

it("makes review mode the default and generates only release indexable routes", () => {
  const review = createSiteConfig("/qa-portfolio/");
  expect(publicationFiles(review)).toEqual({ robots: "User-agent: *\nDisallow: /\n", sitemap: null });
  for (const route of routes) expect(pageMetadata(review, route).robots).toBe("noindex");
  const release = createSiteConfig("/qa-portfolio/", undefined, "release");
  const { robots, sitemap } = publicationFiles(release);
  expect(robots).toBe("User-agent: *\nAllow: /\nSitemap: https://shongini.github.io/qa-portfolio/sitemap.xml\n");
  expect(sitemap?.match(/<loc>/g)).toHaveLength(4);
  expect(sitemap?.match(/<xhtml:link /g)).toHaveLength(12);
  for (const route of routes) {
    expect(pageMetadata(release, route).robots).toBe("index,follow");
    expect(sitemap).toContain(`<loc>${absoluteUrl(release, route.path)}</loc>`);
    expect(languageAlternates(release, route).map(({ lang }) => lang)).toEqual(["en", "pl", "x-default"]);
  }
  expect(sitemap).not.toMatch(/404|\/cv\/|\.pdf/);
});

it("blocks a release when a required approved asset is missing", () => {
  expect(missingReleaseAssets(new Set(releaseAssets))).toEqual([]);
  expect(missingReleaseAssets(new Set(releaseAssets.filter((asset) => asset !== "cv/Dawid-Chryc-CV-PL.pdf")))).toEqual(["cv/Dawid-Chryc-CV-PL.pdf"]);
});

it("uses the official employment title and only approved public credential and contact links", () => {
  const person = personStructuredData(createSiteConfig("/qa-portfolio/"));
  expect(person.jobTitle).toBe("IoT Validation and Test Engineer");
  expect(person.sameAs).toEqual(["https://github.com/Shongini", "https://www.linkedin.com/in/dawid-c-2aa79521b/"]);
  expect(person.image).toBe("https://shongini.github.io/qa-portfolio/portraits/dawid-1200.jpg");
  expect(person.hasCredential.name).toBe("ISTQB® Certified Tester Foundation Level");
  expect(person).not.toHaveProperty("telephone");
  expect(person.address).not.toHaveProperty("streetAddress");
});
