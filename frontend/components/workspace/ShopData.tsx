"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { EChart } from "@/components/dashboard/EChart";
import { CHART, areaGradient } from "@/components/dashboard/echarts";

/** 卖家店铺数据：播放量趋势 / 询盘转化 / 订单趋势（复用 dashboard 的 EChart，不重复打包 echarts）。 */
export function ShopData() {
  const t = useTranslations("workspace.shop");

  const plays = React.useMemo(
    () => ({
      grid: { left: 36, right: 12, top: 16, bottom: 24 },
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        data: Array.from({ length: 8 }, (_, i) => `W${i + 1}`),
        axisLabel: { color: CHART.axis, fontSize: 10 },
        axisLine: { lineStyle: { color: CHART.split } },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: CHART.axis, fontSize: 10 },
        splitLine: { lineStyle: { color: CHART.split } },
      },
      series: [
        {
          type: "line",
          smooth: true,
          data: [820, 1040, 980, 1320, 1500, 1680, 1610, 1920],
          lineStyle: { color: CHART.magenta, width: 2.5 },
          itemStyle: { color: CHART.gold },
          areaStyle: { color: areaGradient("rgba(85,199,181,0.24)") },
        },
      ],
    }),
    [],
  );

  const conversion = React.useMemo(
    () => ({
      tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
      color: [CHART.magenta, CHART.gold, CHART.third],
      series: [
        {
          type: "pie",
          radius: ["40%", "68%"],
          center: ["50%", "48%"],
          label: { color: CHART.text, fontSize: 10 },
          data: [
            { name: "询盘", value: 120 },
            { name: "报价", value: 64 },
            { name: "成单", value: 28 },
          ],
        },
      ],
    }),
    [],
  );

  const orders = React.useMemo(
    () => ({
      grid: { left: 30, right: 12, top: 16, bottom: 24 },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      xAxis: {
        type: "category",
        data: ["1月", "2月", "3月", "4月", "5月"],
        axisLabel: { color: CHART.axis, fontSize: 10 },
        axisLine: { lineStyle: { color: CHART.split } },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: CHART.axis, fontSize: 10 },
        splitLine: { lineStyle: { color: CHART.split } },
      },
      series: [
        {
          type: "bar",
          barWidth: "52%",
          data: [3, 5, 4, 7, 9],
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 1,
              x2: 0,
              y2: 0,
              colorStops: [
                { offset: 0, color: CHART.magenta },
                { offset: 1, color: CHART.gold },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
    }),
    [],
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title={t("plays")}>
        <EChart option={plays} height={180} />
      </Card>
      <Card title={t("conversion")}>
        <EChart option={conversion} height={180} />
      </Card>
      <Card title={t("orders")}>
        <EChart option={orders} height={180} />
      </Card>
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <span className="h-3.5 w-1 rounded-pill bg-accent" />
        {title}
      </h3>
      {children}
    </div>
  );
}
