import type { Notification } from "@/lib/types";
import { toNotification } from "./adapters";
import { apiGet, apiPost, type PageResponse } from "./http";
import type { NotificationDto } from "./types";

/** 我的通知（含全员公告）。需登录（仅在已登录时调用）。 */
export async function listNotifications(): Promise<Notification[]> {
  const page = await apiGet<PageResponse<NotificationDto>>("/api/notifications", { size: 200 });
  return page.content.map(toNotification);
}

/** 标记一条已读。 */
export async function markNotificationRead(id: string): Promise<void> {
  await apiPost<NotificationDto>(`/api/notifications/${id}/read`);
}

/** 全部已读（后端 read-all 要求 userId 参数；非 admin 服务端强制当前用户）。 */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  await apiPost<unknown>(`/api/notifications/read-all?userId=${encodeURIComponent(userId)}`);
}
