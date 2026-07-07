"use client";

import { useTranslations } from "next-intl";
import { NewsRow } from "./NewsRow";
import { EmptyState } from "@/components/market/EmptyState";
import type { NewsItem } from "@/lib/types";

/** 文章列表 + 空态。 */
export function NewsList({ articles }: { articles: NewsItem[] }) {
  const t = useTranslations("news.empty");
  if (articles.length === 0) {
    return <EmptyState title={t("title")} desc={t("desc")} />;
  }
  return (
    <div className="space-y-3">
      {articles.map((a) => (
        <NewsRow key={a.id} article={a} />
      ))}
    </div>
  );
}
