import { getRegisteredPermissionModuleIds } from "@/config/permission-modules.config";
import {
  MODULE_ACTION_KEYS,
  type ModuleActionKey,
  type ModulePermissionEntry,
} from "@/features/admin/people-access/roles-permissions/types/role.types";

export const OVERVIEW_MODULE_ID = "overview";

export function getAssignableModuleCount(): number {
  return getRegisteredPermissionModuleIds().length;
}

export function isActionAllowedForModule(moduleId: string, action: ModuleActionKey): boolean {
  if (moduleId === OVERVIEW_MODULE_ID && action === "write") return false;
  return true;
}

export function applicableActionsForModule(moduleId: string): ModuleActionKey[] {
  return MODULE_ACTION_KEYS.filter((action) => isActionAllowedForModule(moduleId, action));
}

export function normalizeModulePermissionEntry(entry: ModulePermissionEntry): ModulePermissionEntry {
  if (entry.module !== OVERVIEW_MODULE_ID) return entry;
  return { ...entry, write: false };
}

function countTotalApplicableActions(moduleIds: readonly string[]): number {
  return moduleIds.reduce((sum, moduleId) => sum + applicableActionsForModule(moduleId).length, 0);
}

function countGrantedApplicableActions(
  permissions: ModulePermissionEntry[] | null | undefined,
  moduleIds: readonly string[]
): number {
  if (!permissions?.length) return 0;

  let granted = 0;
  for (const moduleId of moduleIds) {
    const entry = permissions.find((p) => p.module === moduleId);
    if (!entry) continue;
    for (const action of applicableActionsForModule(moduleId)) {
      if (entry[action]) granted += 1;
    }
  }
  return granted;
}

export function hasFullMatrixAccess(
  permissions: ModulePermissionEntry[] | null | undefined,
  moduleIds: readonly string[] = getRegisteredPermissionModuleIds()
): boolean {
  const total = countTotalApplicableActions(moduleIds);
  if (total === 0) return false;
  return countGrantedApplicableActions(permissions, moduleIds) >= total;
}

export function matrixAccessPercent(
  permissions: ModulePermissionEntry[] | null | undefined,
  moduleIds: readonly string[] = getRegisteredPermissionModuleIds(),
  isAllModuleAccessible = false
): number {
  if (isAllModuleAccessible) return 100;
  const total = countTotalApplicableActions(moduleIds);
  if (total <= 0) return 0;
  const granted = countGrantedApplicableActions(permissions, moduleIds);
  return Math.min(100, Math.round((granted / total) * 100));
}

export function isRoleFullAccess(
  permissions: ModulePermissionEntry[] | null | undefined,
  isAllModuleAccessible: boolean,
  moduleIds: readonly string[] = getRegisteredPermissionModuleIds()
): boolean {
  if (isAllModuleAccessible) return true;
  return hasFullMatrixAccess(permissions, moduleIds);
}