import { news } from "./data";
import type { NewsItem, NewsCategory } from "./types";

export { news };

export const NEWS_CATEGORIES: NewsCategory[] = ["公告", "政策", "资讯", "活动"];

export function getArticle(id: string): NewsItem | undefined {
  return news.find((a) => a.id === id);
}

/** 排序：置顶在前，其余按日期降序。 */
export function sortNews(list: NewsItem[]): NewsItem[] {
  return [...list].sort((a, b) => {
    if (!!a.top !== !!b.top) return a.top ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
}

/** 按分类过滤（"all" 或具体 cat）。默认作用于 mock；传 source 可作用于 API 数据。 */
export function filterNews(cat: NewsCategory | "all", source: NewsItem[] = news): NewsItem[] {
  const list = cat === "all" ? source : source.filter((a) => a.cat === cat);
  return sortNews(list);
}

/** 相关文章：同分类、排除自身。 */
export function getRelated(article: NewsItem, n = 3): NewsItem[] {
  return sortNews(
    news.filter((a) => a.id !== article.id && a.cat === article.cat),
  ).slice(0, n);
}

/** 热门/最新：标记 hot 优先，其次按日期降序。默认作用于 mock；传 source 可作用于 API 数据。 */
export function getHot(n = 5, source: NewsItem[] = news): NewsItem[] {
  return [...source]
    .sort((a, b) => {
      if (!!a.hot !== !!b.hot) return a.hot ? -1 : 1;
      return b.date.localeCompare(a.date);
    })
    .slice(0, n);
}
