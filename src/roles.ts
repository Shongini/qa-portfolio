import type { Locale } from "./routing";
import { translate } from "./i18n";

export const roles = [
  {
    id: "tm",
    start: [2024, 9], end: null,
    responsibilities: ["exp.tm.r1", "exp.tm.r2", "exp.tm.r3", "exp.tm.r4", "exp.tm.r5", "exp.tm.r6", "exp.tm.r7", "exp.tm.r8"],
    achievements: ["exp.tm.a1", "exp.tm.a2", "exp.tm.a3", "exp.tm.a4"],
  },
  {
    id: "cm",
    start: [2022, 8], end: [2024, 8],
    responsibilities: ["exp.cm.r1", "exp.cm.r2", "exp.cm.r3", "exp.cm.r4", "exp.cm.r5", "exp.cm.r6", "exp.cm.r7"],
    achievements: ["exp.cm.a1", "exp.cm.a2", "exp.cm.a3"],
  },
  {
    id: "zmr",
    start: [2022, 4], end: [2022, 7],
    responsibilities: ["exp.zmr.r1", "exp.zmr.r2", "exp.zmr.r3", "exp.zmr.r4"],
    achievements: ["exp.zmr.a1"],
  },
] as const;

const months = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pl: ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"],
};

export function roleDates(role: (typeof roles)[number], locale: Locale) {
  function date([year, month]: readonly [number, number]) {
    const label = months[locale][month - 1];
    if (!label) throw new RangeError("Invalid employment month");
    return `${label} ${String(year)}`;
  }
  return `${date(role.start)} — ${role.end ? date(role.end) : translate(locale, "exp.present")}`;
}
