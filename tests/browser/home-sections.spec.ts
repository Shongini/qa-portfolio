import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { join } from "node:path";
import { resources } from "../../src/i18n";
import { certification, featuredProject, moreProjects } from "../../src/projects";

for (const locale of ["en", "pl"] as const) {
  for (const theme of ["dark", "light"] as const) {
    test(`homepage projects, approach, certification and contact: ${locale} ${theme}`, async ({ page, baseURL }) => {
      test.setTimeout(90000);
      const copy = resources[locale];
      await page.addInitScript((theme) => { localStorage.setItem("qa-portfolio:theme", theme); }, theme);
      await page.goto(locale === "pl" ? "pl/" : "./");
      const projects = page.locator("#projects");
      await expect(projects.locator("[data-status=in-development]")).toHaveCount(3);
      await expect(projects.locator("[data-status=planned]")).toHaveCount(4);
      await expect(projects.locator(".project-highlights li")).toHaveCount(4);
      await expect(projects.locator(".featured-copy a").last()).toHaveAttribute("href", featuredProject.website);
      for (const { id, status } of moreProjects) {
        const row = projects.locator(`[data-project=${id}]`);
        await expect(row).toContainText(copy[`more.${id}.name`]);
        await expect(row).toContainText(copy[`more.${id}.desc`]);
        await expect(row).toContainText(copy[`more.${id}.status`]);
        await expect(row.locator("a,button")).toHaveCount(0);
        await expect(row.locator(".status-dot")).toHaveCount(status === "planned" ? 0 : 1);
      }
      const casePath = new URL(`${locale === "pl" ? "pl/" : ""}projects/vela-ai/`, baseURL).pathname;
      await expect(projects.getByRole("link", { name: copy["vela.viewCaseStudy"] })).toHaveAttribute("href", casePath);
      const preview = await page.request.get(casePath);
      expect(preview.status()).toBe(200);
      expect(await preview.text()).toContain('<meta name="robots" content="noindex">');
      const approach = page.locator("#approach");
      await expect(approach.locator(".approach-steps li")).toHaveCount(6);
      await expect(approach.locator("blockquote")).toHaveText(copy["approach.quote"]);
      const cert = page.locator("#certifications");
      await expect(cert).toContainText(copy["cert.title"]);
      await expect(cert).toContainText(certification.number);
      await expect(cert.getByRole("link")).toHaveAttribute("href", certification.verifyUrl);
      const contact = page.locator("#contact");
      await expect(contact.locator('a[href^="mailto:"]')).toHaveAttribute("href", "mailto:dawid.chryc.99@gmail.com");
      await expect(contact.locator('a[href*="linkedin.com"]')).toHaveAttribute("href", "https://www.linkedin.com/in/dawid-c-2aa79521b/");
      await expect(contact.locator('a[href*="github.com"]')).toHaveAttribute("href", "https://github.com/Shongini");
      const cv = contact.getByRole("link", { name: copy["contact.cv"] });
      await expect(cv).toHaveAttribute("href", new URL(`cv/Dawid-Chryc-CV-${locale.toUpperCase()}.pdf`, baseURL).pathname);
      const download = page.waitForEvent("download");
      await cv.click();
      expect((await download).suggestedFilename()).toBe(`Dawid-Chryc-CV-${locale.toUpperCase()}.pdf`);
      const footer = page.locator("footer");
      await expect(footer).toContainText(copy["footer.identity"]);
      await expect(footer).toContainText(String(new Date().getFullYear()));
      await expect(footer.locator(".footer-links a")).toHaveCount(3);
      const evidence = process.env.PORTFOLIO_PHASE4_EVIDENCE;
      for (const [width, columns] of [[390, 1], [834, 3], [1440, 6]] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        expect(await approach.locator("ol").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(columns);
        for (const thumbnail of await page.locator(".home-sections .image-trigger img").all()) {
          await thumbnail.scrollIntoViewIfNeeded();
          await thumbnail.evaluate(async (el: HTMLImageElement) => { await el.decode(); });
          expect(await thumbnail.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
        }
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        if (evidence) await page.locator(".home-sections").screenshot({ path: join(evidence, `${locale}-${theme}-${String(width)}-lower.png`), style: ".site-header, .skip-link { visibility: hidden }" });
      }
      if (evidence) await footer.screenshot({ path: join(evidence, `${locale}-${theme}-footer.png`), style: ".site-header, .skip-link { visibility: hidden }" });
      await approach.evaluate((el) => { el.scrollIntoView(); });
      await expect(page.locator(".desktop-links a[href='#projects']")).toHaveAttribute("aria-current", "location");
      for (const [selector, label] of [[".image-vela", copy["lightbox.openVela"]], [".image-certificate", copy["lightbox.openCert"]]] as const) {
        const trigger = page.locator(selector);
        await expect(trigger).toHaveAccessibleName(label);
        await trigger.focus();
        await page.keyboard.press("Enter");
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole("button", { name: copy["lightbox.close"] })).toBeFocused();
        await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
        await dialog.locator("img").evaluate(async (img: HTMLImageElement) => { await img.decode(); });
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
        if (evidence && locale === "pl" && theme === "dark") await page.screenshot({ path: join(evidence, `${selector.slice(1)}-lightbox.png`) });
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(trigger).toBeFocused();
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      }
      await footer.getByRole("button", { name: copy["footer.backToTop"] }).click();
      await expect(page.locator("main")).toBeFocused();
      await expect(page.locator(".desktop-links a[href='#home']")).toHaveAttribute("aria-current", "location");
    });
  }
}

test("certificate and project lightboxes support touch dismissal and restore scroll", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL: baseURL ?? "", hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("./");
    for (const selector of [".image-vela", ".image-certificate"]) {
      const trigger = page.locator(selector);
      await trigger.tap();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const scroll = await page.evaluate(() => window.scrollY);
      await dialog.getByRole("button", { name: "Close" }).tap();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
      await trigger.tap();
      await dialog.tap({ position: { x: 2, y: 2 } });
      await expect(dialog).toBeHidden();
    }
  } finally { await context.close(); }
});
