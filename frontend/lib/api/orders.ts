import type { Order } from "@/lib/types";
import { toOrder } from "./adapters";
import { apiGet, apiPost, type PageResponse } from "./http";
import type { OrderDto } from "./types";

/** 我的订单（后端按 token 角色 scope：买家→自己的；卖家→自己供货的）。 */
export async function listOrders(): Promise<Order[]> {
  const page = await apiGet<PageResponse<OrderDto>>("/api/orders", { size: 500 });
  return page.content.map(toOrder);
}

/** 推进订单到下一阶段，返回更新后的订单（四流由 stage 派生，前端 buildFlows 自动刷新）。 */
export async function advanceOrder(id: string): Promise<Order> {
  const dto = await apiPost<OrderDto>(`/api/orders/${id}/advance`);
  return toOrder(dto);
}
