"use client";

import { Globe } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { LOCALE_LABELS, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxIndicator,
} from "@/components/ui/dropdown-menu";

/** 语言切换：中文 / Русский / English，写入全局 locale。 */
export function LanguageSwitch() {
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex h-9 items-center gap-1.5 rounded-pill px-2.5 text-sm text-fg-muted transition-colors hover:bg-elevated hover:text-fg focus:outline-none"
        aria-label={LOCALE_LABELS[locale]}
      >
        <Globe className="size-4" />
        <span className="hidden sm:inline">{LOCALE_LABELS[locale]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map((l: Locale) => (
          <DropdownMenuItem key={l} onSelect={() => setLocale(l)}>
            {LOCALE_LABELS[l]}
            <DropdownMenuCheckboxIndicator checked={l === locale} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
