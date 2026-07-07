import type { Video } from "@/lib/types";

/** 顶部分类 Tab（i18n key: discover.tab.<key>）。recommend=全部。 */
export const FEED_TABS = [
  "recommend",
  "factory",
  "line",
  "test",
  "live",
] as const;

export type FeedTab = (typeof FEED_TABS)[number];

/** 按当前 Tab + 国家筛选过滤视频。 */
export function filterVideos(
  videos: Video[],
  tab: FeedTab,
  countryFilter: string | "all",
): Video[] {
  return videos.filter((v) => {
    if (countryFilter !== "all" && v.country !== countryFilter) return false;
    if (tab === "recommend") return true;
    if (tab === "live") return v.live === true;
    return v.category === tab;
  });
}
