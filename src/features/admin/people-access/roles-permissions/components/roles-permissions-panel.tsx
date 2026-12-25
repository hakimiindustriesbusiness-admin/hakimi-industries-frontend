"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HiOutlineEye, HiOutlinePencilSquare, HiOutlineTrash } from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { ROLES_TABLE_COLUMNS } from "@/features/admin/people-access/roles-permissions/roles.table-columns";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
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
      <AdminTable
        rows={roles}
        rowKey={(role) => role._id}
        columns={ROLES_TABLE_COLUMNS}
        tableClassName="admin-table--roles"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 3,
          render: (role) => (
            <>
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
                label={role.isDefault === true ? "Default role cannot be deleted" : "Delete role"}
                tone="danger"
                disabled={role.isDefault === true}
                onClick={() => {
                  if (role.isDefault !== true) setRoleToDelete(role);
                }}
              >
                <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            </>
          ),
        }}
      />
    </AdminResourceList>
  );
}