"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Pin } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { Badge } from "@/components/ui/badge";
import { latestNews } from "@/lib/data";
import type { NewsItem } from "@/lib/types";

/** 公告/资讯预览：最新 3 条，置顶条加金色「置顶」徽标。数据可由首页传入（接 API），缺省回退 mock。 */
export function NewsPreview({ items: itemsProp }: { items?: NewsItem[] } = {}) {
  const t = useTranslations("home.news");
  const items = itemsProp ?? latestNews(3);

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
          <Link
            href="/news"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-link hover:text-magenta-bright"
          >
            {t("more")}
            <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        <div className="card-elev mt-12 divide-y divide-border overflow-hidden">
          {items.map((n, i) => (
            <Reveal key={n.id} delay={i * 0.06}>
              <Link
                href={`/news/${n.id}`}
                className="flex items-center gap-4 p-5 transition-colors hover:bg-subtle sm:p-6"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{n.cat}</Badge>
                  {n.top && (
                    <Badge variant="accent">
                      <Pin className="size-3" />
                      {t("top")}
                    </Badge>
                  )}
                </div>
                <p className="line-clamp-1 flex-1 text-sm font-medium sm:text-base">
                  {n.title}
                </p>
                <span className="shrink-0 text-xs text-fg-faint">{n.date}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
