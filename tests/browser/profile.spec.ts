import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { join } from "node:path";
import { resources } from "../../src/i18n";

for (const locale of ["en", "pl"] as const) {
  test(`downloads the approved ${locale} CV from Hero, navigation and drawer`, async ({ page, baseURL }) => {
    await page.goto(locale === "pl" ? "pl/" : "./");
    const filename = `Dawid-Chryc-CV-${locale.toUpperCase()}.pdf`;
    const url = new URL(`cv/${filename}`, baseURL).pathname;
    const response = await page.request.get(url);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const label = resources[locale]["ui.cv.download"];
    for (const selector of [".hero-actions", ".desktop-cv", ".drawer-controls"]) {
      if (selector === ".drawer-controls") {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole("button", { name: resources[locale]["ui.nav.menuOpen"] }).click();
      }
      const link = page.locator(selector).getByRole("link", { name: label });
      await expect(link).toHaveAttribute("href", url);
      const download = page.waitForEvent("download");
      await link.click();
      expect((await download).suggestedFilename()).toBe(filename);
    }
  });
}

for (const locale of ["en", "pl"] as const) {
  for (const theme of ["light", "dark"]) {
    test(`professional sections, disclosures and reflow: ${locale} ${theme}`, async ({ page }) => {
      test.setTimeout(120000);
      const copy = resources[locale];
      await page.addInitScript((theme) => { localStorage.setItem("qa-portfolio:theme", theme); }, theme);
      await page.goto(locale === "pl" ? "pl/" : "./");
      const employmentTitles = page.locator(".timeline-item .role-heading h4");
      await expect(employmentTitles).toHaveText([copy["exp.tm.role"], copy["exp.cm.role"], copy["exp.zmr.role"]]);
      await expect(employmentTitles.nth(0)).toHaveAttribute("lang", locale);
      await expect(employmentTitles.nth(1)).toHaveAttribute("lang", locale);
      await expect(employmentTitles.nth(2)).toHaveAttribute("lang", locale);
      const portrait = page.locator(".portrait img");
      await portrait.evaluate(async (element: HTMLImageElement) => { await element.decode(); });
      await expect(portrait).toHaveAttribute("alt", copy["hero.portraitAlt"]);
      await expect(page.locator(".social-links a")).toHaveCount(2);
      await expect(page.locator(".social-links a").first()).toHaveAttribute("href", "https://github.com/Shongini");
      await expect(page.locator(".social-links a").last()).toHaveAttribute("href", "https://www.linkedin.com/in/dawid-c-2aa79521b/");
      const directory = process.env.PORTFOLIO_PHASE3_EVIDENCE;
      for (const width of [320,375,390,768,834,1024,1280,1440,1920,3440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await expect(page.locator("[data-skill]:visible")).toHaveCount(42);
        const cols = width >= 1024 ? 4 : width >= 768 ? 2 : 1;
        expect(await page.locator(".skill-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(cols);
        await expect(page.locator(".legend")).toHaveCSS("order", width < 768 ? "-1" : "0");
        const role = page.locator(".timeline-item").first();
        await expect(role.locator(".responsibilities li:visible")).toHaveCount(width >= 1024 ? 4 : 0);
        await expect(role.locator(".achievements li:visible")).toHaveCount(width >= 1024 ? 4 : 2);
        await expect(page.locator(".timeline-item").last().getByRole("button")).toHaveCount(width >= 1024 ? 0 : 1);
        if (directory && [390,834,1440].includes(width)) {
          for (const [name, selector] of [["hero","#home"],["highlights",".highlights"],["about","#about"],["experience","#experience"],["skills","#skills"]]) {
            if (selector) await page.locator(selector).screenshot({ path: join(directory, `${locale}-${theme}-${String(width)}-${name ?? ""}.png`), style: ".site-header, .skip-link { visibility: hidden }" });
          }
        }
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      const firstRole = page.locator(".timeline-item").first();
      await firstRole.getByRole("button").focus();
      await page.keyboard.press("Enter");
      await expect(firstRole.getByRole("button")).toHaveAttribute("aria-expanded", "true");
      await expect(firstRole.locator(".responsibilities li:visible")).toHaveCount(8);
      await expect(page.locator(".timeline-item").nth(1).getByRole("button")).toHaveAttribute("aria-expanded", "false");
      const qa = page.locator(".category-qa");
      const api = page.locator(".category-api");
      const initialHeight = await api.evaluate((el) => el.clientHeight);
      const toggle = qa.getByRole("button", { name: copy["skills.showMore"].replace("{n}", "12") });
      await toggle.click();
      await expect(qa.locator("[data-skill]")).toHaveCount(19);
      await expect(api.locator("[data-skill]")).toHaveCount(6);
      expect(await api.evaluate((el) => el.clientHeight)).toBe(initialHeight);
      for (const id of ["SKL-QA-07", "SKL-QA-15"]) {
        const info = qa.locator(`[data-skill="${id}"] button`);
        await info.focus();
        await expect(qa.getByRole("tooltip")).toHaveText(copy["skills.tooltip.performance"]);
        await page.keyboard.press("Escape");
        await expect(qa.getByRole("tooltip")).toHaveCount(0);
        await info.click();
        await expect(qa.getByRole("tooltip")).toBeVisible();
        await page.locator("#skills h2").click();
        await expect(qa.getByRole("tooltip")).toHaveCount(0);
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      if (directory) {
        await firstRole.screenshot({path: join(directory, `${locale}-${theme}-expanded-experience.png`), style: ".site-header, .skip-link { visibility: hidden }"});
        await qa.locator("[data-skill='SKL-QA-07'] button").focus();
        await qa.screenshot({path: join(directory, `${locale}-${theme}-expanded-skills-tooltip.png`), style: ".site-header, .skip-link { visibility: hidden }"});
      }
      await qa.getByRole("button", {name: copy["skills.showLess"]}).click();
      await expect(qa.locator("[data-skill]")).toHaveCount(7);
    });
  }
}
test("touch explanations dismiss outside and each compact role expands independently", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL: baseURL ?? "", hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    await page.goto("pl/");
    const roles = page.locator(".timeline-item");
    const totals = [8, 7, 4] as const;
    for (const [index, total] of totals.entries()) {
      const current = roles.nth(index);
      await current.getByRole("button").tap();
      await expect(current.locator(".responsibilities li:visible")).toHaveCount(total);
    }
    await expect(roles.locator("button[aria-expanded=true]")).toHaveCount(3);
    await roles.last().getByRole("button").tap();
    await expect(roles.last().locator(".responsibilities li:visible")).toHaveCount(0);
    await expect(roles.first().getByRole("button")).toHaveAttribute("aria-expanded", "true");
    for (const card of await page.locator(".skill-card:not(.legend)").all()) {
      const visible = await card.locator("[data-skill]").count();
      const total = Number(await card.locator("header > span").innerText());
      const button = card.locator(".disclosure");
      await expect(button).toHaveText(resources.pl["skills.showMore"].replace("{n}", String(total - visible)));
      await button.tap();
      await expect(card.locator("[data-skill]")).toHaveCount(total);
    }
    await expect(page.locator("[data-skill]")).toHaveCount(72);
    await page.locator('[data-skill="SKL-QA-15"] button').tap();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await page.locator("#skills h2").tap();
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  } finally {
    await context.close();
  }
});
