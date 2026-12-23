/** Languages of the admin panel. Add one here, then add i18n/messages/<code>/ mirroring "en". */
export const LOCALES = ["en", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
/** Cookie holding the chosen language (set by the language switcher). */
export const LOCALE_COOKIE = "admin_locale";

/** Shown in the language switcher, each in its own language. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", hi: "हिन्दी" };

/** Intl locale for dates and numbers. */
export const INTL_LOCALE: Record<Locale, string> = { en: "en-IN", hi: "hi-IN" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Fills {placeholders}: fmt("Showing {from}–{to}", { from: 1, to: 10 }). */
export function fmt(template: string, values: Record<string, string | number> = {}) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Formats a date for the given language, e.g. "18 Dec 2026, 4:05 pm" / "18 दिस॰ 2026, 4:05 pm". */
export function formatDateTime(value: string | Date, locale: Locale) {
  return new Date(value).toLocaleString(INTL_LOCALE[locale], { dateStyle: "medium", timeStyle: "short" });
}
