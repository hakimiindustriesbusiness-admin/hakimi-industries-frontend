"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPage,
  AdminRecordPanel,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { adminRoutes } from "@/config/admin-routes.config";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { collectKnownModulesFromRoles } from "@/features/admin/people-access/roles-permissions/utils/collect-modules";
import { RoleForm } from "@/features/admin/people-access/roles-permissions/components/role-form";
import { PermissionsPreview } from "@/features/admin/people-access/roles-permissions/components/permissions-preview";
import type { ModulePermissionEntry } from "@/features/admin/people-access/roles-permissions/types/role.types";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { CreateRoleFormValues } from "@/features/admin/people-access/roles-permissions/schemas/role.schema";

function roleRecordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create role";
  if (mode === "edit") return "Edit role";
  return "View role";
}

interface RoleRecordPanelProps {
  mode: AdminRecordMode;
  roleId?: string;
}

export function RoleRecordPanel({ mode, roleId }: RoleRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";

  const roleQuery = useQuery({
    queryKey: ["roles", roleId],
    queryFn: () => rolesService.getById(roleId!),
    enabled: !isCreate && Boolean(roleId),
  });

  const rolesListQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () => rolesService.list(),
    enabled: !isView,
  });

  const registryQuery = useQuery({
    queryKey: ["permission-module-registry"],
    queryFn: () => rolesService.fetchPermissionModuleRegistry(),
    retry: false,
    enabled: !isView,
  });

  const knownModules = useMemo(() => {
    const registryModules = registryQuery.data?.data?.map((m) => m.module) ?? [];
    if (registryModules.length > 0) return registryModules;
    const roles = rolesListQuery.data?.data ?? [];
    return collectKnownModulesFromRoles(roles);
  }, [registryQuery.data, rolesListQuery.data]);

  const role = roleQuery.data?.data;

  const saveMutation = useMutation({
    mutationFn: async (values: CreateRoleFormValues) => {
      const permissionsPayload = values.isAllModuleAccessible ? null : values.permissions;
      if (mode === "create") {
        return rolesService.create({
          name: values.name,
          slug: values.slug!,
          description: values.description,
          isAllModuleAccessible: values.isAllModuleAccessible,
          permissions: permissionsPayload,
          isActive: values.isActive,
        });
      }
      return rolesService.update(role!._id, {
        name: values.name,
        description: values.description,
        isAllModuleAccessible: values.isAllModuleAccessible,
        permissions: permissionsPayload,
        isActive: values.isActive,
      });
    },
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["roles"] });
      toastSuccess(mode === "create" ? "Role created." : "Role updated.");
      goTo(adminRoutes.roleView(response.data._id));
    },
  });

  const loadError =
    roleQuery.error instanceof ApiError
      ? roleQuery.error.message
      : roleQuery.isError
        ? "Unable to load role."
        : null;

  const headerActions =
    isView && roleId ? (
      <AdminRecordEditLinkAction href={adminRoutes.roleEdit(roleId)} label="Edit role" />
    ) : null;

  const cancelHref =
    mode === "create"
      ? adminRoutes.rolesPermissions
      : roleId
        ? adminRoutes.roleView(roleId)
        : adminRoutes.rolesPermissions;

  const formId = mode === "create" ? "create-role-form" : "edit-role-form";

  return (
    <AdminRecordPage title={roleRecordTitle(mode)} backHref={adminRoutes.rolesPermissions} actions={headerActions}>
      {!isCreate && roleQuery.isLoading && <Skeleton className="admin-record-skeleton" />}

      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && role && (
        <AdminRecordPanel className="space-y-6">
          <AdminRecordFieldGrid className="admin-record-field-grid--view">
            <AdminRecordField label="Name" value={role.name} />
            <AdminRecordField label="Slug" value={role.slug} />
            <AdminRecordField label="Description" value={role.description} className="admin-record-form-span-2" />
            <AdminRecordField
              label="Access"
              value={
                role.isAllModuleAccessible ? (
                  <Badge variant="gold">All modules</Badge>
                ) : (
                  `${role.permissions?.length ?? 0} modules`
                )
              }
            />
            <AdminRecordField
              label="Status"
              value={
                <Badge variant={role.isActive ? "success" : "danger"}>
                  {role.isActive ? "Active" : "Inactive"}
                </Badge>
              }
            />
          </AdminRecordFieldGrid>
          {!role.isAllModuleAccessible && (role.permissions?.length ?? 0) > 0 && (
            <div className="admin-record-permissions-block">
              <p className="admin-record-field-label">Permissions</p>
              <PermissionsPreview permissions={role.permissions as ModulePermissionEntry[]} />
            </div>
          )}
        </AdminRecordPanel>
      )}

      {(mode === "create" || mode === "edit") && (mode === "create" || role) && (
        <AdminRecordPanel>
          <RoleForm
            mode={mode === "create" ? "create" : "edit"}
            role={role}
            knownModules={knownModules}
            isSubmitting={saveMutation.isPending}
            formId={formId}
            footer={
              <AdminRecordFormActions
                cancelHref={cancelHref}
                formId={formId}
                submitLabel={mode === "create" ? "Create role" : "Save role"}
                isLoading={saveMutation.isPending}
              />
            }
            onSubmit={(values) => {
              saveMutation.mutate(values);
            }}
          />
        </AdminRecordPanel>
      )}
    </AdminRecordPage>
  );
}