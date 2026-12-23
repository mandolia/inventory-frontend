"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALES, LOCALE_NAMES } from "@/i18n/config";
import { setLocale } from "@/i18n/actions";
import { useI18n } from "@/i18n/client";

/** English / हिन्दी toggle. `dark` styles it for the sidebar. */
export default function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { locale, m } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div role="group" aria-label={m.common.language} className={`inline-flex rounded-lg p-0.5 ${dark ? "bg-gray-800" : "bg-gray-100"} ${pending ? "opacity-60" : ""}`}>
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            disabled={pending || active}
            onClick={() => startTransition(async () => { await setLocale(code); router.refresh(); })}
            className={`rounded-md px-3 py-1 text-sm font-medium transition ${
              active
                ? dark ? "bg-gray-600 text-white" : "bg-white text-gray-900 shadow-sm"
                : dark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            {LOCALE_NAMES[code]}
          </button>
        );
      })}
    </div>
  );
}
