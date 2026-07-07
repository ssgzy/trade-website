import { TradeClient } from "@/components/trade/TradeClient";

export const metadata = { title: "交易与交付" };

// 交易与交付：单笔订单全链路（四流合一）。跟随全局主题。
// ?order= 由通知/工作台带入，选中对应订单。
export default async function TradePage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  return <TradeClient initialOrderId={order} />;
}
