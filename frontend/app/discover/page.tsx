import { DiscoverLayout } from "@/components/discover/DiscoverLayout";
import { listVideos } from "@/lib/api";

export const metadata = { title: "发现" };
export const dynamic = "force-dynamic";

// 发现 / 短视频流：抖音式竖屏沉浸流。视频数据来自后端。
export default async function DiscoverPage() {
  const videos = await listVideos();
  return <DiscoverLayout videos={videos} />;
}
