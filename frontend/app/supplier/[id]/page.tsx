import { notFound } from "next/navigation";
import { SupplierProfile } from "@/components/market/SupplierProfile";
import { ApiError, getSupplierDetail } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const { supplier } = await getSupplierDetail(id);
    return { title: supplier.name };
  } catch {
    return { title: "供应商" };
  }
}

export default async function SupplierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let detail;
  try {
    detail = await getSupplierDetail(id);
  } catch (e) {
    if (e instanceof ApiError && e.code === 404) notFound();
    throw e;
  }

  return (
    <SupplierProfile
      supplier={detail.supplier}
      factoryVideos={detail.videos}
      products={detail.products}
    />
  );
}
