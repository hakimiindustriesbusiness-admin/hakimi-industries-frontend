import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { PublicUser } from "@/features/admin/people-access/users/types/user.types";

export const USERS_TABLE_COLUMNS: AdminTableColumn<PublicUser>[] = [
  {
    id: "name",
    type: "text",
    header: "Name",
    colClass: "admin-table-col-name",
    colStyle: { width: "22%" },
    emphasis: true,
    getValue: (user) => `${user.firstName} ${user.lastName}`.trim(),
  },
  {
    id: "email",
    type: "text",
    header: "Email",
    colClass: "admin-table-col-email",
    colStyle: { width: "30%" },
    getValue: (user) => user.email,
  },
  {
    id: "role",
    type: "text",
    header: "Role",
    colClass: "admin-table-col-role",
    colStyle: { width: "20%" },
    getValue: (user) => user.role?.name ?? "—",
    getTooltip: (user) => user.role?.name,
  },
  {
    id: "status",
    type: "status",
    colClass: "admin-table-col-status",
    getActive: (user) => user.isActive,
  },
];