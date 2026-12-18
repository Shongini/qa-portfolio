import en from "./en.json" with { type: "json" };
import pl from "./pl.json" with { type: "json" };
import type { Locale } from "../routing";

export type TranslationKey = keyof typeof en;
export const resources = { en, pl } satisfies Record<Locale, Record<TranslationKey, string>>;
export const translate = (locale: Locale, key: TranslationKey) => resources[locale][key];
