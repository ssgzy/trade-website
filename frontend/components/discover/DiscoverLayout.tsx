"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Upload } from "lucide-react";
import { FeedTabs } from "./FeedTabs";
import { VideoFeed } from "./VideoFeed";
import { InquiryDrawer } from "./InquiryDrawer";
import { useAppStore } from "@/lib/store";
import { type FeedTab } from "./categories";
import type { Video } from "@/lib/types";

/**
 * /discover 主壳：锁深色（force-dark），整页高度 = 视口 - Header，
 * 内部 feed 接管滚动。顶部悬浮 FeedTabs；卖家额外「上传我的工厂视频」入口。
 * 视频数据由服务端页面传入（接 API）。
 */
export function DiscoverLayout({ videos }: { videos: Video[] }) {
  const t = useTranslations("discover");
  const role = useAppStore((s) => s.role);
  const [tab, setTab] = React.useState<FeedTab>("recommend");
  const [inquiry, setInquiry] = React.useState<Video | null>(null);
  const [open, setOpen] = React.useState(false);

  const openInquiry = (video: Video) => {
    setInquiry(video);
    setOpen(true);
  };

  return (
    <div className="force-dark relative h-[calc(100dvh-3.5rem)] overflow-hidden bg-base text-fg sm:h-[calc(100dvh-4rem)]">
      {/* 顶部悬浮栏 */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex items-center justify-center px-4">
        <div className="pointer-events-auto">
          <FeedTabs value={tab} onChange={setTab} />
        </div>
        {role === "supply" && (
          <Link
            href="/join"
            className="pointer-events-auto absolute right-4 inline-flex items-center gap-1.5 rounded-pill bg-cta px-3.5 py-2 text-sm font-medium text-white hover:bg-magenta"
          >
            <Upload className="size-4" />
            <span className="hidden sm:inline">{t("uploadCta")}</span>
          </Link>
        )}
      </div>

      {/* 主体 feed */}
      <div className="h-full">
        <VideoFeed
          videos={videos}
          activeTab={tab}
          onTabChange={setTab}
          onInquiry={openInquiry}
        />
      </div>

      <InquiryDrawer video={inquiry} open={open} onOpenChange={setOpen} />
    </div>
  );
}
