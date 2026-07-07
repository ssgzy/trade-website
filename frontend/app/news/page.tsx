import { NewsBrowser } from "@/components/news/NewsBrowser";
import { listArticles, listEvents } from "@/lib/api";

export const metadata = { title: "资讯" };
export const dynamic = "force-dynamic";

// 公告资讯列表。数据来自后端；右侧栏近期展会取最近 2 场。
export default async function NewsPage() {
  const [news, allEvents] = await Promise.all([listArticles(), listEvents().catch(() => [])]);
  const events = [...allEvents].sort((a, b) => a.start.localeCompare(b.start)).slice(0, 2);
  return <NewsBrowser news={news} events={events} />;
}
