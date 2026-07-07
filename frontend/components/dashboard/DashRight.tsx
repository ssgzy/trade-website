"use client";

import { useTranslations } from "next-intl";
import { DashCard } from "./DashCard";
import { TrendChart } from "./TrendChart";
import { RegionRadarChart } from "./RegionRadarChart";
import { LiveDeals } from "./LiveDeals";

/** 右数据栏：交易额趋势 / 大区雷达 / 实时撮合。 */
export function DashRight() {
  const t = useTranslations("dash.right");
  return (
    <>
      <DashCard title={t("trend")}>
        <TrendChart />
      </DashCard>
      <DashCard title={t("radar")}>
        <RegionRadarChart />
      </DashCard>
      <DashCard title={t("liveDeals")}>
        <LiveDeals />
      </DashCard>
    </>
  );
}
