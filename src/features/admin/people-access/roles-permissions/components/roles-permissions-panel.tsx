"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { HiOutlineEye, HiOutlinePencilSquare } from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTableActionsCell, AdminTableActionsHeader } from "@/components/shared/admin-table-actions";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApiError } from "@/lib/api/api-error";

export function RolesPermissionsPanel() {
  const router = useRouter();

  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () => rolesService.list(),
  });

  const registryQuery = useQuery({
    queryKey: ["permission-module-registry"],
    queryFn: () => rolesService.fetchPermissionModuleRegistry(),
    retry: false,
  });

  const listError =
    rolesQuery.error instanceof ApiError
      ? rolesQuery.error.message
      : rolesQuery.isError
        ? "Unable to load roles."
        : null;

  const roles = rolesQuery.data?.data ?? [];

  const registryNotice = (
    <>
      {!registryQuery.isError && registryQuery.isSuccess && (
        <p className="admin-list-inline-notice admin-list-inline-notice--success">
          Permission module registry loaded from backend.
        </p>
      )}

      {registryQuery.isError && (
        <p className="admin-list-inline-notice admin-list-inline-notice--warning">
          Module registry endpoint is not available yet. Known modules are derived from existing role
          data until `{"/api/v1/permissions/modules"}` is implemented.
        </p>
      )}
    </>
  );

  return (
    <AdminResourceList
      title="Roles & Permissions"
      description="Define responsibilities and module-level access."
      create={{ label: "Create role", onClick: () => router.push(adminRoutes.roleNew) }}
      notices={registryNotice}
      isLoading={rolesQuery.isLoading}
      errorMessage={listError}
      isEmpty={roles.length === 0}
      empty={{
        title: "No roles yet",
        description: "Create the first role to assign permissions.",
        showCreateAction: false,
      }}
      skeletonRows={2}
    >
      <Table variant="admin">
        <colgroup>
          <col style={{ width: "24%" }} />
          <col style={{ width: "22%" }} />
          <col style={{ width: "28%" }} />
          <col style={{ width: "14%" }} />
          <col className="admin-table-col-actions" style={{ width: "8.75rem" }} />
        </colgroup>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader>Slug</TableHeader>
            <TableHeader>Access</TableHeader>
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
              <TableCell>
                <AdminTableText>{role.slug}</AdminTableText>
              </TableCell>
              <TableCell>
                {role.isAllModuleAccessible ? (
                  <Badge variant="gold">All modules</Badge>
                ) : (
                  <span className="text-sm text-[var(--admin-muted)]">
                    {role.permissions?.length ?? 0} modules
                  </span>
                )}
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
              </AdminTableActionsCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminResourceList>
  );
}