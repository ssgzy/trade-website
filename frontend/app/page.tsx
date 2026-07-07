import { HeroSection } from "@/components/home/HeroSection";
import { CountryStrip } from "@/components/home/CountryStrip";
import { CoreCapabilities } from "@/components/home/CoreCapabilities";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { LiveStats } from "@/components/home/LiveStats";
import { UpcomingEvents } from "@/components/home/UpcomingEvents";
import { TrustSection } from "@/components/home/TrustSection";
import { NewsPreview } from "@/components/home/NewsPreview";
import { ClosingCTA } from "@/components/home/ClosingCTA";
import { listArticles, listEvents, listSuppliers, listVideos } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * 首页：纵向堆叠 9 个区块。数据来源换为后端（视频/展会/资讯）；
 * 数字带 LiveStats 仍用 mock 展示数字（无公开 stats 端点）。
 * 取数失败时各区块回退本地 mock，保证首页始终可渲染。
 */
export default async function HomePage() {
  const [videos, suppliers, events, news] = await Promise.all([
    listVideos().catch(() => null),
    listSuppliers().catch(() => null),
    listEvents().catch(() => null),
    listArticles().catch(() => null),
  ]);

  const supMap = new Map((suppliers ?? []).map((s) => [s.id, s]));
  const videoItems = videos
    ? videos.map((v) => ({ video: v, supplier: supMap.get(v.supplierId) }))
    : undefined;
  const eventItems = events
    ? [...events].sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3)
    : undefined;
  const newsItems = news
    ? [...news]
        .sort((a, b) => Number(!!b.top) - Number(!!a.top) || b.date.localeCompare(a.date))
        .slice(0, 3)
    : undefined;

  return (
    <>
      <HeroSection />
      <CountryStrip />
      <CoreCapabilities />
      <VideoShowcase items={videoItems} />
      <LiveStats />
      <UpcomingEvents events={eventItems} />
      <TrustSection />
      <NewsPreview items={newsItems} />
      <ClosingCTA />
    </>
  );
}
