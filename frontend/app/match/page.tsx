import { MatchClient } from "@/components/match/MatchClient";

export const metadata = { title: "智能匹配" };

// 智能匹配：自然语言「货找人」（买家）/「需求找货」（卖家）。跟随全局主题。
// ?q= 由 /market 的自然语言搜索带入并预填。
export default async function MatchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return <MatchClient initialQ={q} />;
}
