"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { useCountUp } from "@/lib/hooks/useCountUp";
import { KPI, formatCNY } from "@/lib/dashboard";
import type { Locale } from "@/lib/types";

const LOCALE_TAG: Record<Locale, string> = {
  zh: "zh-CN",
  ru: "ru-RU",
  en: "en-US",
};

/** 顶部标题 + 实时时钟 + 4 KPI 带。 */
export function DashTopbar() {
  const t = useTranslations("dash");
  const locale = useLocale() as Locale;

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="hidden w-28 sm:block" />
        <h1 className="flex-1 text-center text-base font-bold tracking-tight text-fg sm:text-lg">
          <span className="text-accent">◆</span> {t("title")}{" "}
          <span className="text-accent">◆</span>
        </h1>
        <Clock tag={LOCALE_TAG[locale]} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <RealtimeKpi label={t("kpi.realtime")} />
        <CountKpi
          label={t("kpi.monthly")}
          target={KPI.monthlyTotal}
          format={formatCNY}
        />
        <CountKpi
          label={t("kpi.completion")}
          target={KPI.completion}
          format={(v) => `${v}%`}
        />
        <CountKpi
          label={t("kpi.countries")}
          target={KPI.countries}
          format={(v) => `${v}`}
        />
      </div>
    </div>
  );
}

function KpiShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-2.5 text-center shadow-[0_10px_30px_rgba(0,0,0,0.16)]">
      <div className="flex items-center justify-center gap-1">
        {children}
        <TrendingUp className="size-3.5 text-accent" />
      </div>
      <p className="mt-1 truncate text-[11px] text-fg-muted">{label}</p>
    </div>
  );
}

function CountKpi({
  label,
  target,
  format,
}: {
  label: string;
  target: number;
  format: (v: number) => string;
}) {
  const [ref, v] = useCountUp(target);
  return (
    <KpiShell label={label}>
      <span ref={ref} className="stat-number text-lg font-bold sm:text-xl">
        {format(v)}
      </span>
    </KpiShell>
  );
}

function RealtimeKpi({ label }: { label: string }) {
  const reduced = useReducedMotion();
  const [val, setVal] = React.useState(KPI.realtimeStart);

  React.useEffect(() => {
    if (reduced) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () =>
      setVal((v) => v + Math.floor(Math.random() * 25000) + 5000);
    const start = () => {
      id = setInterval(tick, 3000);
    };
    const stop = () => clearInterval(id);
    const onVis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  return (
    <KpiShell label={label}>
      <span className="stat-number text-lg font-bold tabular-nums sm:text-xl">
        {formatCNY(val)}
      </span>
    </KpiShell>
  );
}

function Clock({ tag }: { tag: string }) {
  const reduced = useReducedMotion();
  const [time, setTime] = React.useState("");

  React.useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString(tag, { hour12: false });
    setTime(fmt());
    if (reduced) return;
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, [tag, reduced]);

  return (
    <span className="w-28 text-right text-sm tabular-nums text-fg-muted">
      {time}
    </span>
  );
}
