import type { Locale } from "../config";
import { en, type Messages } from "./en";
import { hi } from "./hi";

export type { Messages };

export const messages: Record<Locale, Messages> = { en, hi };
