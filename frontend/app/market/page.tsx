import { MarketBrowser } from "@/components/market/MarketBrowser";
import { listProducts, listSuppliers } from "@/lib/api";

export const metadata = { title: "供应市场" };
export const dynamic = "force-dynamic";

// 供应市场：商品/供应商目录（搜索 + 多维筛选 + 网格）。数据来自后端，客户端继续本地筛选/排序。
export default async function MarketPage() {
  const [products, suppliers] = await Promise.all([listProducts(), listSuppliers()]);
  return <MarketBrowser products={products} suppliers={suppliers} />;
}
