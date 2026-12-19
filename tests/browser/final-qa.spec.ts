import { expect, test } from "@playwright/test";
import { resources } from "../../src/i18n";
import { navSections } from "../../src/navigation";

for (const locale of ["en", "pl"] as const) {
  test(`AC-NAV-01 AC-NAV-02 AC-I18N-01 all links and current scroll fragment ${locale}`, async ({ page }) => {
    await page.goto(locale === "pl" ? "pl/" : "./");
    const nav = page.locator(".desktop-links");
    await expect(nav.getByRole("link")).toHaveCount(7);
    for (const id of navSections) {
      const link = nav.getByRole("link", { name: resources[locale][`ui.nav.${id}`], exact: true });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeFocused();
    }
    await page.locator("#approach").evaluate((element) => { element.scrollIntoView(); });
    await expect(nav.getByRole("link", { name: resources[locale]["ui.nav.projects"], exact: true })).toHaveAttribute("aria-current", "location");
    await expect(page).toHaveURL(/#approach$/);
    await page.getByRole("link", { name: resources[locale][locale === "en" ? "ui.lang.toPl" : "ui.lang.toEn"] }).click();
    await expect(page).toHaveURL(/#approach$/);
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "en" ? "pl" : "en");
  });

  test(`AC-A11Y-06 text enlargement and spacing keep homepage content within its containers ${locale}`, async ({ page }) => {
    await page.goto(locale === "pl" ? "pl/" : "./");
    await page.setViewportSize({ width: 1280, height: 900 });
    const enlargement = await page.addStyleTag({ content: "html { font-size: 200%; }" });
    const hero = page.locator(".hero-copy h1");
    expect(await hero.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(await hero.evaluate((element) => element.clientWidth) + 1);
    await enlargement.evaluate((element) => { element.parentNode?.removeChild(element); });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addStyleTag({ content: "* {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const contact = page.locator("#contact h2");
    expect(await contact.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(await contact.evaluate((element) => element.clientWidth) + 1);
  });
}
