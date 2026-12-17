"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { adminRoutes } from "@/config/admin-routes.config";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { formatPhoneDisplay, parseStoredPhone } from "@/lib/utils/phone";
import {
  applyEmailSubmitValidation,
  createUserFormSchema,
  phoneNumberPayloadFromForm,
  updateUserFormSchema,
  type CreateUserFormValues,
  type UpdateUserFormValues,
} from "@/features/admin/people-access/users/schemas/user.schema";
import { usersService } from "@/features/admin/people-access/users/services/users.service";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ApiError } from "@/lib/api/api-error";
import { toastSuccess } from "@/lib/feedback/toast";
import { adminFormValidation } from "@/lib/constants/form.constants";

function userRecordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create user";
  if (mode === "edit") return "Edit user";
  return "View user";
}

interface UserRecordPanelProps {
  mode: AdminRecordMode;
  userId?: string;
}

export function UserRecordPanel({ mode, userId }: UserRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";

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

  const roleOptions = useMemo(
    () => rolesQuery.data?.data?.map((r) => ({ value: r._id, label: r.name })) ?? [],
    [rolesQuery.data]
  );
  const user = userQuery.data?.data;
  const serverProfileKey = user?.profileImage?.key ?? null;
  const [hiddenServerProfileKeys, setHiddenServerProfileKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const createForm = useForm<CreateUserFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(createUserFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
      phoneNumber: "",
      roleId: "",
      profileImage: null,
    },
  });

  const editForm = useForm<UpdateUserFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(updateUserFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
      phoneNumber: "",
      profileImage: null,
    },
  });

  useEffect(() => {
    if (mode === "edit" && user) {
      const phone = parseStoredPhone(user.phoneNumber);
      editForm.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phoneCountryCode: phone.countryCode,
        phoneNumber: phone.nationalNumber,
        profileImage: null,
      });
    }
  }, [mode, user, editForm]);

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

  useEffect(() => {
    if (mode === "create" && roleOptions.length > 0) {
      createForm.setValue("roleId", roleOptions[0]?.value ?? "", { shouldValidate: true });
    }
  }, [mode, roleOptions, createForm]);

  const createMutation = useMutation({
    mutationFn: (values: CreateUserFormValues) => {
      if (!values.profileImage?.key) {
        throw new Error("Profile photo is required.");
      }
      return usersService.create({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        roleId: values.roleId,
        phoneNumber: phoneNumberPayloadFromForm(values),
        profileImageKey: values.profileImage.key,
      });
    },
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      toastSuccess("User created.");
      goTo(adminRoutes.userView(response.data._id));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: UpdateUserFormValues) => {
      const payload = {
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: phoneNumberPayloadFromForm(values),
      };
      const body =
        values.profileImage?.key != null
          ? { ...payload, profileImageKey: values.profileImage.key }
          : editProfileClearedOnServer
            ? { ...payload, profileImageKey: null }
            : payload;
      return usersService.update(user!._id, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      void queryClient.invalidateQueries({ queryKey: ["users", userId] });
      toastSuccess("User updated.");
      goTo(adminRoutes.userView(user!._id));
    },
  });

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
          <AdminRecordFieldGrid className="admin-record-field-grid--view">
            <AdminRecordField label="First name" value={user.firstName} />
            <AdminRecordField label="Last name" value={user.lastName} />
            <AdminRecordField label="Email" value={user.email} />
            <AdminRecordField
              label="Phone number"
              value={formatPhoneDisplay(user.phoneNumber)}
            />
            <AdminRecordField
              label="Photo"
              className="admin-record-form-span-2"
              value={
                user.profileImage?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.profileImage.url}
                    alt=""
                    className="admin-record-avatar-preview"
                  />
                ) : (
                  "—"
                )
              }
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
            id="create-user-form"
            className="admin-record-form"
            noValidate
            onSubmit={createForm.handleSubmit(
              (values) => {
                if (!applyEmailSubmitValidation(values.email, createForm.setError)) {
                  return;
                }
                createMutation.mutate(values);
              },
              () => {
                applyEmailSubmitValidation(createForm.getValues("email"), createForm.setError);
              }
            )}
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
                <Select {...createForm.register("roleId")}>
                  <option value="">Select role</option>
                  {roleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Profile photo"
                error={
                  typeof createForm.formState.errors.profileImage?.message === "string"
                    ? createForm.formState.errors.profileImage.message
                    : undefined
                }
                required
              >
                <AdminMediaImageUpload
                  key="create-user-photo"
                  module={MEDIA_MODULES.users}
                  value={createProfileImage}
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
            onSubmit={editForm.handleSubmit((values) => updateMutation.mutate(values))}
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
              <FormField label="Email">
                <Input value={user.email} readOnly disabled className="admin-input-readonly" />
              </FormField>
              <FormField label="Role">
                <Input value={user.role?.name ?? "—"} readOnly disabled className="admin-input-readonly" />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Profile photo"
                error={
                  typeof editForm.formState.errors.profileImage?.message === "string"
                    ? editForm.formState.errors.profileImage.message
                    : undefined
                }
              >
                <AdminMediaImageUpload
                  key={`edit-user-photo-${user._id}`}
                  module={MEDIA_MODULES.users}
                  value={editProfileImage}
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
    </AdminRecordPage>
  );
}