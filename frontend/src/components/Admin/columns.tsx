import type { ColumnDef } from "@tanstack/react-table"
import { useMemo } from "react"

import type { UserPublic } from "@/client"
import type { DataTableFeatures } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/i18n"
import { cn } from "@/lib/utils"
import { UserActionsMenu } from "./UserActionsMenu"

export type UserTableData = UserPublic & {
  isCurrentUser: boolean
}

export const useUserColumns = () => {
  const { t } = useTranslation()

  return useMemo<ColumnDef<DataTableFeatures, UserTableData>[]>(
    () => [
      {
        accessorKey: "full_name",
        header: t("admin.fullName"),
        cell: ({ row }) => {
          const fullName = row.original.full_name
          return (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "font-medium",
                  !fullName && "text-muted-foreground",
                )}
              >
                {fullName || t("common.na")}
              </span>
              {row.original.isCurrentUser && (
                <Badge variant="outline" className="text-xs">
                  {t("common.you")}
                </Badge>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: "email",
        header: t("admin.email"),
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.email}</span>
        ),
      },
      {
        accessorKey: "is_superuser",
        header: t("admin.role"),
        cell: ({ row }) => (
          <Badge variant={row.original.is_superuser ? "default" : "secondary"}>
            {row.original.is_superuser
              ? t("admin.roleSuperuser")
              : t("admin.roleUser")}
          </Badge>
        ),
      },
      {
        accessorKey: "is_active",
        header: t("admin.status"),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "size-2 rounded-full",
                row.original.is_active ? "bg-green-500" : "bg-gray-400",
              )}
            />
            <span
              className={row.original.is_active ? "" : "text-muted-foreground"}
            >
              {row.original.is_active
                ? t("admin.statusActive")
                : t("admin.statusInactive")}
            </span>
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.actions")}</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <UserActionsMenu user={row.original} />
          </div>
        ),
      },
    ],
    [t],
  )
}
