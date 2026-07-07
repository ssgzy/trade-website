"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Loader2 } from "lucide-react";
import type { ParsedQuery } from "@/lib/matcher";
import { findCountry, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";

/** 解析动效：逐个亮出结构化标签（行业/国家/数量/关键词）。 */
export function MatchAnalyzing({ parsed }: { parsed: ParsedQuery }) {
  const t = useTranslations("match");
  const locale = useLocale() as Locale;

  const tags: { label: string; value: string }[] = [];
  if (parsed.industry)
    tags.push({ label: t("parsed.industry"), value: parsed.industry });
  if (parsed.country) {
    const c = findCountry(parsed.country.code);
    tags.push({
      label: t("parsed.country"),
      value: c ? `${c.flag} ${localizedName(c, locale)}` : parsed.country.code,
    });
  }
  if (parsed.quantity)
    tags.push({ label: t("parsed.quantity"), value: parsed.quantity });
  parsed.keywords.forEach((k) =>
    tags.push({ label: t("parsed.keyword"), value: k }),
  );

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-2 text-fg-muted">
        <Loader2 className="size-5 animate-spin text-magenta-bright" />
        <span className="text-sm">{t("analyzing")}</span>
      </div>

      <div className="mt-5">
        <p className="mb-3 text-xs uppercase tracking-wide text-fg-faint">
          {t("identified")}
        </p>
        <div className="flex flex-wrap gap-2">
          {tags.length === 0 && (
            <div className="h-7 w-40 animate-pulse rounded-pill bg-elevated" />
          )}
          {tags.map((tag, i) => (
            <motion.span
              key={tag.label + tag.value + i}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.18, duration: 0.3 }}
              className="inline-flex items-center gap-1.5 rounded-pill border border-cta/40 bg-cta/10 px-3 py-1 text-sm"
            >
              <span className="text-fg-faint">{tag.label}:</span>
              <span className="font-medium text-fg">{tag.value}</span>
            </motion.span>
          ))}
        </div>
      </div>

      {/* 结果骨架 */}
      <div className="mt-8 space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-lg border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}
