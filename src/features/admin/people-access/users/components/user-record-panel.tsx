"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HiOutlineShieldExclamation } from "react-icons/hi2";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
  AdminRecordViewSection,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { AdminSelect } from "@/components/shared/admin-select";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { AdminProfilePhoto } from "@/components/shared/admin-profile-photo";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { formatPhoneDisplay, parseStoredPhone } from "@/lib/utils/phone";
import {
  adminEditUserFormSchema,
  createUserFormDefaults,
  createUserFormSchema,
  phoneNumberPayloadFromForm,
  type AdminEditUserFormValues,
  type CreateUserFormValues,
} from "@/features/admin/people-access/users/schemas/user.schema";
import type { UpdateUserPayload } from "@/features/admin/people-access/users/types/user.types";
import { profileImageFieldError } from "@/features/admin/people-access/users/utils/form-errors";
import { usersService } from "@/features/admin/people-access/users/services/users.service";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { useAuthStore } from "@/stores/auth-store";
import { useLogout } from "@/features/admin/auth/hooks/use-logout";

function userRecordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create user";
  if (mode === "edit") return "Edit user";
  return "View user";
}

function userAccessFieldsChanged(
  values: AdminEditUserFormValues,
  baseline: { email: string; roleId: string }
): boolean {
  return (
    values.email.trim().toLowerCase() !== baseline.email.trim().toLowerCase() ||
    values.roleId !== baseline.roleId
  );
}

interface UserRecordPanelProps {
  mode: AdminRecordMode;
  userId?: string;
}

