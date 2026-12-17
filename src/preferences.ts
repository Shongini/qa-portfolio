import type { ThemePreference } from "./content-contracts";
import type { Locale } from "./routing";

export const themeKey = "qa-portfolio:theme";
export const languageKey = "qa-portfolio:lang";

export function readPreference(key: string, storage: () => Pick<Storage, "getItem"> = () => window.localStorage) {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

export function storePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The control remains usable for the current document.
  }
}

export function resolveTheme(stored: string | null): ThemePreference {
  return stored === "light" ? "light" : "dark";
}

export function resolveNotFoundLocale(stored: string | null): Locale {
  return stored === "pl" ? "pl" : "en";
}

export const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("${themeKey}")==="light"?"light":"dark"}catch{document.documentElement.dataset.theme="dark"}`;
