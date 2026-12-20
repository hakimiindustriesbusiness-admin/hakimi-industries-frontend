"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineEye,
  HiOutlineMinus,
  HiOutlinePencilSquare,
  HiStar,
  HiOutlineTrash,
} from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTableActionsCell, AdminTableActionsHeader } from "@/components/shared/admin-table-actions";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { ModuleAccessProgress } from "@/features/admin/people-access/roles-permissions/components/module-access-progress";
import {
  isRoleFullAccess,
  matrixAccessPercent,
} from "@/features/admin/people-access/roles-permissions/utils/module-access.utils";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import type { PublicRole } from "@/features/admin/people-access/roles-permissions/types/role.types";

export function RolesPermissionsPanel() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [roleToDelete, setRoleToDelete] = useState<PublicRole | null>(null);

  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () => rolesService.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (roleId: string) => rolesService.remove(roleId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["roles"] });
      setRoleToDelete(null);
      toastSuccess("Role deleted.");
    },
  });

  const listError =
    rolesQuery.error instanceof ApiError
      ? rolesQuery.error.message
      : rolesQuery.isError
        ? "Unable to load roles."
        : null;

  const roles = rolesQuery.data?.data ?? [];

  return (
    <AdminResourceList
      title="Roles & Permissions"
      description="Define responsibilities and module-level access."
      create={{ label: "Create role", onClick: () => router.push(adminRoutes.roleNew) }}
      isLoading={rolesQuery.isLoading}
      errorMessage={listError}
      isEmpty={roles.length === 0}
      empty={{
        title: "No roles yet",
        description: "Create the first role to assign permissions.",
        showCreateAction: false,
      }}
      skeletonRows={2}
      dialogs={
        <AdminConfirmModal
          open={!!roleToDelete}
          onOpenChange={(open) => !open && setRoleToDelete(null)}
          title="Delete role?"
          headerIcon={<HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
          onCancel={() => setRoleToDelete(null)}
          onConfirm={() => {
            if (!roleToDelete || roleToDelete.isDefault === true) return;
            deleteMutation.mutate(roleToDelete._id);
          }}
          confirmLabel="Delete"
          confirmVariant="danger"
          isLoading={deleteMutation.isPending}
        >
          {roleToDelete ? (
            <AdminConfirmMessage
              lead={
                <>
                  <span className="admin-modal-confirm-message-action">{roleToDelete.name}</span>{" "}
                  will be permanently removed. Users assigned this role may lose access. This
                  can&apos;t be undone.
                </>
              }
            />
          ) : null}
        </AdminConfirmModal>
      }
    >
      <Table variant="admin" className="admin-table--roles">
        <colgroup>
          <col className="admin-table-col-name" style={{ width: "20%" }} />
          <col className="admin-table-col-slug" style={{ width: "18%" }} />
          <col className="admin-table-col-access" style={{ width: "24%" }} />
          <col className="admin-table-col-default" style={{ width: "6.5rem" }} />
          <col className="admin-table-col-status" style={{ width: "10%" }} />
          <col className="admin-table-col-actions" style={{ width: "10.5rem" }} />
        </colgroup>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader className="admin-table-th-slug">Slug</TableHeader>
            <TableHeader>Access</TableHeader>
            <TableHeader className="text-center admin-table-th-default">Default</TableHeader>
            <TableHeader>Status</TableHeader>
            <AdminTableActionsHeader />
          </TableRow>
        </TableHead>
        <TableBody>
          {roles.map((role) => (
            <TableRow key={role._id}>
              <TableCell className="font-medium">
                <AdminTableText>{role.name}</AdminTableText>
              </TableCell>
              <TableCell className="admin-table-td-slug">
                <AdminTableText>{role.slug}</AdminTableText>
              </TableCell>
              <TableCell>
                <ModuleAccessProgress
                  percent={matrixAccessPercent(role.permissions, undefined, role.isAllModuleAccessible)}
                  fullAccess={isRoleFullAccess(role.permissions, role.isAllModuleAccessible)}
                  variant="compact"
                />
              </TableCell>
              <TableCell className="text-center admin-table-td-default">
                <span
                  className="inline-flex items-center justify-center"
                  role="img"
                  aria-label={role.isDefault === true ? "Default role" : "Not default role"}
                  title={role.isDefault === true ? "Default role" : "Not default role"}
                >
                  {role.isDefault === true ? (
                    <HiStar
                      className="h-[1.125rem] w-[1.125rem] text-[var(--brand-secondary)]"
                      aria-hidden
                    />
                  ) : (
                    <HiOutlineMinus
                      className="h-[1.125rem] w-[1.125rem] text-[var(--admin-muted)]"
                      aria-hidden
                    />
                  )}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={role.isActive ? "success" : "danger"}>
                  {role.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <AdminTableActionsCell>
                <AdminTableIconButton
                  label="View role"
                  onClick={() => router.push(adminRoutes.roleView(role._id))}
                >
                  <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
                <AdminTableIconButton
                  label="Edit role"
                  onClick={() => router.push(adminRoutes.roleEdit(role._id))}
                >
                  <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
                <AdminTableIconButton
                  label={
                    role.isDefault === true
                      ? "Default role cannot be deleted"
                      : "Delete role"
                  }
                  tone="danger"
                  disabled={role.isDefault === true}
                  onClick={() => {
                    if (role.isDefault !== true) setRoleToDelete(role);
                  }}
                >
                  <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
              </AdminTableActionsCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminResourceList>
  );
}