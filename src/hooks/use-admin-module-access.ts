"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import type { ModuleActionKey } from "@/features/admin/people-access/roles-permissions/types/role.types";
import { useAuthStore } from "@/stores/auth-store";

function actionAllowed(
  moduleId: string,
  action: ModuleActionKey,
  isAllModuleAccessible: boolean,
  permissions: { module: string; read: boolean; write: boolean; view: boolean; delete: boolean; update: boolean }[] | null
): boolean {
  if (isAllModuleAccessible) return true;
  const entry = permissions?.find((item) => item.module === moduleId);
  if (!entry) return false;
  return Boolean(entry[action]);
}

/** Resolve CRUD access for a permission module from the signed-in user's role. */
export function useAdminModuleAccess(moduleId: string) {
  const user = useAuthStore((state) => state.user);
  const roleId = user?.roleId;

  const roleQuery = useQuery({
    queryKey: ["roles", roleId, "module-access"],
    queryFn: () => rolesService.getById(roleId!),
    enabled: Boolean(roleId),
    staleTime: 60_000,
  });

  const access = useMemo(() => {
    const role = roleQuery.data?.data;
    const permissions = role?.permissions ?? null;
    const isAll = role?.isAllModuleAccessible === true;
    return {
      canView:
        actionAllowed(moduleId, "view", isAll, permissions) ||
        actionAllowed(moduleId, "read", isAll, permissions),
      canCreate: actionAllowed(moduleId, "write", isAll, permissions),
      canEdit: actionAllowed(moduleId, "update", isAll, permissions),
      canDelete: actionAllowed(moduleId, "delete", isAll, permissions),
    };
  }, [moduleId, roleQuery.data?.data]);

  return {
    ...access,
    isLoading: roleQuery.isLoading,
    isReady: !roleQuery.isLoading || !roleId,
  };
}