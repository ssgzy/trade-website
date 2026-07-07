"use client";

import { useTranslations, useLocale } from "next-intl";
import { Check } from "lucide-react";
import { countries, localizedName } from "@/lib/countries";
import { INDUSTRIES } from "@/lib/catalog";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface MarketFilter {
  countries: string[];
  industries: string[];
  verifiedOnly: boolean;
  hasVideo: boolean;
  moqMax: number | null;
}

export const EMPTY_FILTER: MarketFilter = {
  countries: [],
  industries: [],
  verifiedOnly: false,
  hasVideo: false,
  moqMax: null,
};

const MOQ_OPTIONS: { label: string; value: number | null }[] = [
  { label: "any", value: null },
  { label: "100", value: 100 },
  { label: "1000", value: 1000 },
  { label: "5000", value: 5000 },
  { label: "20000", value: 20000 },
];

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

/** 多维筛选控件体（桌面内联 / 移动 Sheet 内复用同一份）。受控。 */
export function FilterSidebar({
  filter,
  onChange,
}: {
  filter: MarketFilter;
  onChange: (f: MarketFilter) => void;
}) {
  const t = useTranslations("market.filters");
  const locale = useLocale() as Locale;

  // 只展示有商品覆盖的国家，避免空筛选
  const productCountries = ["CN", "KZ", "RU", "AE", "TR", "VN"];
  const countryList = countries.filter((c) =>
    productCountries.includes(c.code),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-fg">{t("title")}</h2>
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTER)}
          className="text-xs text-link hover:text-magenta-bright"
        >
          {t("reset")}
        </button>
      </div>

      {/* 国家 */}
      <Section title={t("country")}>
        <div className="flex flex-wrap gap-1.5">
          {countryList.map((c) => (
            <Chip
              key={c.code}
              active={filter.countries.includes(c.code)}
              onClick={() =>
                onChange({
                  ...filter,
                  countries: toggle(filter.countries, c.code),
                })
              }
            >
              {c.flag} {localizedName(c, locale)}
            </Chip>
          ))}
        </div>
      </Section>

      {/* 行业 */}
      <Section title={t("industry")}>
        <div className="flex flex-wrap gap-1.5">
          {INDUSTRIES.map((ind) => (
            <Chip
              key={ind}
              active={filter.industries.includes(ind)}
              onClick={() =>
                onChange({
                  ...filter,
                  industries: toggle(filter.industries, ind),
                })
              }
            >
              {ind}
            </Chip>
          ))}
        </div>
      </Section>

      {/* 开关 */}
      <Section title="">
        <CheckRow
          label={t("verified")}
          checked={filter.verifiedOnly}
          onClick={() =>
            onChange({ ...filter, verifiedOnly: !filter.verifiedOnly })
          }
        />
        <CheckRow
          label={t("hasVideo")}
          checked={filter.hasVideo}
          onClick={() => onChange({ ...filter, hasVideo: !filter.hasVideo })}
        />
      </Section>

      {/* MOQ */}
      <Section title={t("moq")}>
        <div className="flex flex-wrap gap-1.5">
          {MOQ_OPTIONS.map((o) => (
            <Chip
              key={o.label}
              active={filter.moqMax === o.value}
              onClick={() => onChange({ ...filter, moqMax: o.value })}
            >
              {o.value === null ? t("moqAny") : t("moqUnder", { n: o.value })}
            </Chip>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      {title && (
        <p className="text-xs font-medium uppercase tracking-wide text-fg-faint">
          {title}
        </p>
      )}
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-pill border px-2.5 py-1 text-xs transition-colors",
        active
          ? "border-cta bg-cta/15 text-fg"
          : "border-border text-fg-muted hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

function CheckRow({
  label,
  checked,
  onClick,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className="flex w-full items-center gap-2 py-1 text-sm text-fg"
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded border",
          checked ? "border-cta bg-cta text-white" : "border-border",
        )}
      >
        {checked && <Check className="size-3" />}
      </span>
      {label}
    </button>
  );
}
