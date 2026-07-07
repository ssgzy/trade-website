/**
 * 前端请求层（接阶段1/2 后端）。页面/组件从这里取数，返回的是适配后的现有前端类型。
 * 批次1：公开浏览类（products/suppliers/videos/events/articles）。
 * 批次2：auth（真实登录）+ inquiries/orders（写入/我的）。批次3 再补 notifications/register。
 *
 * 注：平台聚合 stats（首页数字带 / 数据大屏头部卡）暂仍走本地 mock 常量——
 * 后端无公开 stats 端点（§4.10 stats 为 👑 管理端），且真实灌库计数偏小，
 * 保留 mock 展示数字以不改 UI 观感；如需真实聚合可后续加公开 /api/stats。
 */
export { ApiError, type PageResponse } from "./http";
export { getToken, setToken, clearToken } from "./token";
export * from "./products";
export * from "./suppliers";
export * from "./videos";
export * from "./events";
export * from "./articles";
export * from "./auth";
export * from "./inquiries";
export * from "./orders";
export * from "./notifications";
export * as admin from "./admin";
export type {
  AdminStatsDto,
  ArticleDto,
  EventDto,
  InquiryDto,
  OrderDto,
  ProductDto,
  SupplierDto,
  UserDetailDto,
  UserDto,
  VideoDto,
} from "./types";
