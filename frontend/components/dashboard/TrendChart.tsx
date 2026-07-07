"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { EChart } from "./EChart";
import { CHART, areaGradient } from "./echarts";
import { monthlyTrend } from "@/lib/dashboard";

/** 右1：交易额趋势（近12月 line + 面积渐变，墨绿线金调面积）。 */
export function TrendChart() {
  const t = useTranslations("dash");

  const option = React.useMemo(() => {
    const { months, values } = monthlyTrend();
    return {
      grid: { left: 36, right: 16, top: 24, bottom: 24 },
      tooltip: {
        trigger: "axis",
        valueFormatter: (v: number) => `${v} ${t("trendUnit")}`,
      },
      xAxis: {
        type: "category",
        data: months.map((m) => `${m}`),
        boundaryGap: false,
        axisLabel: { color: CHART.axis, fontSize: 10 },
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
          type: "line",
          data: values,
          smooth: true,
          symbol: "circle",
          symbolSize: 5,
          lineStyle: { color: CHART.magenta, width: 2.5 },
          itemStyle: { color: CHART.gold },
          areaStyle: {
            color: areaGradient("rgba(85,199,181,0.28)", "rgba(216,180,95,0.03)"),
          },
        },
      ],
    };
  }, [t]);

  return <EChart option={option} height={200} />;
}
