"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/common/Container";
import { useAppStore } from "@/lib/store";
import { countries, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";

/**
 * 多国覆盖条：一行自动滚动(marquee)的国家 chip，hover 暂停。
 * 点击 chip 写入 countryFilter。reduced-motion 下静止（见 globals.css）。
 */
export function CountryStrip() {
  const t = useTranslations("home.countryStrip");
  const locale = useLocale() as Locale;
  const setCountryFilter = useAppStore((s) => s.setCountryFilter);

  // 按商户数取前 20，复制一份实现无缝滚动
  const list = [...countries]
    .sort((a, b) => b.merchants - a.merchants)
    .slice(0, 20);
  const loop = [...list, ...list];

  return (
    <section className="bg-base pt-10 pb-14 sm:pt-12 sm:pb-16">
      <Container>
        <p className="mb-7 text-center text-sm font-medium uppercase tracking-wider text-fg-faint">
          {t("title")}
        </p>
      </Container>

      <div
        className="group relative overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
        }}
      >
        <div className="marquee-track flex w-max gap-3">
          {loop.map((c, i) => (
            <button
              key={`${c.code}-${i}`}
              type="button"
              onClick={() => setCountryFilter(c.code)}
              className="inline-flex shrink-0 items-center gap-2 rounded-pill border border-border bg-surface px-3.5 py-1.5 text-sm text-fg-muted transition-colors hover:border-cta hover:text-fg"
            >
              <span className="text-base leading-none">{c.flag}</span>
              <span>{localizedName(c, locale)}</span>
            </button>
          ))}
        </div>
      </div>

      <Container>
        <div className="mx-auto mt-8 h-px max-w-3xl divider-gold" />
      </Container>
    </section>
  );
}
