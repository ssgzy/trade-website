"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NewsCatBadge } from "./NewsCatBadge";
import type { NewsItem } from "@/lib/types";

/** 资讯行：分类 chip + 标题 + 摘要 line-clamp + 日期 + 置顶金徽标。整行进详情。 */
export function NewsRow({ article }: { article: NewsItem }) {
  const t = useTranslations("news.row");
  return (
    <Link
      href={`/news/${article.id}`}
      className="group block rounded-lg border border-border bg-surface p-4 transition-all hover:border-cta hover:shadow-glow"
    >
      <div className="flex items-center gap-2">
        <NewsCatBadge cat={article.cat} />
        {article.top && (
          <Badge variant="accent">
            <Pin className="size-3" />
            {t("top")}
          </Badge>
        )}
        <span className="ml-auto shrink-0 text-xs text-fg-faint">
          {article.date}
        </span>
      </div>
      <h3 className="mt-2 font-semibold text-fg group-hover:text-magenta-bright">
        {article.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-fg-muted">
        {article.summary}
      </p>
    </Link>
  );
}
