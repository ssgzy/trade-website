import type { DemoUser } from "@/lib/types";
import { toDemoUser } from "./adapters";
import { apiGet, apiPost, type PageResponse } from "./http";
import { setToken } from "./token";
import type { AuthResponseDto, SupplierDto, UserDto } from "./types";

/** 登录 → 存 token → 拉 /me（解析卖家 supplierId）→ 返回前端 DemoUser。
 *  silent：登录失败（401=账号密码错误）由调用方提示，不走全局「登录失效跳转」。 */
export async function login(email: string, password: string): Promise<DemoUser> {
  const res = await apiPost<AuthResponseDto>("/api/auth/login", { email, password }, { silent: true });
  setToken(res.token);
  return resolveUser(res.user);
}

/** 管理员登录（admin/admin）。 */
export async function adminLogin(email: string, password: string): Promise<DemoUser> {
  const res = await apiPost<AuthResponseDto>(
    "/api/auth/admin/login",
    { email, password },
    { silent: true },
  );
  setToken(res.token);
  return resolveUser(res.user);
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  role: "BUYER" | "SELLER";
  countryCode?: string;
  companyName?: string;
}

/** 注册（仅 BUYER/SELLER；卖家后端自动建档案）→ 返回 {token,user} → 存 token 自动登录。
 *  silent：邮箱已注册等错误由调用方提示。 */
export async function register(payload: RegisterPayload): Promise<DemoUser> {
  const res = await apiPost<AuthResponseDto>("/api/auth/register", payload, { silent: true });
  setToken(res.token);
  return resolveUser(res.user);
}

/** 当前用户（带 token）。会话恢复用 silent：失败由调用方清登录态，不走全局跳转。 */
export async function me(): Promise<DemoUser> {
  const user = await apiGet<UserDto>("/api/auth/me", undefined, { silent: true });
  return resolveUser(user);
}

/** 卖家补全其供应商档案 id（用于 workspace 我的商品/视频）。失败不阻塞登录。 */
async function resolveUser(user: UserDto): Promise<DemoUser> {
  let supplierId: string | undefined;
  if (user.role === "SELLER") {
    try {
      const page = await apiGet<PageResponse<SupplierDto>>("/api/suppliers", { size: 500 });
      supplierId = page.content.find((s) => s.userId === user.id)?.id;
    } catch {
      /* 忽略：找不到不阻塞登录 */
    }
  }
  return toDemoUser(user, supplierId);
}
