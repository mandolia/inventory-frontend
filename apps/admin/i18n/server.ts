import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./config";
import { messages } from "./messages";

/** The admin's chosen language (from the cookie), or English. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Texts in the chosen language, for server components and server actions: `const { m } = await getI18n()`. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, m: messages[locale] };
}
