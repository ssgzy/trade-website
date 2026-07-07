import type { Locale } from "./types";
import zh from "@/i18n/zh.json";
import ru from "@/i18n/ru.json";
import en from "@/i18n/en.json";

export type Messages = typeof zh;

/** 三语 message 集合，客户端按当前 locale 选取（见 AppProviders）。 */
export const messages: Record<Locale, Messages> = { zh, ru, en };

export const LOCALE_LABELS: Record<Locale, string> = {
  zh: "中文",
  ru: "Русский",
  en: "English",
};

export const LOCALES: Locale[] = ["zh", "ru", "en"];
