"use client";

import { usePathname } from "next/navigation";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";

/**
 * /admin 路由布局：登录页裸渲染；其余页面套守卫 + 后台外壳。
 * 前台 Header/Footer 在 /admin 路径已隐藏（见 components/layout）。
 */
export default function AdminRouteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return <>{children}</>;
  return (
    <AdminGuard>
      <AdminLayout>{children}</AdminLayout>
    </AdminGuard>
  );
}
