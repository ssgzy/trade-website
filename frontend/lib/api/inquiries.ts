import type { Inquiry, Order } from "@/lib/types";
import { toInquiry, toOrder } from "./adapters";
import { apiGet, apiPost, apiPut, type PageResponse } from "./http";
import type { InquiryDto, OrderDto } from "./types";

export interface CreateInquiryPayload {
  buyerId: string; // 后端按 token 强制为当前买家；DTO 校验要求非空，传当前用户 id
  supplierId: string;
  productId?: string;
  buyerCountry?: string;
  qty: string;
  targetPrice?: string;
  message?: string;
}

/** 买家发询盘（带 token；后端按角色限定）。 */
export async function createInquiry(payload: CreateInquiryPayload): Promise<Inquiry> {
  const dto = await apiPost<InquiryDto>("/api/inquiries", payload);
  return toInquiry(dto, true);
}

/**
 * 我的询盘（后端按 token 角色自动 scope：买家→自己发的；卖家→收到的）。
 * @param fromBuyer 标记当前视角（买家列表 true / 卖家收到 false），用于前端展示
 */
export async function listInquiries(fromBuyer: boolean): Promise<Inquiry[]> {
  const page = await apiGet<PageResponse<InquiryDto>>("/api/inquiries", { size: 500 });
  return page.content.map((d) => toInquiry(d, fromBuyer));
}

/** 卖家回复询盘（PUT；默认置 REPLIED）。 */
export async function replyInquiry(id: string): Promise<Inquiry> {
  const dto = await apiPut<InquiryDto>(`/api/inquiries/${id}`, { status: "REPLIED" });
  return toInquiry(dto, false);
}

/** 询盘转订单（POST），返回新订单。 */
export async function convertInquiry(id: string): Promise<Order> {
  const dto = await apiPost<OrderDto>(`/api/inquiries/${id}/convert`);
  return toOrder(dto);
}
