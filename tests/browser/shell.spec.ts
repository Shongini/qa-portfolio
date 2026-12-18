import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { join } from "node:path";
import { routes } from "../../src/routing";

for (const route of routes) {
  for (const theme of ["dark", "light"]) {
    test(`${route.locale} ${route.page} ${theme} direct load, refresh and axe`, async ({ page }) => {
      const failures: string[] = [];
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") failures.push(message.text()); });
      page.on("requestfailed", (request) => failures.push(request.url()));
      page.on("response", (response) => { if (response.status() >= 400) failures.push(response.url()); });
      await page.addInitScript((theme) => { localStorage.setItem("qa-portfolio:theme", theme); }, theme);
      const response = await page.goto(route.path.slice(1) || "./");
      expect(response?.status()).toBe(200);
      expect(await response?.text()).toContain("<h1>");
      await expect(page.locator("html")).toHaveAttribute("lang", route.locale);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.reload();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
      expect(failures).toEqual([]);
    });
  }
}

test("language switches to the equivalent route with its hash and preserves history and theme", async ({ page }) => {
  await page.goto("./#skills");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.getByRole("link", { name: "Switch to Polish" }).click();
  await expect(page).toHaveURL(/\/pl\/#skills$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("link", { name: /^Umiej/ })).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
  await page.goto("projects/vela-ai/#testing");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Switch to Polish" }).click();
  await expect(page).toHaveURL(/\/pl\/projects\/vela-ai\/#testing$/);
});

test("mobile drawer traps focus, restores it, and follows a navigation link", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const opener = page.getByRole("button", { name: "Open menu" });
  await opener.click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("button", { name: "Close menu" })).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await drawer.getByRole("link", { name: "Skills" }).click();
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page).toHaveURL(/#skills$/);
});

test("scroll spy tracks the top, approach, bottom and immediate navigation", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "Skills", exact: true }).click();
  await expect(page.getByRole("link", { name: "Skills", exact: true })).toHaveAttribute("aria-current", "location");
  await expect(page.locator("#skills")).toBeFocused();
  await page.locator("#approach").evaluate((el) => { el.scrollIntoView(); });
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute("aria-current", "location");
  await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); });
  await expect(page.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("aria-current", "location");
  await page.getByRole("button", { name: "Back to top" }).click();
  await expect(page.locator("main")).toBeFocused();
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "location");
});

test("blocked storage keeps default dark and permits session changes", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }));
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("link", { name: "Switch to Polish" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pl");
});

for (const locale of ["en", "pl"]) {
  for (const theme of ["dark", "light"]) {
    test(`404 in ${locale} and ${theme} uses the stored language and returns HTTP 404`, async ({ page }) => {
      await page.addInitScript(({ locale, theme }) => {
        if (locale === "pl") localStorage.setItem("qa-portfolio:lang", locale);
        localStorage.setItem("qa-portfolio:theme", theme);
      }, { locale, theme });
      const response = await page.goto("unknown/missing");
      expect(response?.status()).toBe(404);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("main a[lang=en]")).toHaveText("Back to homepage");
      await expect(page.locator("main a[lang=pl]")).toBeVisible();
      await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }
}

for (const locale of ["en", "pl"]) {
  test(`shell reflow and fonts in ${locale}`, async ({ page, browserName }) => {
    const loadedFonts = new Set<string>();
    page.on("requestfinished", (request) => {
      if (request.url().endsWith(".woff2")) loadedFonts.add(request.url());
    });
    await page.goto(locale === "en" ? "./" : "pl/");
    for (const width of [320, 375, 390, 768, 834, 1024, 1280, 1440, 1920, 3440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const fonts = await page.evaluate(async () => {
      const text = "\u0104\u0105\u0106\u0107\u0118\u0119\u0141\u0142\u0143\u0144\u00d3\u00f3\u015a\u015b\u0179\u017a\u017b\u017c";
      const declarations = ['600 20px Manrope', '700 24px Manrope', '400 16px Inter', '500 16px Inter', '500 12px "JetBrains Mono"'];
      return Promise.all(declarations.map(async (font) => {
        const faces = await document.fonts.load(font, text);
        return { count: faces.length, ready: document.fonts.check(font, text) };
      }));
    });
    // WebKit can expose a single combined face even when both Unicode subsets load.
    expect(fonts.every(({ count, ready }) => ready && count >= (browserName === "webkit" ? 1 : 2))).toBe(true);
    for (const [family, weight] of [["manrope", 600], ["manrope", 700], ["inter", 400], ["inter", 500], ["jetbrains-mono", 500]] as const) {
      for (const subset of ["latin", "latin-ext"]) {
        expect([...loadedFonts].some((url) => url.includes(`${family}-${subset}-${String(weight)}-normal-`))).toBe(true);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);

    const directory = process.env.PORTFOLIO_EVIDENCE_DIR;
    if (directory) {
      for (const width of [390, 834, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const theme of ["dark", "light"]) {
          await page.evaluate((theme) => { localStorage.setItem("qa-portfolio:theme", theme); }, theme);
          await page.reload();
          await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
          await page.screenshot({ path: join(directory, `shell-${locale}-${String(width)}-${theme}.png`) });
          if (width === 390) {
            await page.locator(".menu-trigger").click();
            await page.screenshot({ path: join(directory, `drawer-${locale}-390-${theme}.png`) });
          }
        }
      }
    }
  });
}
