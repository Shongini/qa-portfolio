import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { join } from "node:path";
import { caseSections, metrics } from "../../src/case-study";
import { resources } from "../../src/i18n";

for (const locale of ["en", "pl"] as const) {
  for (const theme of ["dark", "light"] as const) {
    test(`complete case study, responsive TOC and gallery: ${locale} ${theme}`, async ({ page }) => {
      test.setTimeout(90000);
      const copy = resources[locale];
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      page.on("response", (response) => { if (response.status() >= 400) errors.push(response.url()); });
      await page.addInitScript((theme) => { localStorage.setItem("qa-portfolio:theme", theme); }, theme);
      await page.goto(`${locale === "pl" ? "pl/" : ""}projects/vela-ai/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("VELA AI");
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator(".case-hero")).toContainText(copy["cs.hero.websiteNote"]);
      await expect(page.locator(".case-hero")).toContainText(copy["cs.hero.privateNote"]);
      await expect(page.locator(".case-hero a[target='_blank']")).toHaveAttribute("href", "https://shongini.github.io/vela-ai/");
      await expect(page.locator(".case-reading > section")).toHaveCount(14);
      const toc = page.getByRole("navigation", { name: copy["cs.toc.aria"], exact: true });
      expect(await toc.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(caseSections.map(({ id }) => `#${id}`));
      for (const { id, heading } of caseSections) await expect(page.locator(`#${id} h2`)).toHaveText(copy[heading]);
      await expect(page.getByRole("img", { name: copy["cs.arch.diagramAlt"] })).toBeVisible();
      for (const metric of metrics) {
        const row = page.locator(`[data-metric='${metric.key}']`);
        await expect(row).toHaveAttribute("data-status", "documented");
        await expect(row).toHaveAttribute("data-as-of", metric.asOf);
        await expect(row.locator("strong")).toHaveText(String(metric.value));
      }
      await expect(page.locator("#results")).toContainText(copy["cs.results.overlapNote"]);
      await expect(page.locator("#results time")).toHaveAttribute("datetime", "2026-12-16");
      await expect(page.locator("#roadmap li[data-status=completed]")).toHaveCount(3);
      await expect(page.locator("#roadmap li[data-status=current]")).toHaveCount(1);
      await expect(page.locator("#roadmap li[data-status=planned]")).toHaveCount(2);
      const evidence = process.env.PORTFOLIO_PHASE5_EVIDENCE;
      for (const width of [390, 834, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        const toggle = toc.getByRole("button", { name: copy["cs.toc.label"] });
        if (width < 1024) {
          await expect(toggle).toBeVisible();
          await expect(toc.getByRole("link")).toHaveCount(0);
          await toggle.click();
          await expect(toggle).toHaveAttribute("aria-expanded", "true");
          if (evidence && width === 390 && locale === "pl" && theme === "dark") await toc.screenshot({ path: join(evidence, "mobile-contents-open.png"), style: ".site-header, .skip-link { visibility: hidden }" });
        } else {
          await expect(toggle).toBeHidden();
          await expect(toc).toHaveCSS("position", "sticky");
        }
        await toc.getByRole("link", { name: copy["cs.toc.testing"], exact: true }).click();
        await expect(page).toHaveURL(/#testing$/);
        await expect(page.locator("#testing")).toBeFocused();
        if (width < 1024) await expect(toggle).toHaveAttribute("aria-expanded", "false");
        else await expect(toc.getByRole("link", { name: copy["cs.toc.testing"], exact: true })).toHaveAttribute("aria-current", "location");
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        if (evidence) {
          // One capture per representative combination, showing the actual hero and contents.
          await page.evaluate(() => { window.scrollTo(0, 0); });
          await page.locator(".case-hero img").evaluate(async (img: HTMLImageElement) => { await img.decode(); });
          await page.screenshot({ path: join(evidence, `${locale}-${theme}-${String(width)}-hero.png`) });
        }
      }
      const gallery = page.locator(".case-gallery");
      await expect(gallery.locator(".case-gallery-item")).toHaveCount(5);
      for (const thumb of await gallery.locator("img").all()) {
        await thumb.scrollIntoViewIfNeeded();
        await thumb.evaluate(async (img: HTMLImageElement) => { await img.decode(); });
      }
      if (evidence) await page.locator(".case-reading").screenshot({ path: join(evidence, `${locale}-${theme}-1440-reading.png`), style: ".site-header, .skip-link { visibility: hidden }" });
      const trigger = gallery.locator("button.image-trigger").nth(1);
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("button", { name: copy["lightbox.close"] })).toBeFocused();
      await expect(dialog.locator("[aria-live=polite]")).toHaveText("2 / 5");
      await page.keyboard.press("ArrowRight");
      await expect(dialog.locator("[aria-live=polite]")).toHaveText("3 / 5");
      await dialog.getByRole("button", { name: copy["lightbox.prev"] }).click();
      await expect(dialog.locator("[aria-live=polite]")).toHaveText("2 / 5");
      await dialog.getByRole("button", { name: copy["lightbox.next"] }).click();
      await expect(dialog.locator("[aria-live=polite]")).toHaveText("3 / 5");
      await dialog.locator("img").evaluate(async (img: HTMLImageElement) => { await img.decode(); });
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      if (evidence && locale === "pl" && theme === "dark") await page.screenshot({ path: join(evidence, "gallery-lightbox.png") });
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      if (evidence && locale === "en" && theme === "dark") {
        await page.locator("#architecture").screenshot({ path: join(evidence, "architecture.png"), style: ".site-header, .skip-link { visibility: hidden }" });
        await page.locator("#results").screenshot({ path: join(evidence, "results.png"), style: ".site-header, .skip-link { visibility: hidden }" });
        await page.locator("#screenshots").screenshot({ path: join(evidence, "screenshots.png"), style: ".site-header, .skip-link { visibility: hidden }" });
      }
      await page.locator("#limitations").evaluate((el) => { el.scrollIntoView(); });
      await expect(toc.getByRole("link", { name: copy["cs.toc.limitations"], exact: true })).toHaveAttribute("aria-current", "location");
      await expect(page).toHaveURL(/#limitations$/);
      await page.getByRole("link", { name: copy[locale === "en" ? "ui.lang.toPl" : "ui.lang.toEn"] }).click();
      await expect(page).toHaveURL(/#limitations$/);
      await expect(page.locator("html")).toHaveAttribute("lang", locale === "en" ? "pl" : "en");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.reload();
      await expect(page).toHaveURL(/#limitations$/);
      await page.locator(".case-back").click();
      await expect(page).toHaveURL(/#projects$/);
      expect(errors).toEqual([]);
    });
  }
}

for (const locale of ["en", "pl"] as const) {
  test(`case study deep links, short sections and browser history: ${locale}`, async ({ page }) => {
    const copy = resources[locale];
    await page.goto(`${locale === "pl" ? "pl/" : ""}projects/vela-ai/#overview`);
    const toc = page.getByRole("navigation", { name: copy["cs.toc.aria"], exact: true });
    const overview = toc.getByRole("link", { name: copy["cs.toc.overview"], exact: true });
    const problem = toc.getByRole("link", { name: copy["cs.toc.problem"], exact: true });
    await expect(overview).toHaveAttribute("aria-current", "location");
    await expect(page).toHaveURL(/#overview$/);
    await problem.click();
    await expect(problem).toHaveAttribute("aria-current", "location");
    await expect(page).toHaveURL(/#problem$/);
    await toc.getByRole("link", { name: copy["cs.toc.objectives"], exact: true }).click();
    await expect(page).toHaveURL(/#objectives$/);
    await page.goBack();
    await expect(page).toHaveURL(/#problem$/);
    await expect(problem).toHaveAttribute("aria-current", "location");
    await page.reload();
    await expect(page).toHaveURL(/#problem$/);
    await expect(problem).toHaveAttribute("aria-current", "location");
  });
}

test("gallery touch controls and text enlargement reflow", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL: baseURL ?? "", hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("projects/vela-ai/#screenshots");
    const trigger = page.locator(".case-gallery .image-trigger").last();
    await trigger.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("[aria-live=polite]")).toHaveText("5 / 5");
    await dialog.getByRole("button", { name: "Next image" }).tap();
    await expect(dialog.locator("[aria-live=polite]")).toHaveText("1 / 5");
    await dialog.tap({ position: { x: 2, y: 2 } });
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  } finally { await context.close(); }
});
