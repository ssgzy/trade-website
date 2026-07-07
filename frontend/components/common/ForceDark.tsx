import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 锁深色容器：/discover、/dashboard 用。
 * force-dark 覆盖 CSS 变量为深色，并自绘 bg-base，
 * 因此无论全局主题是否为 light，此区域恒为深色。
 */
export function ForceDark({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("force-dark flex flex-1 flex-col bg-base text-fg", className)}>
      {children}
    </div>
  );
}
