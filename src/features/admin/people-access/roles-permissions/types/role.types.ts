export const MODULE_ACTION_KEYS = ["read", "write", "view", "delete", "update"] as const;
export type ModuleActionKey = (typeof MODULE_ACTION_KEYS)[number];

export const MODULE_ACTION_LABELS: Record<ModuleActionKey, string> = {
  read: "Read",
  write: "Create",
  view: "View",
  delete: "Delete",
  update: "Edit",
};

export interface ModulePermissionEntry {
  module: string;
  read: boolean;
  write: boolean;
  view: boolean;
  delete: boolean;
  update: boolean;
}

export type RolePermissionsList = ModulePermissionEntry[];

export interface PublicRole {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  isAllModuleAccessible: boolean;
  permissions: RolePermissionsList | null;
  isActive: boolean;
  /** When true, this role is the system default and cannot be deleted. */
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionModuleRegistryItem {
  module: string;
  label: string;
  actions: ModuleActionKey[];
}