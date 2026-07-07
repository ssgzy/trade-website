"use client";

import * as React from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { admin, type OrderDto } from "@/lib/api";

/** 订单只读监管。 */
export function OrdersAdmin() {
  const [rows, setRows] = React.useState<OrderDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [detail, setDetail] = React.useState<OrderDto | null>(null);

  React.useEffect(() => {
    setLoading(true);
    admin
      .listAdminOrders({ page })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page]);

  const columns: Column<OrderDto>[] = [
    { header: "订单", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "买家", cell: (r) => r.buyerId ?? "—", className: "text-fg-muted" },
    { header: "供应商", cell: (r) => r.supplierId ?? "—", className: "text-fg-muted" },
    { header: "金额", cell: (r) => <span className="text-accent">{r.amount ?? "—"}</span> },
    { header: "数量", cell: (r) => r.qty ?? "—" },
    { header: "阶段", cell: (r) => <Badge variant="outline">{r.stage}</Badge> },
    {
      header: "",
      className: "w-10",
      cell: (r) => (
        <button
          onClick={() => setDetail(r)}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated"
          aria-label="详情"
        >
          <Eye className="size-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无订单" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <Sheet open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetTitle>订单详情</SheetTitle>
          {detail && (
            <div className="mt-4 space-y-3 text-sm">
              <Row k="标题" v={detail.title} />
              <Row k="买家" v={detail.buyerId ?? "—"} />
              <Row k="供应商" v={detail.supplierId ?? "—"} />
              <Row k="商品" v={detail.productId ?? "—"} />
              <Row k="金额" v={detail.amount ?? "—"} />
              <Row k="数量" v={detail.qty ?? "—"} />
              <Row k="阶段" v={detail.stage ?? "—"} />
              <div>
                <h4 className="mb-1.5 text-xs font-semibold text-fg-faint">四流步骤</h4>
                <ul className="space-y-1">
                  {(detail.flows ?? []).map((f, i) => (
                    <li key={i} className="flex items-center justify-between rounded-md bg-surface px-2.5 py-1.5 text-xs">
                      <span className="text-fg-muted">
                        {f.flowType} · {f.label}
                      </span>
                      <Badge variant={f.status === "DONE" ? "accent" : f.status === "ACTIVE" ? "magenta" : "outline"}>
                        {f.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border pb-1.5">
      <span className="text-fg-faint">{k}</span>
      <span className="text-right text-fg">{v}</span>
    </div>
  );
}
