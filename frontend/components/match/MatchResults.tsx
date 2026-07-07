"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { Send, Store, PlayCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupplierBadge } from "@/components/market/SupplierBadge";
import { MatchScore } from "./MatchScore";
import type { MatchOutput, MatchReason } from "@/lib/matcher";
import type { Supplier, Product, Locale } from "@/lib/types";
import { findCountry, localizedName } from "@/lib/countries";
import { getVideosBySupplier } from "@/lib/catalog";
import { useAppStore } from "@/lib/store";

export function MatchResults({
  output,
  onInquiry,
}: {
  output: MatchOutput;
  onInquiry: (supplier: Supplier, product?: Product) => void;
}) {
  const t = useTranslations("match");
  const locale = useLocale() as Locale;
  const role = useAppStore((s) => s.role);
  const isDemand = role === "demand";

  const renderReason = (r: MatchReason): string => {
    if (r.key === "country") {
      const c = findCountry(String(r.vals?.country ?? ""));
      return t("reasons.country", {
        country: c ? localizedName(c, locale) : String(r.vals?.country),
      });
    }
    return t(`reasons.${r.key}`, r.vals ?? {});
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-lg font-bold">
        {output.fallback
          ? t("fallbackTitle")
          : t("resultsTitle", { n: output.results.length })}
      </h2>

      <div className="mt-4 space-y-3">
        {output.results.map((res) => {
          const hasVideo = getVideosBySupplier(res.supplier.id).length > 0;
          return (
            <div
              key={res.supplier.id}
              className="rounded-lg border border-border bg-surface p-4 transition-colors hover:border-cta"
            >
              <div className="flex items-start gap-4">
                <MatchScore score={res.score} />
                <div className="min-w-0 flex-1">
                  <SupplierBadge supplier={res.supplier} size="md" link />
                  {/* 推荐理由 */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {res.reasons.map((r, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded-pill bg-elevated px-2 py-0.5 text-[11px] text-fg-muted"
                      >
                        <Check className="size-3 text-accent" />
                        {renderReason(r)}
                      </span>
                    ))}
                  </div>
                  {res.topProduct && (
                    <Link
                      href={`/market/${res.topProduct.id}`}
                      className="mt-2 block truncate text-xs text-link hover:text-magenta-bright"
                    >
                      {res.topProduct.title} · {res.topProduct.priceRange}
                    </Link>
                  )}
                </div>
              </div>

              {/* 操作 */}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => onInquiry(res.supplier, res.topProduct)}
                >
                  <Send className="size-4" />
                  {isDemand ? t("inquiry") : t("supply.respond")}
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/supplier/${res.supplier.id}`}>
                    <Store className="size-4" />
                    {t("viewSupplier")}
                  </Link>
                </Button>
                {hasVideo && (
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/discover">
                      <PlayCircle className="size-4" />
                      {t("viewVideos")}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
