"use client";

import { useStaffFormat } from "@/hooks/use-staff-format";
import { useI18n } from "@/lib/i18n/context";
import type { TableStatusDto } from "@nodedr-restaurant/types";
import { BellRing, ClipboardList, History, Merge, Plus, QrCode, UserCheck, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useKdsProgress } from "@/hooks/use-kds";
import { useUpdateTableStatus, type RestaurantTable } from "@/hooks/use-tables";
import { hasPermission, useCurrentUser } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { BillTableDialog } from "./bill-table-dialog";
import { ElapsedTimer } from "./elapsed-timer";
import { MergeTableDialog } from "./merge-table-dialog";
import { TableQrDialog } from "./table-qr-dialog";
import { TableHistoryDialog } from "./table-history-dialog";
import { TableShapeIcon } from "./table-shape-icon";

const STATUS_STYLES: Record<TableStatusDto, string> = {
  AVAILABLE: "bg-success/10 border-success/30 text-success",
  OCCUPIED: "bg-primary/10 border-primary/30 text-primary",
  RESERVED: "bg-warning/10 border-warning/30 text-warning",
  CLEANING: "bg-muted border-border text-muted-foreground",
  OUT_OF_SERVICE: "bg-muted border-border text-muted-foreground opacity-60",
};

const STATUS_LABEL: Record<TableStatusDto, string> = {
  AVAILABLE: "Available",
  OCCUPIED: "Occupied",
  RESERVED: "Reserved",
  CLEANING: "Cleaning",
  OUT_OF_SERVICE: "Out of service",
};

export function TableTile({
  table,
  allTables,
  branchId,
  style,
}: {
  table: RestaurantTable;
  allTables: RestaurantTable[];
  branchId: string | null;
  style?: React.CSSProperties;
}) {
  const fmt = useStaffFormat();
  const { t } = useI18n();
  const router = useRouter();
  const updateStatus = useUpdateTableStatus(branchId);
  const [qrOpen, setQrOpen] = useState(false);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data: me } = useCurrentUser();
  const canViewOrders = hasPermission(me?.user, "orders.create");
  const canEditTables = hasPermission(me?.user, "orders.edit");
  const { data: kdsTickets } = useKdsProgress(branchId);
  const readyCount = (kdsTickets ?? []).filter(
    (ticket) => ticket.status === "READY" && ticket.order.table?.id === table.id,
  ).length;
  const isMyTable = !!me?.user.id && table.assignedWaiter?.id === me.user.id;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          style={style}
          className={cn(
            "absolute flex flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-1 py-1 text-xs leading-tight font-medium shadow-sm transition-transform hover:scale-[1.03]",
            STATUS_STYLES[table.status],
            readyCount > 0 && "ring-2 ring-success ring-offset-2 ring-offset-background",
          )}
        >
          {readyCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success px-1.5 py-0.5 text-[10px] leading-none font-semibold text-white shadow-xs">
              <BellRing className="h-2.5 w-2.5" />
              {t("Ready")}
            </span>
          )}
          <TableShapeIcon
            shape={table.shape}
            capacity={table.capacity}
            className={readyCount > 0 || table.assignedWaiter ? "h-4 w-4" : "h-6 w-6"}
          />
          <span className="text-sm font-semibold">{table.name ?? `T${table.number}`}</span>
          <span className="flex items-center gap-1 text-[10px] opacity-80">
            <Users className="h-3 w-3" />
            {table.capacity}
            {(table.status === "OCCUPIED" || table.status === "RESERVED") && (
              <>
                <span>·</span>
                <ElapsedTimer since={table.statusSince} className="inline-flex items-center gap-0.5 opacity-80" />
              </>
            )}
          </span>
          {table.assignedWaiter && (
            <span className="max-w-full truncate text-[10px] leading-none opacity-80">
              {table.assignedWaiter.name}
            </span>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
            {t("{value} · {capacity} guests", { value: fmt.label(STATUS_LABEL[table.status]), capacity: table.capacity })}
            {table.assignedWaiter ? ` · ${table.assignedWaiter.name}` : ""}
          </div>
          {(Object.keys(STATUS_LABEL) as TableStatusDto[]).map((status) => (
            <DropdownMenuItem
              key={status}
              disabled={status === table.status}
              onClick={() => updateStatus.mutate({ id: table.id, status })}
            >
              {fmt.label(STATUS_LABEL[status])}
            </DropdownMenuItem>
          ))}
          {canEditTables && me?.user.id && (
            <>
              <DropdownMenuSeparator />
              {!isMyTable ? (
                <DropdownMenuItem
                  onClick={() =>
                    updateStatus.mutate({
                      id: table.id,
                      status: table.status,
                      assignedWaiterId: me.user.id,
                    })
                  }
                >
                  <UserCheck className="h-4 w-4" />
                  {t("Assign to me")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() =>
                    updateStatus.mutate({
                      id: table.id,
                      status: table.status,
                      assignedWaiterId: null,
                    })
                  }
                >
                  <UserCheck className="h-4 w-4" />
                  {t("Unassign waiter")}
                </DropdownMenuItem>
              )}
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setQrOpen(true)}>
            <QrCode className="h-4 w-4" />
            {t("View QR code")}
          </DropdownMenuItem>
          {canViewOrders && (
            <DropdownMenuItem onClick={() => setHistoryOpen(true)}>
              <History className="h-4 w-4" />
              {t("Order history")}
            </DropdownMenuItem>
          )}
          {(table.status === "AVAILABLE" || table.status === "RESERVED") && (
            <DropdownMenuItem onClick={() => router.push(`/pos?tableId=${table.id}`)}>
              <Plus className="h-4 w-4" />
              {t("New order")}
            </DropdownMenuItem>
          )}
          {table.status === "OCCUPIED" && (
            <>
              <DropdownMenuItem onClick={() => router.push(`/pos?tableId=${table.id}`)}>
                <Plus className="h-4 w-4" />
                {t("Add another round")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setBillOpen(true)}>
                <ClipboardList className="h-4 w-4" />
                {t("Bill this table")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMergeOpen(true)}>
                <Merge className="h-4 w-4" />
                {t("Merge another table's bill here")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <TableQrDialog table={table} branchId={branchId} open={qrOpen} onOpenChange={setQrOpen} />
      <MergeTableDialog
        branchId={branchId}
        table={table}
        allTables={allTables}
        open={mergeOpen}
        onOpenChange={setMergeOpen}
      />
      <BillTableDialog branchId={branchId} table={table} open={billOpen} onOpenChange={setBillOpen} />
      <TableHistoryDialog branchId={branchId} table={table} open={historyOpen} onOpenChange={setHistoryOpen} />
    </>
  );
}
