import { notFound } from "next/navigation";
import { ArticleView } from "@/components/news/ArticleView";
import { ApiError, getArticle, listArticles } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const article = await getArticle(id);
    return { title: article.title };
  } catch {
    return { title: "资讯详情" };
  }
}

export default async function NewsItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let article;
  try {
    article = await getArticle(id);
  } catch (e) {
    if (e instanceof ApiError && e.code === 404) notFound();
    throw e;
  }

  // 相关资讯：同分类优先，排除自身，取 3
  const all = await listArticles().catch(() => []);
  const sameCat = all.filter((a) => a.id !== article.id && a.cat === article.cat);
  const related = (sameCat.length >= 3 ? sameCat : all.filter((a) => a.id !== article.id)).slice(0, 3);

  return <ArticleView article={article} related={related} />;
}
