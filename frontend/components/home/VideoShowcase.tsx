"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { VideoCard } from "@/components/common/VideoCard";
import { videosWithMeta } from "@/lib/data";
import type { Supplier, Video } from "@/lib/types";

/** 短视频精选：横向滑动的 9:16 竖屏视频卡墙。数据可由首页传入（接 API），缺省回退 mock。 */
export function VideoShowcase({
  items: itemsProp,
}: {
  items?: { video: Video; supplier?: Supplier }[];
} = {}) {
  const t = useTranslations("home.video");
  const items = itemsProp ?? videosWithMeta();

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <Link
            href="/discover"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-link hover:text-magenta-bright"
          >
            {t("enter")}
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </Container>

      <Reveal>
        <div className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8">
          {items.map(({ video, supplier }) => (
            <VideoCard
              key={video.id}
              video={video}
              supplier={supplier}
              className="snap-start"
            />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
