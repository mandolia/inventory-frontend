"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/client";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/**
 * "Install app" button. Appears only when the browser offers installation
 * (Chrome / Edge on desktop and Android); hidden once installed.
 * On iPhone/iPad use Safari's Share → "Add to Home Screen" instead.
 */
export default function InstallAppButton() {
  const { m } = useI18n();
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!prompt) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        await prompt.prompt();
        await prompt.userChoice;
        setPrompt(null); // the event can only be used once
      }}
      className="flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-800 hover:text-white"
    >
      <span aria-hidden>📲</span> {m.common.installApp}
    </button>
  );
}
