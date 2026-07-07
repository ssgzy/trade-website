import type { Product, Supplier, Video } from "@/lib/types";
import { products, suppliers, videos } from "@/lib/data";
import { toProduct, toSupplier, toVideo } from "./adapters";
import { apiGet, type PageResponse } from "./http";
import type { SupplierDetailDto, SupplierDto } from "./types";

export async function listSuppliers(): Promise<Supplier[]> {
  try {
    const page = await apiGet<PageResponse<SupplierDto>>("/api/suppliers", { size: 500 });
    return page.content.map(toSupplier);
  } catch {
    return suppliers;
  }
}

export interface SupplierDetail {
  supplier: Supplier;
  products: Product[];
  videos: Video[];
}

/** 供应商详情（含其商品与视频）。 */
export async function getSupplierDetail(id: string): Promise<SupplierDetail> {
  try {
    const dto = await apiGet<SupplierDetailDto>(`/api/suppliers/${id}`);
    return {
      supplier: toSupplier(dto.supplier),
      products: dto.products.map(toProduct),
      videos: dto.videos.map(toVideo),
    };
  } catch {
    const supplier = suppliers.find((item) => item.id === id);
    if (!supplier) throw new Error("Supplier not found");
    return {
      supplier,
      products: products.filter((item) => item.supplierId === id),
      videos: videos.filter((item) => item.supplierId === id),
    };
  }
}
