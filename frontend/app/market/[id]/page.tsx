import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/market/ProductDetail";
import { ApiError, getProduct, getSupplierDetail, listProducts } from "@/lib/api";

// 数据来自数据库 → 动态渲染（不再预生成静态路径）
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const product = await getProduct(id);
    return { title: product.title };
  } catch {
    return { title: "商品详情" };
  }
}

export default async function MarketItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let product;
  try {
    product = await getProduct(id);
  } catch (e) {
    if (e instanceof ApiError && e.code === 404) notFound();
    throw e; // 其他错误交给 error.tsx
  }

  // 供应商详情（含其商品/视频）+ 同行业相似品
  const detail = await getSupplierDetail(product.supplierId).catch(() => null);
  const sameIndustry = await listProducts({ industry: product.industry }).catch(() => []);

  return (
    <ProductDetail
      product={product}
      supplier={detail?.supplier}
      relatedVideos={(detail?.videos ?? []).filter((v) => v.productId === product.id)}
      similar={sameIndustry.filter((p) => p.id !== product.id).slice(0, 4)}
    />
  );
}
