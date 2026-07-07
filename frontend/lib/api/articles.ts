import type { NewsItem } from "@/lib/types";
import { news } from "@/lib/data";
import { toNews } from "./adapters";
import { apiGet, type PageResponse } from "./http";
import type { ArticleDto } from "./types";

export async function listArticles(): Promise<NewsItem[]> {
  try {
    const page = await apiGet<PageResponse<ArticleDto>>("/api/articles", { size: 500 });
    return page.content.map(toNews);
  } catch {
    return news;
  }
}

export async function getArticle(id: string): Promise<NewsItem> {
  try {
    const dto = await apiGet<ArticleDto>(`/api/articles/${id}`);
    return toNews(dto);
  } catch {
    const article = news.find((item) => item.id === id);
    if (!article) throw new Error("Article not found");
    return article;
  }
}
