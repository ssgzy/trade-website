"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/common/Container";
import { NewsTabs, type NewsTab } from "./NewsTabs";
import { NewsList } from "./NewsList";
import { NewsAside } from "./NewsAside";
import { filterNews, getHot } from "@/lib/news";
import type { EventItem, NewsItem } from "@/lib/types";

/** /news 编排：分类 Tab + 两栏（左列表 / 右侧栏）。数据由服务端页面传入（接 API）。 */
export function NewsBrowser({
  news,
  events,
}: {
  news: NewsItem[];
  events: EventItem[];
}) {
  const t = useTranslations("news");
  const [tab, setTab] = React.useState<NewsTab>("all");
  const articles = React.useMemo(() => filterNews(tab, news), [tab, news]);
  const hot = React.useMemo(() => getHot(5, news), [news]);

  return (
    <Container className="py-8">
      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-2 text-fg-muted">{t("subtitle")}</p>
      </header>

      <div className="mt-6">
        <NewsTabs value={tab} onChange={setTab} />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <p className="mb-3 text-sm text-fg-muted">
            {t("resultCount", { n: articles.length })}
          </p>
          <NewsList articles={articles} />
        </div>
        <aside>
          <NewsAside hot={hot} events={events} />
        </aside>
      </div>
    </Container>
  );
}
