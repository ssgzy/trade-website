"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { EChart } from "./EChart";
import { CHART, magentaToGold } from "./echarts";
import { topCountries } from "@/lib/dashboard";
import { findCountry, localizedName } from "@/lib/countries";
import type { Locale } from "@/lib/types";

/** 左1：商户数 TOP 国家横向条形（品红→金渐变）。 */
export function TopCountriesChart() {
  const locale = useLocale() as Locale;

  const option = React.useMemo(() => {
    const data = topCountries(8).reverse(); // reverse → 最大在顶部
    return {
      grid: { left: 78, right: 28, top: 6, bottom: 6 },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      xAxis: {
        type: "value",
        axisLabel: { color: CHART.axis, fontSize: 10 },
        splitLine: { lineStyle: { color: CHART.split } },
        axisLine: { show: false },
      },
      yAxis: {
        type: "category",
        data: data.map((d) => {
          const c = findCountry(d.code);
          return `${d.flag} ${c ? localizedName(c, locale) : d.code}`;
        }),
        axisLabel: { color: CHART.text, fontSize: 11 },
        axisLine: { lineStyle: { color: CHART.split } },
        axisTick: { show: false },
      },
      series: [
        {
          type: "bar",
          data: data.map((d) => d.merchants),
          barWidth: "58%",
          itemStyle: { color: magentaToGold(), borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            color: CHART.text,
            fontSize: 10,
          },
        },
      ],
    };
  }, [locale]);

  return <EChart option={option} height={210} />;
}
