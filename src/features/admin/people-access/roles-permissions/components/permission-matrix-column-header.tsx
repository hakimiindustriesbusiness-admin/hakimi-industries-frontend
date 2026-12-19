import type { IconType } from "react-icons";
import {
  HiOutlineBookOpen,
  HiOutlineCheckBadge,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlinePlusCircle,
  HiOutlineTrash,
} from "react-icons/hi2";
import {
  MODULE_ACTION_KEYS,
  MODULE_ACTION_LABELS,
  type ModuleActionKey,
} from "@/features/admin/people-access/roles-permissions/types/role.types";

const MODULE_ACTION_ICONS: Record<ModuleActionKey, IconType> = {
  read: HiOutlineBookOpen,
  write: HiOutlinePlusCircle,
  view: HiOutlineEye,
  delete: HiOutlineTrash,
  update: HiOutlinePencilSquare,
};

export function PermissionMatrixColumnHeader({ action }: { action: ModuleActionKey }) {
  const Icon = MODULE_ACTION_ICONS[action];
  return (
    <span className="admin-permissions-matrix-col-head">
      <Icon className="admin-permissions-matrix-col-icon h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
      <span>{MODULE_ACTION_LABELS[action]}</span>
    </span>
  );
}

export function PermissionMatrixAllColumnHeader() {
  return (
    <span className="admin-permissions-matrix-col-head">
      <HiOutlineCheckBadge
        className="admin-permissions-matrix-col-icon h-[1.125rem] w-[1.125rem] shrink-0"
        aria-hidden
      />
      <span>All</span>
    </span>
  );
}

export { MODULE_ACTION_KEYS };