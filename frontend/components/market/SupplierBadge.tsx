"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { BadgeCheck } from "lucide-react";
import type { Supplier, Locale } from "@/lib/types";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { cn } from "@/lib/utils";

/** 供应商徽标：头像 + 名 + ✅认证(金) + 国旗。link=true 时整体可点进主页。 */
export function SupplierBadge({
  supplier,
  link = false,
  size = "sm",
  className,
}: {
  supplier: Supplier;
  link?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const locale = useLocale() as Locale;
  const country = findCountry(supplier.country);
  const avatar = size === "md" ? "size-9" : "size-6";

  const inner = (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
          avatar,
        )}
        style={{ background: coverGradient(supplier.id) }}
        aria-hidden
      >
        {supplier.name.slice(0, 1)}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1">
          <span
            className={cn(
              "truncate font-medium text-fg",
              size === "md" ? "text-sm" : "text-xs",
            )}
          >
            {supplier.name}
          </span>
          {supplier.verified && (
            <BadgeCheck className="size-3.5 shrink-0 text-accent" />
          )}
        </span>
        {country && (
          <span className="text-[11px] text-fg-muted">
            {country.flag} {localizedName(country, locale)}
          </span>
        )}
      </span>
    </span>
  );

  if (link) {
    return (
      <Link
        href={`/supplier/${supplier.id}`}
        className="transition-opacity hover:opacity-80"
      >
        {inner}
      </Link>
    );
  }
  return inner;
}
