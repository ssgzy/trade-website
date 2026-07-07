/**
 * 后端 API 基址（同域反代架构：线上 / → 前端、/api → 后端）。
 * 请求路径本身已带 /api 前缀（如 apiGet("/api/products")），故两端基址含义不同：
 *
 * - 浏览器（客户端取数/写操作）：用同源相对基址 ""，实际请求 /api/...，由反代转给后端。
 *   构建期 NEXT_PUBLIC_API_BASE_URL 决定（prod 设 "" = 同源；dev 缺省回退 localhost）。
 * - SSR（Next 容器内服务端取数）：容器内无反代，相对 /api 不可达，必须用容器网络可达的
 *   绝对地址（如 http://backend:8080）。运行期 INTERNAL_API_BASE_URL 决定（不 inline 到客户端包）。
 *
 * 开发期两端都回退 http://localhost:8080，行为不变。
 */
const isServer = typeof window === "undefined";

function resolveBase(): string {
  if (isServer) {
    return (
      process.env.INTERNAL_API_BASE_URL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:8080"
    );
  }
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
}

/** 基址：可能是绝对(http://...) 或同源相对("")。去掉末尾斜杠。 */
export const API_BASE = resolveBase().replace(/\/$/, "");

/** localStorage 中存 JWT 的键。 */
export const TOKEN_KEY = "eurasia-token";
