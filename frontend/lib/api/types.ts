/** 后端 DTO 形状（与 backend dto/*Dtos.Response 对齐）。仅本层内部用，页面用适配后的前端类型。 */

export interface ProductDto {
  id: string;
  supplierId: string | null;
  title: string;
  industry: string | null;
  countryCode: string | null;
  priceRange: string | null;
  moq: string | null;
  hasVideo: boolean;
  cover: string | null;
  specs: Record<string, string> | null;
  priceTiers: { minQty: number; price: string }[] | null;
  status: string | null;
  createdAt: string | null;
}

export interface SupplierDto {
  id: string;
  userId: string | null;
  name: string;
  countryCode: string | null;
  verified: boolean;
  rating: number | null;
  since: number | null;
  industries: string[] | null;
  banner: string | null;
  intro: string | null;
}

export interface SupplierDetailDto {
  supplier: SupplierDto;
  products: ProductDto[];
  videos: VideoDto[];
}

export interface VideoDto {
  id: string;
  supplierId: string | null;
  productId: string | null;
  title: string;
  industry: string | null;
  countryCode: string | null;
  category: string | null;
  cover: string | null;
  src: string | null;
  likes: number;
  live: boolean;
  liveViewers: number | null;
}

export interface EventDto {
  id: string;
  title: string;
  city: string | null;
  countryCode: string | null;
  startDate: string | null;
  endDate: string | null;
  industry: string | null;
  status: string | null;
  lat: number | null;
  lng: number | null;
  organizer: string | null;
  venue: string | null;
  scale: string | null;
  intro: string | null;
  industries: string[] | null;
  agenda: { date: string; time: string; topic: string }[] | null;
  cover: string | null;
}

export interface ArticleDto {
  id: string;
  category: string | null;
  title: string;
  summary: string | null;
  body: { type: string; text?: string; items?: string[] }[] | null;
  date: string | null;
  top: boolean;
  hot: boolean;
  cover: string | null;
}

export interface UserDto {
  id: string;
  email: string;
  name: string | null;
  role: string | null; // ADMIN / SELLER / BUYER
  countryCode: string | null;
  companyName: string | null;
  status: string | null;
}

export interface AuthResponseDto {
  token: string;
  user: UserDto;
}

export interface InquiryDto {
  id: string;
  buyerId: string | null;
  supplierId: string | null;
  productId: string | null;
  buyerCountry: string | null;
  qty: string | null;
  targetPrice: string | null;
  message: string | null;
  status: string | null; // PENDING / REPLIED / CONVERTED / CLOSED
  createdAt: string | null;
}

export interface OrderFlowStepDto {
  flowType: string;
  stepKey: string;
  label: string;
  status: string;
  time: string | null;
  sortOrder: number;
}

export interface OrderDto {
  id: string;
  buyerId: string | null;
  supplierId: string | null;
  productId: string | null;
  inquiryId: string | null;
  title: string;
  amount: string | null;
  qty: string | null;
  buyerCountry: string | null;
  stage: string | null; // INQUIRY..COMPLETED
  flows: OrderFlowStepDto[] | null;
  createdAt: string | null;
}

export interface NotificationDto {
  id: string;
  userId: string | null;
  category: string | null; // ANNOUNCEMENT/POLICY/TRADE/EVENT/AUDIT/ACTIVITY
  title: string;
  link: string | null;
  time: string | null; // LocalDate
  read: boolean;
}

// ===== 管理端 §4.10 =====

export interface AdminStatsDto {
  totalUsers: number;
  totalSuppliers: number;
  totalProducts: number;
  totalVideos: number;
  totalOrders: number;
  totalInquiries: number;
  totalEvents: number;
  totalArticles: number;
  suppliersByCountry: Record<string, number>;
  ordersByStage: Record<string, number>;
}

export interface UserDetailDto {
  user: UserDto;
  products: ProductDto[];
  orders: OrderDto[];
  inquiries: InquiryDto[];
}
