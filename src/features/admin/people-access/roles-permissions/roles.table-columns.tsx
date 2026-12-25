import { HiOutlineMinus, HiStar } from "react-icons/hi2";
import type { AdminTableColumn } from "@/components/shared/admin-table";
import { ModuleAccessProgress } from "@/features/admin/people-access/roles-permissions/components/module-access-progress";
import {
  isRoleFullAccess,
  matrixAccessPercent,
} from "@/features/admin/people-access/roles-permissions/utils/module-access.utils";
import type { PublicRole } from "@/features/admin/people-access/roles-permissions/types/role.types";

export const ROLES_TABLE_COLUMNS: AdminTableColumn<PublicRole>[] = [
  {
    id: "name",
    type: "text",
    header: "Name",
    colClass: "admin-table-col-name",
    colStyle: { width: "20%" },
    emphasis: true,
    getValue: (role) => role.name,
  },
  {
    id: "slug",
    type: "text",
    header: "Slug",
    colClass: "admin-table-col-slug",
    colStyle: { width: "18%" },
    headerClassName: "admin-table-th-slug",
    cellClassName: "admin-table-td-slug",
    getValue: (role) => role.slug,
  },
  {
    id: "access",
    type: "custom",
    header: "Access",
    colClass: "admin-table-col-access",
    colStyle: { width: "24%" },
    render: (role) => (
      <ModuleAccessProgress
        percent={matrixAccessPercent(role.permissions, undefined, role.isAllModuleAccessible)}
        fullAccess={isRoleFullAccess(role.permissions, role.isAllModuleAccessible)}
        variant="compact"
      />
    ),
  },
  {
    id: "default",
    type: "custom",
    header: "Default",
    colClass: "admin-table-col-default",
    colStyle: { width: "6.5rem" },
    headerClassName: "text-center admin-table-th-default",
    cellClassName: "text-center admin-table-td-default",
    render: (role) => (
      <span
        className="inline-flex items-center justify-center"
        role="img"
        aria-label={role.isDefault === true ? "Default role" : "Not default role"}
        title={role.isDefault === true ? "Default role" : "Not default role"}
      >
        {role.isDefault === true ? (
          <HiStar className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]" aria-hidden />
        ) : (
          <HiOutlineMinus className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]" aria-hidden />
        )}
      </span>
    ),
  },
  {
    id: "status",
    type: "status",
    colClass: "admin-table-col-status",
    getActive: (role) => role.isActive,
  },
];