"use client";

import { useLocale } from "next-intl";
import type { Country, Locale } from "@/lib/types";
import { localizedName } from "@/lib/countries";
import { cn } from "@/lib/utils";

/** 通用国家 chip：旗帜 emoji + 国名（随 locale）。 */
export function CountryChip({
  country,
  className,
  showName = true,
}: {
  country: Country;
  className?: string;
  showName?: boolean;
}) {
  const locale = useLocale() as Locale;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill bg-elevated px-2.5 py-1 text-xs text-fg-muted",
        className,
      )}
    >
      <span className="text-sm leading-none">{country.flag}</span>
      {showName && <span>{localizedName(country, locale)}</span>}
    </span>
  );
}
