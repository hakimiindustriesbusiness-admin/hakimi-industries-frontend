"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HiOutlineEye, HiOutlinePencilSquare, HiOutlinePower, HiOutlineTrash } from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTableActionsCell, AdminTableActionsHeader } from "@/components/shared/admin-table-actions";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { usersService } from "@/features/admin/people-access/users/services/users.service";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import type { PaginationMeta } from "@/types/api.types";
import type { PublicUser } from "@/features/admin/people-access/users/types/user.types";

export function UsersDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();
  const [confirmUser, setConfirmUser] = useState<{
    user: PublicUser;
    action: "deactivate" | "activate" | "delete";
  } | null>(null);

  const listQuery = useQuery({
    queryKey: ["users", page, search, statusFilter],
    queryFn: () =>
      usersService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        isActive:
          statusFilter === "all" ? undefined : statusFilter === "active" ? true : false,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      usersService.setStatus(userId, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      setConfirmUser(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => usersService.remove(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      setConfirmUser(null);
    },
  });

  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const users = listQuery.data?.data ?? [];

  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load users."
        : null;

  const confirmAction = () => {
    if (!confirmUser) return;
    if (confirmUser.action === "delete") {
      deleteMutation.mutate(confirmUser.user._id);
      return;
    }
    statusMutation.mutate({
      userId: confirmUser.user._id,
      isActive: confirmUser.action === "activate",
    });
  };

  const userConfirmCopy = useMemo(() => {
    if (!confirmUser) return null;
    const email = confirmUser.user.email;
    const emailHighlight = (
      <span className="admin-modal-confirm-message-action">{email}</span>
    );

    switch (confirmUser.action) {
      case "deactivate":
        return {
          title: "Deactivate user?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {emailHighlight} won&apos;t be able to sign in until you activate the account.
            </>
          ),
        };
      case "activate":
        return {
          title: "Activate user?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {emailHighlight} will be able to sign in to the admin portal again.
            </>
          ),
        };
      case "delete":
        return {
          title: "Remove user?",
          confirmLabel: "Remove",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {emailHighlight} will be permanently removed. This can&apos;t be undone.
            </>
          ),
        };
    }
  }, [confirmUser]);

  return (
    <AdminResourceList
      title="Users"
      description="Manage user accounts, roles, and access status."
      create={{ label: "Create user", onClick: () => router.push(adminRoutes.userNew) }}
      search={{
        placeholder: "Search by name or email",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={users.length === 0}
      empty={{
        title: "No users found",
        description: "Try adjusting search or filters, or create a new user.",
      }}
      pagination={pagination ?? null}
      onPageChange={setPage}
      dialogs={
        <>
          <AdminConfirmModal
            open={!!confirmUser}
            onOpenChange={(open) => !open && setConfirmUser(null)}
            title={userConfirmCopy?.title ?? "Confirm action"}
            headerIcon={userConfirmCopy?.headerIcon}
            onCancel={() => setConfirmUser(null)}
            onConfirm={confirmAction}
            confirmLabel={userConfirmCopy?.confirmLabel ?? "Confirm"}
            confirmVariant={
              confirmUser?.action === "deactivate" || confirmUser?.action === "delete"
                ? "danger"
                : "primary"
            }
            isLoading={statusMutation.isPending || deleteMutation.isPending}
          >
            {userConfirmCopy ? <AdminConfirmMessage lead={userConfirmCopy.lead} /> : null}
          </AdminConfirmModal>
        </>
      }
    >
      <Table variant="admin">
        <colgroup>
          <col className="admin-table-col-name" style={{ width: "22%" }} />
          <col className="admin-table-col-email" style={{ width: "30%" }} />
          <col className="admin-table-col-role" style={{ width: "20%" }} />
          <col className="admin-table-col-status" style={{ width: "14%" }} />
          <col className="admin-table-col-actions" style={{ width: "8.75rem" }} />
        </colgroup>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader>Email</TableHeader>
            <TableHeader>Role</TableHeader>
            <TableHeader>Status</TableHeader>
            <AdminTableActionsHeader />
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => {
            const fullName = `${user.firstName} ${user.lastName}`.trim();
            const roleName = user.role?.name ?? "";
            return (
              <TableRow key={user._id}>
                <TableCell className="font-medium">
                  <AdminTableText>{fullName}</AdminTableText>
                </TableCell>
                <TableCell>
                  <AdminTableText>{user.email}</AdminTableText>
                </TableCell>
                <TableCell>
                  <AdminTableText tooltip={roleName || undefined}>{roleName || "—"}</AdminTableText>
                </TableCell>
                <TableCell>
                  <Badge variant={user.isActive ? "success" : "danger"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                    <AdminTableActionsCell>
                      <AdminTableIconButton
                        label="View user"
                        onClick={() => router.push(adminRoutes.userView(user._id))}
                      >
                        <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      </AdminTableIconButton>
                      <AdminTableIconButton
                        label="Edit user"
                        onClick={() => router.push(adminRoutes.userEdit(user._id))}
                      >
                        <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                      </AdminTableIconButton>
                  <AdminTableIconButton
                    label={user.isActive ? "Deactivate user" : "Activate user"}
                    tone={user.isActive ? "danger" : "success"}
                    onClick={() =>
                      setConfirmUser({
                        user,
                        action: user.isActive ? "deactivate" : "activate",
                      })
                    }
                  >
                    {user.isActive ? (
                      <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                    ) : (
                      <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                    )}
                  </AdminTableIconButton>
                </AdminTableActionsCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </AdminResourceList>
  );
}