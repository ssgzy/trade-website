"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { EChart } from "./EChart";
import { CHART } from "./echarts";
import { regionRadar } from "@/lib/dashboard";

/** 右2：大区销售完成雷达（维度=各区域，三系列）。 */
export function RegionRadarChart() {
  const tR = useTranslations("regions");
  const tD = useTranslations("dash.radar");

  const option = React.useMemo(() => {
    const { indicators, gmv, completion, target } = regionRadar();
    return {
      tooltip: { trigger: "item" },
      legend: {
        bottom: 0,
        textStyle: { color: CHART.text, fontSize: 10 },
        itemWidth: 10,
        itemHeight: 10,
      },
      radar: {
        indicator: indicators.map((i) => ({ name: tR(i.key), max: i.max })),
        center: ["50%", "46%"],
        radius: "62%",
        axisName: { color: CHART.text, fontSize: 9 },
        splitLine: { lineStyle: { color: CHART.split } },
        splitArea: { areaStyle: { color: ["transparent"] } },
        axisLine: { lineStyle: { color: CHART.split } },
      },
      color: [CHART.magenta, CHART.gold, CHART.third],
      series: [
        {
          type: "radar",
          data: [
            {
              value: gmv,
              name: tD("gmv"),
              areaStyle: { color: "rgba(85,199,181,0.18)" },
            },
            { value: completion, name: tD("completion") },
            { value: target, name: tD("target") },
          ],
        },
      ],
    };
  }, [tR, tD]);

  return <EChart option={option} height={230} />;
}