export function UserRecordPanel({ mode, userId }: UserRecordPanelProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const currentUser = useAuthStore((s) => s.user);
  const logout = useLogout();
  const isCreate = mode === "create";
  const isView = mode === "view";
  const [confirmAccessChangeOpen, setConfirmAccessChangeOpen] = useState(false);
  const [pendingEditValues, setPendingEditValues] = useState<AdminEditUserFormValues | null>(null);

  const userQuery = useQuery({
    queryKey: ["users", userId],
    queryFn: () => usersService.getById(userId!),
    enabled: !isCreate && Boolean(userId),
  });

  const rolesQuery = useQuery({
    queryKey: ["roles", "options"],
    queryFn: () => rolesService.list({ isActive: true }),
    enabled: !isView,
  });

  const user = userQuery.data?.data;

  const roleOptionsFromApi =
    rolesQuery.data?.data?.map((r) => ({ value: r._id, label: r.name })) ?? [];
  const roleOptions =
    user?.roleId &&
    user.role?.name &&
    !roleOptionsFromApi.some((option) => option.value === user.roleId)
      ? [{ value: user.roleId, label: user.role.name }, ...roleOptionsFromApi]
      : roleOptionsFromApi;
  const serverProfileKey = user?.profileImage?.key ?? null;
  const [hiddenServerProfileKeys, setHiddenServerProfileKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const createForm = useForm<CreateUserFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(createUserFormSchema),
    defaultValues: createUserFormDefaults(),
  });

  const editForm = useForm<AdminEditUserFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(adminEditUserFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      roleId: "",
      phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
      phoneNumber: "",
      profileImage: null,
      isActive: true,
    },
  });

  useEffect(() => {
    if (isCreate) {
      createForm.reset(createUserFormDefaults());
      return;
    }
    if (mode === "edit" && user) {
      const phone = parseStoredPhone(user.phoneNumber);
      editForm.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roleId: user.roleId,
        phoneCountryCode: phone.countryCode,
        phoneNumber: phone.nationalNumber,
        profileImage: user.profileImage ?? null,
        isActive: user.isActive ?? true,
      });
    }
  }, [isCreate, mode, user, createForm, editForm, pathname]);

  const createProfileImage = useWatch({ control: createForm.control, name: "profileImage" });
  const editProfileImage = useWatch({ control: editForm.control, name: "profileImage" });

  const editPersistedProfileKey =
    serverProfileKey && !hiddenServerProfileKeys.has(serverProfileKey) ? serverProfileKey : null;
  const editProfileClearedOnServer =
    serverProfileKey != null &&
    hiddenServerProfileKeys.has(serverProfileKey) &&
    !editProfileImage;

  const hideServerProfileKey = (key: string) => {
    setHiddenServerProfileKeys((prev) => {
      if (prev.has(key)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const createMutation = useMutation({
    mutationFn: (values: CreateUserFormValues) => {
      if (!values.profileImage) {
        throw new Error("Profile photo is required.");
      }
      return usersService.create({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        roleId: values.roleId,
        phoneNumber: phoneNumberPayloadFromForm(values),
        profileImage: values.profileImage,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      toastSuccess("User created.");
      goTo(adminRoutes.users);
    },
  });

  const buildEditUpdateBody = (values: AdminEditUserFormValues): UpdateUserPayload => {
    const payload: UpdateUserPayload = {
      firstName: values.firstName,
      lastName: values.lastName,
      phoneNumber: phoneNumberPayloadFromForm(values),
    };
    if (editForm.getFieldState("email").isDirty) {
      payload.email = values.email.trim();
    }
    if (editForm.getFieldState("roleId").isDirty) {
      payload.roleId = values.roleId;
    }
    const profileDirty = editForm.getFieldState("profileImage").isDirty;
    if (profileDirty && values.profileImage?.key != null) {
      payload.profileImage = values.profileImage;
    } else if (editProfileClearedOnServer) {
      payload.profileImage = null;
    }
    return payload;
  };

  const updateMutation = useMutation({
    mutationFn: async ({
      values,
    }: {
      values: AdminEditUserFormValues;
      revokeSessions: boolean;
    }) => {
      const response = await usersService.update(user!._id, buildEditUpdateBody(values));
      if (values.isActive !== user!.isActive) {
        await usersService.setStatus(user!._id, values.isActive);
      }
      return response;
    },
    onSuccess: (_response, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      void queryClient.invalidateQueries({ queryKey: ["users", userId] });
      setConfirmAccessChangeOpen(false);
      setPendingEditValues(null);

      if (variables.revokeSessions) {
        const editedSelf = Boolean(currentUser?._id && userId && currentUser._id === userId);
        if (editedSelf) {
          toastSuccess("Your email or role was updated. You will be signed out now.");
          logout.mutate({ redirectTo: "/admin/login" });
          return;
        }
        toastSuccess("User updated. They have been signed out of all active sessions.");
        goTo(adminRoutes.userView(user!._id));
        return;
      }

      toastSuccess("User updated.");
      goTo(adminRoutes.userView(user!._id));
    },
  });

  const confirmAccessChange = () => {
    if (!pendingEditValues) {
      return;
    }
    updateMutation.mutate({ values: pendingEditValues, revokeSessions: true });
  };

  const handleEditSubmit = useCallback(
    (values: AdminEditUserFormValues) => {
      if (!user) {
        return;
      }
      if (userAccessFieldsChanged(values, { email: user.email, roleId: user.roleId })) {
        setPendingEditValues(values);
        setConfirmAccessChangeOpen(true);
        return;
      }
      updateMutation.mutate({ values, revokeSessions: false });
    },
    [updateMutation, user]
  );

  const loadError =
    userQuery.error instanceof ApiError
      ? userQuery.error.message
      : userQuery.isError
        ? "Unable to load user."
        : null;

  const headerActions =
    isView && userId ? (
      <AdminRecordEditLinkAction href={adminRoutes.userEdit(userId)} label="Edit user" />
    ) : null;

  const cancelHref =
    mode === "create"
      ? adminRoutes.users
      : userId
        ? adminRoutes.userView(userId)
        : adminRoutes.users;

  return (
    <AdminRecordPage
      title={userRecordTitle(mode)}
      backHref={adminRoutes.users}
      actions={headerActions}
    >
      {!isCreate && userQuery.isLoading && <Skeleton className="admin-record-skeleton" />}

      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && user && (
        <AdminRecordPanel>
          <AdminRecordViewSection
            className="admin-record-view-section--media"
            title="Profile photo"
            aria-label="Profile photo"
          >
            <AdminProfilePhoto profileImage={user.profileImage} emptyLabel="No photo on file" />
          </AdminRecordViewSection>
          <AdminRecordViewSectionHeader title="User details" />
          <AdminRecordFieldGrid className="admin-record-field-grid--view">
            <AdminRecordField label="First name" value={user.firstName} />
            <AdminRecordField label="Last name" value={user.lastName} />
            <AdminRecordField label="Email" value={user.email} />
            <AdminRecordField
              label="Phone number"
              value={formatPhoneDisplay(user.phoneNumber)}
            />
            <AdminRecordField label="Role" value={user.role?.name} />
            <AdminRecordField
              label="Status"
              value={
                <Badge variant={user.isActive ? "success" : "danger"}>
                  {user.isActive ? "Active" : "Inactive"}
                </Badge>
              }
            />
            <AdminRecordField
              label="Temporary password"
              value={user.isTemporaryPassword ? "Yes" : "No"}
            />
          </AdminRecordFieldGrid>
        </AdminRecordPanel>
      )}

      {mode === "create" && (
        <AdminRecordPanel>
          <form
            key={`create-user-${pathname}`}
            id="create-user-form"
            className="admin-record-form"
            noValidate
            onSubmit={createForm.handleSubmit((values) => createMutation.mutate(values))}
          >
            <AdminRecordFormGrid>
              <FormField label="First name" error={createForm.formState.errors.firstName?.message} required>
                <Input
                  {...createForm.register("firstName")}
                  maxLength={200}
                  hasError={!!createForm.formState.errors.firstName}
                />
              </FormField>
              <FormField label="Last name" error={createForm.formState.errors.lastName?.message} required>
                <Input
                  {...createForm.register("lastName")}
                  maxLength={200}
                  hasError={!!createForm.formState.errors.lastName}
                />
              </FormField>
              <FormField label="Email" error={createForm.formState.errors.email?.message} required>
                <Input
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  {...createForm.register("email")}
                  maxLength={254}
                  hasError={!!createForm.formState.errors.email}
                />
              </FormField>
              <AdminPhoneFormField
                control={createForm.control}
                setValue={createForm.setValue}
                errors={createForm.formState.errors}
                countryCodeName="phoneCountryCode"
                nationalNumberName="phoneNumber"
                required
              />
              <FormField label="Role" error={createForm.formState.errors.roleId?.message} required>
                <AdminSelect
                  {...createForm.register("roleId")}
                  placeholder="Select role"
                  options={roleOptions}
                  hasError={!!createForm.formState.errors.roleId}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Profile photo"
                error={profileImageFieldError(createForm.formState.errors)}
                required
              >
                <AdminMediaImageUpload
                  key={`create-user-photo-${pathname}`}
                  module={MEDIA_MODULES.users}
                  value={createProfileImage}
                  previewSize="large"
                  hasError={!!createForm.formState.errors.profileImage}
                  onChange={(media) => {
                    createForm.setValue("profileImage", media, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="create-user-form"
              submitLabel="Create user"
              isLoading={createMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}

      {mode === "edit" && user && (
        <AdminRecordPanel>
          <form
            id="edit-user-form"
            className="admin-record-form"
            noValidate
            onSubmit={editForm.handleSubmit(handleEditSubmit)}
          >
            <AdminRecordFormGrid>
              <FormField label="First name" error={editForm.formState.errors.firstName?.message} required>
                <Input
                  {...editForm.register("firstName")}
                  maxLength={200}
                  hasError={!!editForm.formState.errors.firstName}
                />
              </FormField>
              <FormField label="Last name" error={editForm.formState.errors.lastName?.message} required>
                <Input
                  {...editForm.register("lastName")}
                  maxLength={200}
                  hasError={!!editForm.formState.errors.lastName}
                />
              </FormField>
              <AdminPhoneFormField
                control={editForm.control}
                setValue={editForm.setValue}
                errors={editForm.formState.errors}
                countryCodeName="phoneCountryCode"
                nationalNumberName="phoneNumber"
                required
              />
              <FormField label="Email" error={editForm.formState.errors.email?.message} required>
                <Input
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  {...editForm.register("email")}
                  maxLength={254}
                  hasError={!!editForm.formState.errors.email}
                />
              </FormField>
              <FormField label="Role" error={editForm.formState.errors.roleId?.message} required>
                <AdminSelect
                  {...editForm.register("roleId")}
                  placeholder="Select role"
                  options={roleOptions}
                  hasError={!!editForm.formState.errors.roleId}
                />
              </FormField>
              <FormField label="Status" error={editForm.formState.errors.isActive?.message}>
                <AdminActiveStatusSwitch
                  checked={editForm.watch("isActive")}
                  onCheckedChange={(checked) =>
                    editForm.setValue("isActive", checked, { shouldDirty: true })
                  }
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Profile photo"
                error={profileImageFieldError(editForm.formState.errors)}
              >
                <AdminMediaImageUpload
                  key={`edit-user-photo-${user._id}`}
                  module={MEDIA_MODULES.users}
                  value={editProfileImage}
                  previewSize="large"
                  hasError={!!editForm.formState.errors.profileImage}
                  persistedObjectKey={editPersistedProfileKey}
                  onChange={(media, meta) => {
                    editForm.setValue("profileImage", media, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    if (meta?.clearedPersisted && serverProfileKey) {
                      hideServerProfileKey(serverProfileKey);
                    }
                  }}
                  existingPreviewUrl={
                    editPersistedProfileKey ? user.profileImage?.url : null
                  }
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="edit-user-form"
              isLoading={updateMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}
      <AdminConfirmModal
        open={confirmAccessChangeOpen}
        onOpenChange={(open) => {
          if (!open && !updateMutation.isPending) {
            setConfirmAccessChangeOpen(false);
            setPendingEditValues(null);
          }
        }}
        title="Update email or role?"
        description="This signs the user out everywhere."
        headerIcon={<HiOutlineShieldExclamation className="h-5 w-5" aria-hidden />}
        onCancel={() => {
          if (updateMutation.isPending) {
            return;
          }
          setConfirmAccessChangeOpen(false);
          setPendingEditValues(null);
        }}
        onConfirm={confirmAccessChange}
        confirmLabel="Save and sign out user"
        isLoading={updateMutation.isPending}
      >
        <AdminConfirmMessage
          lead="Changing this user’s email or role ends every active session for them."
          detail="They must sign in again with the updated credentials and permissions. Do you want to continue?"
        />
      </AdminConfirmModal>
    </AdminRecordPage>
  );
}