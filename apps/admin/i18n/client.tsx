"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { messages, type Messages } from "./messages";

const I18nContext = createContext<{ locale: Locale; m: Messages }>({ locale: DEFAULT_LOCALE, m: messages[DEFAULT_LOCALE] });

/** Makes the chosen language available to client components (set in the root layout). */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, m: messages[locale] }}>{children}</I18nContext.Provider>;
}

/** Texts in the chosen language, for client components: `const { m } = useI18n()`. */
export function useI18n() {
  return useContext(I18nContext);
}
