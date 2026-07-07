"use client";

import { useTranslations } from "next-intl";
import { Container } from "@/components/common/Container";
import { useCountUp } from "@/lib/hooks/useCountUp";
import { stats } from "@/lib/data";

/** 单个滚动数字。 */
function StatNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const [ref, n] = useCountUp(value);
  return (
    <span ref={ref} className="stat-number text-3xl font-bold sm:text-4xl">
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * 实时数据带：亮色信任带（金色大数字为焦点）。
 * 4 个关键指标数字滚动（IntersectionObserver 触发一次，reduced-motion 显终值）。
 */
export function LiveStats() {
  const t = useTranslations("home.stats");

  const items = [
    { label: t("countries"), node: <StatNumber value={stats.countries} suffix="+" /> },
    { label: t("merchants"), node: <StatNumber value={stats.merchants} /> },
    { label: t("products"), node: <StatNumber value={stats.products} /> },
    // gmv 是字符串（如「¥10.2亿」），直接展示
    {
      label: t("gmv"),
      node: <span className="stat-number text-3xl font-bold sm:text-4xl">{stats.gmv}</span>,
    },
  ];

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-20">
      <Container>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
          {items.map((it) => (
            <div key={it.label} className="text-center">
              {it.node}
              <p className="mt-2.5 text-sm text-fg-muted">{it.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
