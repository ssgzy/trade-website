"use client";

import * as React from "react";
import { Ban, CheckCircle2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { ResourceToolbar } from "./ResourceToolbar";
import { ConfirmDialog } from "./ConfirmDialog";
import { SelectField } from "./fields";
import { useAppStore } from "@/lib/store";
import { admin, type UserDetailDto, type UserDto } from "@/lib/api";

const ROLE_LABEL: Record<string, string> = { ADMIN: "管理员", SELLER: "卖家", BUYER: "买家" };
const STATUS_LABEL: Record<string, string> = { ACTIVE: "正常", PENDING: "待审", DISABLED: "禁用" };

export function UsersAdmin() {
  const me = useAppStore((s) => s.currentUser);
  const [rows, setRows] = React.useState<UserDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [role, setRole] = React.useState("");
  const [status, setStatus] = React.useState("");

  const [pending, setPending] = React.useState<{ id: string; status: string; label: string } | null>(null);
  const [detail, setDetail] = React.useState<UserDetailDto | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  const reload = React.useCallback(() => {
    setLoading(true);
    admin
      .listUsers({ page, role: role || undefined, status: status || undefined })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page, role, status]);

  React.useEffect(() => reload(), [reload]);

  const applyStatus = async () => {
    if (!pending) return;
    try {
      await admin.updateUserStatus(pending.id, pending.status);
      toast("已更新状态", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const openDetail = async (id: string) => {
    setDetail(null);
    setDetailOpen(true);
    try {
      setDetail(await admin.getUserDetail(id));
    } catch {
      setDetailOpen(false);
    }
  };

  const columns: Column<UserDto>[] = [
    { header: "邮箱", cell: (r) => <span className="font-medium">{r.email}</span> },
    { header: "姓名", cell: (r) => r.name ?? "—" },
    { header: "角色", cell: (r) => <Badge variant="outline">{ROLE_LABEL[r.role ?? ""] ?? r.role}</Badge> },
    { header: "国家", cell: (r) => r.countryCode ?? "—" },
    { header: "企业", cell: (r) => <span className="text-fg-muted">{r.companyName ?? "—"}</span> },
    {
      header: "状态",
      cell: (r) => (
        <Badge variant={r.status === "ACTIVE" ? "accent" : r.status === "DISABLED" ? "magenta" : "outline"}>
          {STATUS_LABEL[r.status ?? ""] ?? r.status}
        </Badge>
      ),
    },
    {
      header: "操作",
      className: "w-28",
      cell: (r) => {
        const isSelf = me?.id === r.id;
        const disable = r.status !== "DISABLED";
        return (
          <div className="flex gap-1">
            <button
              onClick={() => openDetail(r.id)}
              className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated"
              aria-label="详情"
            >
              <Eye className="size-3.5" />
            </button>
            <button
              disabled={isSelf}
              title={isSelf ? "不能禁用自己" : undefined}
              onClick={() =>
                setPending({
                  id: r.id,
                  status: disable ? "DISABLED" : "ACTIVE",
                  label: disable ? "禁用" : "启用",
                })
              }
              className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated disabled:opacity-40"
              aria-label={disable ? "禁用" : "启用"}
            >
              {disable ? (
                <Ban className="size-3.5 text-magenta-bright" />
              ) : (
                <CheckCircle2 className="size-3.5 text-accent" />
              )}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <ResourceToolbar>
        <SelectField
          value={role}
          onChange={(v) => {
            setPage(0);
            setRole(v);
          }}
          className="h-9 max-w-[140px]"
          options={[
            { value: "", label: "全部角色" },
            { value: "ADMIN", label: "管理员" },
            { value: "SELLER", label: "卖家" },
            { value: "BUYER", label: "买家" },
          ]}
        />
        <SelectField
          value={status}
          onChange={(v) => {
            setPage(0);
            setStatus(v);
          }}
          className="h-9 max-w-[140px]"
          options={[
            { value: "", label: "全部状态" },
            { value: "ACTIVE", label: "正常" },
            { value: "PENDING", label: "待审" },
            { value: "DISABLED", label: "禁用" },
          ]}
        />
      </ResourceToolbar>

      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无用户" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title={`确认${pending?.label ?? ""}该用户？`}
        desc="将更新用户账号状态。"
        confirmLabel={pending?.label}
        onConfirm={applyStatus}
      />

      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetTitle>用户详情</SheetTitle>
          {!detail ? (
            <p className="mt-6 text-sm text-fg-muted">加载中…</p>
          ) : (
            <div className="mt-4 space-y-4 text-sm">
              <div className="space-y-1 rounded-md border border-border bg-surface p-3">
                <p className="font-semibold">{detail.user.name ?? detail.user.email}</p>
                <p className="text-fg-muted">{detail.user.email}</p>
                <p className="text-fg-muted">
                  {ROLE_LABEL[detail.user.role ?? ""] ?? detail.user.role} ·{" "}
                  {STATUS_LABEL[detail.user.status ?? ""] ?? detail.user.status} ·{" "}
                  {detail.user.countryCode ?? "—"}
                </p>
                {detail.user.companyName && <p className="text-fg-muted">{detail.user.companyName}</p>}
              </div>
              <DetailList title={`商品（${detail.products.length}）`} items={detail.products.map((p) => p.title)} />
              <DetailList title={`订单（${detail.orders.length}）`} items={detail.orders.map((o) => o.title)} />
              <DetailList
                title={`询盘（${detail.inquiries.length}）`}
                items={detail.inquiries.map((i) => `${i.productId ?? i.supplierId} · ${i.qty ?? ""}`)}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="mb-1.5 text-xs font-semibold text-fg-faint">{title}</h4>
      {items.length === 0 ? (
        <p className="text-xs text-fg-faint">无</p>
      ) : (
        <ul className="space-y-1">
          {items.map((t, i) => (
            <li key={i} className="truncate rounded-md bg-surface px-2.5 py-1.5 text-xs text-fg-muted">
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
