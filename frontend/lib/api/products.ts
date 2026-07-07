import type { Product } from "@/lib/types";
import { products } from "@/lib/data";
import { toProduct } from "./adapters";
import { apiGet, type PageResponse } from "./http";
import type { ProductDto } from "./types";

export interface ProductListParams {
  country?: string;
  industry?: string;
  verified?: boolean;
  hasVideo?: boolean;
  q?: string;
}

/** 商品列表（适配为前端 Product[]）。批次1 量小，size 取大一次拉全，前端继续本地筛选/排序。 */
export async function listProducts(params: ProductListParams = {}): Promise<Product[]> {
  try {
    const page = await apiGet<PageResponse<ProductDto>>("/api/products", { ...params, size: 500 });
    return page.content.map(toProduct);
  } catch {
    return products.filter((product) => {
      if (params.country && product.country !== params.country) return false;
      if (params.industry && product.industry !== params.industry) return false;
      if (params.hasVideo !== undefined && product.hasVideo !== params.hasVideo) return false;
      if (params.q) {
        const q = params.q.toLowerCase();
        return product.title.toLowerCase().includes(q) || product.industry.toLowerCase().includes(q);
      }
      return true;
    });
  }
}

export async function getProduct(id: string): Promise<Product> {
  try {
    const dto = await apiGet<ProductDto>(`/api/products/${id}`);
    return toProduct(dto);
  } catch {
    const product = products.find((item) => item.id === id);
    if (!product) throw new Error("Product not found");
    return product;
  }
}
