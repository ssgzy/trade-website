import { API_BASE } from "./config";
import { clearToken, getToken } from "./token";

/** 后端统一响应体。 */
interface Envelope<T> {
  code: number;
  message: string;
  data: T;
}

/** 后端分页体。 */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

/** API 错误：携带后端 code 与 message。 */
export class ApiError extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

const isClient = typeof window !== "undefined";

interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  /** 静默：跳过客户端统一错误副作用（toast/401跳转），由调用方自行处理（如登录失败）。 */
  silent?: boolean;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const isAbsolute = /^https?:\/\//i.test(API_BASE);
  if (isAbsolute) {
    const url = new URL(API_BASE + path);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== null && v !== undefined && v !== "") url.searchParams.set(k, String(v));
      }
    }
    return url.toString();
  }
  // 同源相对基址（"" 或 /xxx）：new URL 不接受相对，手动拼 query
  let qs = "";
  if (query) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== null && v !== undefined && v !== "") sp.set(k, String(v));
    }
    qs = sp.toString();
  }
  return API_BASE + path + (qs ? `?${qs}` : "");
}

/** 客户端统一错误副作用：401 清登录态跳 /auth；403 提示无权限；其他 toast。 */
function handleClientError(err: ApiError): void {
  if (!isClient) return;
  // 动态引入 toast，保持本模块对服务端安全
  import("@/components/ui/toast")
    .then(({ toast }) => {
      if (err.code === 401) toast("登录已失效，请重新登录", "info");
      else if (err.code === 403) toast("无权限执行该操作", "info");
      else toast(err.message || "请求失败", "info");
    })
    .catch(() => {});
  if (err.code === 401) {
    clearToken();
    // 避免在 /auth 页反复跳转
    if (!window.location.pathname.startsWith("/auth")) {
      window.location.href = "/auth";
    }
  }
}

async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const fail = (err: ApiError): never => {
    if (!opts.silent) handleClientError(err);
    throw err;
  };

  let res: Response;
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
    });
  } catch {
    return fail(new ApiError(-1, "无法连接服务器"));
  }

  const json = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!json || typeof json.code !== "number") {
    return fail(new ApiError(res.status, `请求失败 (${res.status})`));
  }
  if (json.code !== 0) {
    return fail(new ApiError(json.code, json.message));
  }
  return json.data;
}

export function apiGet<T>(
  path: string,
  query?: RequestOptions["query"],
  opts?: { silent?: boolean },
): Promise<T> {
  return request<T>("GET", path, { query, silent: opts?.silent });
}
export function apiPost<T>(path: string, body?: unknown, opts?: { silent?: boolean }): Promise<T> {
  return request<T>("POST", path, { body, silent: opts?.silent });
}
export function apiPut<T>(path: string, body?: unknown, opts?: { silent?: boolean }): Promise<T> {
  return request<T>("PUT", path, { body, silent: opts?.silent });
}
export function apiDelete<T>(path: string, opts?: { silent?: boolean }): Promise<T> {
  return request<T>("DELETE", path, { silent: opts?.silent });
}
