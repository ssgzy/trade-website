"use client";

import * as React from "react";
import { EChart } from "./EChart";
import { CHART } from "./echarts";
import { industryShare } from "@/lib/dashboard";

const PALETTE = [
  CHART.magenta,
  CHART.gold,
  "#2F7B70",
  "#9A7A38",
  CHART.third,
  "#586963",
];

/** 左2：行业分布环形/玫瑰图。 */
export function IndustryChart() {
  const option = React.useMemo(() => {
    const data = industryShare();
    return {
      tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
      legend: {
        type: "scroll",
        bottom: 0,
        textStyle: { color: CHART.text, fontSize: 10 },
        itemWidth: 10,
        itemHeight: 10,
      },
      color: PALETTE,
      series: [
        {
          type: "pie",
          radius: ["38%", "66%"],
          center: ["50%", "42%"],
          roseType: "radius",
          itemStyle: { borderColor: "rgba(0,0,0,0.4)", borderWidth: 1 },
          label: { color: CHART.text, fontSize: 10 },
          labelLine: { length: 6, length2: 6 },
          data: data.map((d) => ({ name: d.name, value: d.value })),
        },
      ],
    };
  }, []);

  return <EChart option={option} height={220} />;
}
