"use client";

import * as React from "react";
import {
  Users,
  Store,
  Package,
  PlaySquare,
  ShoppingCart,
  MessageSquare,
  CalendarDays,
  Newspaper,
  type LucideIcon,
} from "lucide-react";
import { EChart } from "@/components/dashboard/EChart";
import { CHART, magentaToGold } from "@/components/dashboard/echarts";
import { admin, type AdminStatsDto } from "@/lib/api";
import { findCountry } from "@/lib/countries";

const STAGE_LABEL: Record<string, string> = {
  INQUIRY: "询盘",
  QUOTE: "报价",
  CONTRACT: "合同",
  SETTLEMENT: "结算",
  CONSOLIDATE: "集货",
  SHIPPING: "运输",
  CUSTOMS: "通关",
  INSURANCE: "保险",
  COMPLETED: "完成",
};

export function StatsBoard() {
  const [stats, setStats] = React.useState<AdminStatsDto | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    admin
      .getStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-surface" />
        ))}
      </div>
    );
  }
  if (!stats) return <p className="text-fg-muted">看板数据加载失败。</p>;

  const kpis: { label: string; value: number; icon: LucideIcon }[] = [
    { label: "用户", value: stats.totalUsers, icon: Users },
    { label: "供应商", value: stats.totalSuppliers, icon: Store },
    { label: "商品", value: stats.totalProducts, icon: Package },
    { label: "视频", value: stats.totalVideos, icon: PlaySquare },
    { label: "订单", value: stats.totalOrders, icon: ShoppingCart },
    { label: "询盘", value: stats.totalInquiries, icon: MessageSquare },
    { label: "展会", value: stats.totalEvents, icon: CalendarDays },
    { label: "资讯", value: stats.totalArticles, icon: Newspaper },
  ];

  // 供应商按国（条形）
  const byCountry = Object.entries(stats.suppliersByCountry ?? {}).sort((a, b) => a[1] - b[1]);
  const countryOption = {
    grid: { left: 90, right: 24, top: 8, bottom: 8 },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "value",
      axisLabel: { color: CHART.axis, fontSize: 10 },
      splitLine: { lineStyle: { color: CHART.split } },
      axisLine: { show: false },
    },
    yAxis: {
      type: "category",
      data: byCountry.map(([code]) => {
        const c = findCountry(code);
        return c ? `${c.flag} ${c.nameZh}` : code;
      }),
      axisLabel: { color: CHART.text, fontSize: 11 },
      axisLine: { lineStyle: { color: CHART.split } },
      axisTick: { show: false },
    },
    series: [
      {
        type: "bar",
        data: byCountry.map(([, n]) => n),
        barWidth: "58%",
        itemStyle: { color: magentaToGold(), borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: "right", color: CHART.text, fontSize: 10 },
      },
    ],
  };

  // 订单按阶段（饼）
  const byStage = Object.entries(stats.ordersByStage ?? {});
  const stageOption = {
    tooltip: { trigger: "item" },
    legend: { bottom: 0, textStyle: { color: CHART.text, fontSize: 10 } },
    series: [
      {
        type: "pie",
        radius: ["40%", "68%"],
        center: ["50%", "44%"],
        data: byStage.map(([stage, n], i) => ({
          name: STAGE_LABEL[stage] ?? stage,
          value: n,
          itemStyle: {
            color: i % 2 === 0 ? CHART.magenta : CHART.gold,
          },
        })),
        label: { color: CHART.text, fontSize: 10 },
      },
    ],
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-lg border border-border bg-surface p-4">
              <Icon className="size-5 text-accent" />
              <span className="mt-2 block text-2xl font-bold tabular-nums">{k.value}</span>
              <p className="mt-0.5 text-xs text-fg-muted">{k.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-semibold">供应商分布（按国）</h3>
          {byCountry.length ? (
            <EChart option={countryOption} height={Math.max(180, byCountry.length * 28)} />
          ) : (
            <p className="py-8 text-center text-sm text-fg-muted">暂无数据</p>
          )}
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-semibold">订单阶段分布</h3>
          {byStage.length ? (
            <EChart option={stageOption} height={240} />
          ) : (
            <p className="py-8 text-center text-sm text-fg-muted">暂无数据</p>
          )}
        </div>
      </div>
    </div>
  );
}
