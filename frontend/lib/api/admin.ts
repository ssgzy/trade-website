/**
 * 管理端请求层（§4.10，仅 ADMIN）。内部后台工具：直接用**原始后端 DTO 形态**
 * （countryCode / 英文枚举 / status ON-OFF…），不经前台 adapters。
 * 列表真分页（page/size + 后端筛选参数）；写操作走既有资源端点，ADMIN token 越权放行。
 */
import { apiDelete, apiGet, apiPost, apiPut, type PageResponse } from "./http";
import type {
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

type Query = Record<string, string | number | boolean | null | undefined>;
type Body = Record<string, unknown>;

// ---------- 看板 / 用户 / 监管 ----------
export function getStats(): Promise<AdminStatsDto> {
  return apiGet<AdminStatsDto>("/api/admin/stats");
}

export function listUsers(q: Query = {}): Promise<PageResponse<UserDto>> {
  return apiGet<PageResponse<UserDto>>("/api/admin/users", { size: 20, ...q });
}
export function getUserDetail(id: string): Promise<UserDetailDto> {
  return apiGet<UserDetailDto>(`/api/admin/users/${id}`);
}
export function updateUserStatus(id: string, status: string): Promise<UserDto> {
  return apiPut<UserDto>(`/api/admin/users/${id}/status`, { status });
}
export function verifySupplier(id: string): Promise<SupplierDto> {
  return apiPost<SupplierDto>(`/api/admin/suppliers/${id}/verify`);
}
export function listAdminOrders(q: Query = {}): Promise<PageResponse<OrderDto>> {
  return apiGet<PageResponse<OrderDto>>("/api/admin/orders", { size: 20, ...q });
}
export function listAdminInquiries(q: Query = {}): Promise<PageResponse<InquiryDto>> {
  return apiGet<PageResponse<InquiryDto>>("/api/admin/inquiries", { size: 20, ...q });
}

// ---------- 商品 ----------
export function listProductsRaw(q: Query = {}): Promise<PageResponse<ProductDto>> {
  return apiGet<PageResponse<ProductDto>>("/api/products", { size: 20, ...q });
}
export function getProductRaw(id: string): Promise<ProductDto> {
  return apiGet<ProductDto>(`/api/products/${id}`);
}
export const createProduct = (b: Body) => apiPost<ProductDto>("/api/products", b);
export const updateProduct = (id: string, b: Body) => apiPut<ProductDto>(`/api/products/${id}`, b);
export const deleteProduct = (id: string) => apiDelete<void>(`/api/products/${id}`);

// ---------- 供应商 ----------
export function listSuppliersRaw(q: Query = {}): Promise<PageResponse<SupplierDto>> {
  return apiGet<PageResponse<SupplierDto>>("/api/suppliers", { size: 20, ...q });
}
export const updateSupplier = (id: string, b: Body) => apiPut<SupplierDto>(`/api/suppliers/${id}`, b);

// ---------- 视频 ----------
export function listVideosRaw(q: Query = {}): Promise<PageResponse<VideoDto>> {
  return apiGet<PageResponse<VideoDto>>("/api/videos", { size: 20, ...q });
}
export const createVideo = (b: Body) => apiPost<VideoDto>("/api/videos", b);
export const updateVideo = (id: string, b: Body) => apiPut<VideoDto>(`/api/videos/${id}`, b);
export const deleteVideo = (id: string) => apiDelete<void>(`/api/videos/${id}`);

// ---------- 展会 ----------
export function listEventsRaw(q: Query = {}): Promise<PageResponse<EventDto>> {
  return apiGet<PageResponse<EventDto>>("/api/events", { size: 20, ...q });
}
export const createEvent = (b: Body) => apiPost<EventDto>("/api/events", b);
export const updateEvent = (id: string, b: Body) => apiPut<EventDto>(`/api/events/${id}`, b);
export const deleteEvent = (id: string) => apiDelete<void>(`/api/events/${id}`);

// ---------- 资讯 ----------
export function listArticlesRaw(q: Query = {}): Promise<PageResponse<ArticleDto>> {
  return apiGet<PageResponse<ArticleDto>>("/api/articles", { size: 20, ...q });
}
export const createArticle = (b: Body) => apiPost<ArticleDto>("/api/articles", b);
export const updateArticle = (id: string, b: Body) => apiPut<ArticleDto>(`/api/articles/${id}`, b);
export const deleteArticle = (id: string) => apiDelete<void>(`/api/articles/${id}`);
