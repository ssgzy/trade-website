import { AuthView } from "@/components/auth/AuthView";

export const metadata = { title: "登录 / 注册" };

// 登录 / 注册（演示态，仅前端校验，不收集敏感信息）。跟随全局主题。
export default function AuthPage() {
  return <AuthView />;
}
