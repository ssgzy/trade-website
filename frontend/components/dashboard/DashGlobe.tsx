"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { HeroGlobeFallback } from "@/components/home/HeroGlobeFallback";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { monthlyGmvByCountry } from "@/lib/dashboard";
import { findCountry, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";

// 复用首页同一个 GlobeCanvas 模块 → webpack 同一懒加载 chunk（three/geojson 不重复打包）
const GlobeCanvas = dynamic(() => import("@/components/home/GlobeCanvas"), {
  ssr: false,
  loading: () => <HeroGlobeFallback />,
});

/** 中央点云地球（dashboard 变体）+ 选中国家联动浮层。 */
export function DashGlobe({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (code: string) => void;
}) {
  const t = useTranslations("dash.tooltip");
  const locale = useLocale() as Locale;
  const reduced = !!useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const gmv = React.useMemo(() => monthlyGmvByCountry(), []);

  const showGlobe = !isMobile;
  const country = selected ? findCountry(selected) : undefined;

  return (
    <div className="relative h-[360px] sm:h-[440px] xl:h-[560px]">
      <div
        className="pointer-events-none absolute inset-x-[8%] inset-y-[3%] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(85,199,181,0.18), rgba(216,180,95,0.07) 38%, transparent 68%)",
        }}
        aria-hidden
      />
      {showGlobe ? (
        <ErrorBoundary fallback={<HeroGlobeFallback />}>
          <GlobeCanvas
            animate={!reduced}
            variant="dashboard"
            monthlyGmv={gmv}
            onCountryClick={onSelect}
          />
        </ErrorBoundary>
      ) : (
        <HeroGlobeFallback />
      )}

      {/* 选中国家联动浮层 */}
      {country && (
        <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/55 px-4 py-3 backdrop-blur-sm">
          <p className="text-sm font-semibold text-fg">
            {country.flag} {localizedName(country, locale)}
          </p>
          <p className="mt-1 text-xs text-fg-muted">
            {t("merchants")}:{" "}
            <span className="font-medium text-fg">
              {country.merchants.toLocaleString()}
            </span>
          </p>
          <p className="text-xs text-fg-muted">
            {t("gmv")}:{" "}
            <span className="font-medium text-magenta-bright">
              {gmv[country.code]}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
