"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { EChart } from "./EChart";
import { CHART } from "./echarts";
import { merchantsByRegion } from "@/lib/dashboard";

// 纵向渐变（底品红 → 顶金）
const VBAR = {
  type: "linear" as const,
  x: 0,
  y: 1,
  x2: 0,
  y2: 0,
  colorStops: [
    { offset: 0, color: CHART.magenta },
    { offset: 1, color: CHART.gold },
  ],
};

/** 左3：区域覆盖（按 region 商户数条形）。 */
export function RegionCoverageChart() {
  const t = useTranslations("regions");

  const option = React.useMemo(() => {
    const data = merchantsByRegion();
    return {
      grid: { left: 8, right: 16, top: 16, bottom: 28 },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      xAxis: {
        type: "category",
        data: data.map((d) => t(d.region)),
        axisLabel: {
          color: CHART.text,
          fontSize: 9,
          interval: 0,
          rotate: 28,
        },
        axisLine: { lineStyle: { color: CHART.split } },
        axisTick: { show: false },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: CHART.axis, fontSize: 10 },
        splitLine: { lineStyle: { color: CHART.split } },
      },
      series: [
        {
          type: "bar",
          data: data.map((d) => d.merchants),
          barWidth: "52%",
          itemStyle: { color: VBAR, borderRadius: [4, 4, 0, 0] },
        },
      ],
    };
  }, [t]);

  return <EChart option={option} height={210} />;
}
