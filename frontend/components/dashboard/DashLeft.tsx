"use client";

import { useTranslations } from "next-intl";
import { DashCard } from "./DashCard";
import { TopCountriesChart } from "./TopCountriesChart";
import { IndustryChart } from "./IndustryChart";
import { RegionCoverageChart } from "./RegionCoverageChart";

/** 左数据栏：Top 国家 / 行业分布 / 区域覆盖。 */
export function DashLeft() {
  const t = useTranslations("dash.left");
  return (
    <>
      <DashCard title={t("topCountries")}>
        <TopCountriesChart />
      </DashCard>
      <DashCard title={t("industry")}>
        <IndustryChart />
      </DashCard>
      <DashCard title={t("regionCoverage")}>
        <RegionCoverageChart />
      </DashCard>
    </>
  );
}
