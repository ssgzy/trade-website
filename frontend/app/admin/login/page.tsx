"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { ApiError, adminLogin } from "@/lib/api";

/** 管理员登录（admin/admin）。成功（role=ADMIN）→ /admin。 */
export default function AdminLoginPage() {
  const router = useRouter();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const [email, setEmail] = React.useState("admin");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await adminLogin(email, password);
      setCurrentUser(user);
      router.replace("/admin");
    } catch (err) {
      // 403=非管理员账号；401=账号或密码错误
      setError(
        err instanceof ApiError && err.code === 403
          ? "该账号不是管理员"
          : "管理员账号或密码错误",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="force-dark flex min-h-screen items-center justify-center bg-base px-4 text-fg">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-lg border border-border bg-surface p-6"
      >
        <div className="mb-5 flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-full bg-cta/20 text-magenta-bright">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold">管理后台登录</h1>
            <p className="text-xs text-fg-muted">仅超级管理员可访问</p>
          </div>
        </div>
        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">账号</span>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">密码</span>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        </div>
        {error && <p className="mt-3 text-sm text-magenta-bright">{error}</p>}
        <Button type="submit" size="md" className="mt-4 w-full" disabled={busy}>
          {busy ? "登录中…" : "登录"}
        </Button>
        {/* 演示：admin / admin（上线务必改强密码） */}
        <p className="mt-3 text-center text-xs text-fg-faint">演示账号：admin / admin</p>
      </form>
    </div>
  );
}
