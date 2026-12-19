"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthMeQuery } from "@/features/admin/auth/hooks/use-auth";
import { AdminListPage } from "@/components/shared/admin-list-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PasswordInput } from "@/components/ui/password-input";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { parseStoredPhone } from "@/lib/utils/phone";
import {
  phoneNumberPayloadFromForm,
  updateUserFormSchema,
  type UpdateUserFormValues,
} from "@/features/admin/people-access/users/schemas/user.schema";
import { usersService } from "@/features/admin/people-access/users/services/users.service";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { authService } from "@/features/admin/auth/services/auth.service";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "@/features/admin/auth/schemas/change-password.schema";
import { PASSWORD_SPECIAL_CHARS } from "@/lib/constants/auth.constants";
import { toastSuccess } from "@/lib/feedback/toast";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { getPermissionModuleLabel } from "@/config/permission-modules.config";
import { MODULE_ACTION_KEYS, MODULE_ACTION_LABELS } from "@/features/admin/people-access/roles-permissions/types/role.types";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { useQuery } from "@tanstack/react-query";
import { ErrorState } from "@/components/ui/error-state";

export function MyProfilePanel() {
  const user = useAuthStore((s) => s.user);
  const serverProfileKey = user?.profileImage?.key ?? null;
  const [hiddenServerProfileKeys, setHiddenServerProfileKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();
  useAuthMeQuery();

  const phoneDefaults = useMemo(() => parseStoredPhone(user?.phoneNumber), [user?.phoneNumber]);

  const profileForm = useForm<UpdateUserFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(updateUserFormSchema),
    values: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phoneCountryCode: phoneDefaults.countryCode || DEFAULT_PHONE_COUNTRY_CODE,
      phoneNumber: phoneDefaults.nationalNumber,
      profileImage: null,
    },
  });

  const profileImage = useWatch({ control: profileForm.control, name: "profileImage" });

  const persistedProfileKey =
    serverProfileKey && !hiddenServerProfileKeys.has(serverProfileKey) ? serverProfileKey : null;
  const profileClearedOnServer =
    serverProfileKey != null &&
    hiddenServerProfileKeys.has(serverProfileKey) &&
    !profileImage;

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

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });

  const roleQuery = useQuery({
    queryKey: ["roles", user?.roleId],
    queryFn: () => rolesService.getById(user!.roleId),
    enabled: !!user?.roleId,
  });

  const updateProfile = useMutation({
    mutationFn: (values: UpdateUserFormValues) => {
      const payload = {
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: phoneNumberPayloadFromForm(values),
      };
      const body =
        values.profileImage?.key != null
          ? { ...payload, profileImageKey: values.profileImage.key }
          : profileClearedOnServer
            ? { ...payload, profileImageKey: null }
            : payload;
      return usersService.update(user!._id, body);
    },
    onSuccess: (response) => {
      setSession(response.data, false);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toastSuccess("Profile updated.");
    },
  });

  const changePassword = useMutation({
    mutationFn: (values: ChangePasswordFormValues) =>
      authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.password,
      }),
    onSuccess: (response) => {
      setSession(response.data.user, false);
      passwordForm.reset();
      toastSuccess("Password updated.");
    },
  });

  if (!user) {
    return null;
  }

  const permissions = roleQuery.data?.data.permissions;

  return (
    <AdminListPage title="My Profile" description="Personal details and account security.">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile information</CardTitle>
            <CardDescription>Update your contact details.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              noValidate
              onSubmit={profileForm.handleSubmit((values) => {
                updateProfile.mutate(values);
              })}
            >
              <FormField label="Email">
                <Input value={user.email} disabled />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="First name" error={profileForm.formState.errors.firstName?.message} required>
                  <Input {...profileForm.register("firstName")} maxLength={200} />
                </FormField>
                <FormField label="Last name" error={profileForm.formState.errors.lastName?.message} required>
                  <Input {...profileForm.register("lastName")} maxLength={200} />
                </FormField>
              </div>
              <AdminPhoneFormField
                control={profileForm.control}
                setValue={profileForm.setValue}
                errors={profileForm.formState.errors}
                countryCodeName="phoneCountryCode"
                nationalNumberName="phoneNumber"
                required
              />
              <FormField
                label="Profile photo"
                error={
                  typeof profileForm.formState.errors.profileImage?.message === "string"
                    ? profileForm.formState.errors.profileImage.message
                    : undefined
                }
              >
                <AdminMediaImageUpload
                  module={MEDIA_MODULES.users}
                  value={profileImage}
                  persistedObjectKey={persistedProfileKey}
                  onChange={(media, meta) => {
                    profileForm.setValue("profileImage", media, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    if (meta?.clearedPersisted && serverProfileKey) {
                      hideServerProfileKey(serverProfileKey);
                    }
                  }}
                  existingPreviewUrl={persistedProfileKey ? user.profileImage?.url : null}
                  showExternalError={false}
                  label=""
                />
              </FormField>
              <Button type="submit" isLoading={updateProfile.isPending}>
                Save profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Role and permissions (read-only)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Role: <span className="font-medium">{user.role?.name ?? "—"}</span>
            </p>
            <p>
              Status:{" "}
              <Badge variant={user.isActive ? "success" : "danger"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </p>
            {roleQuery.isError && (
              <ErrorState message="Unable to load role permissions." title="Permissions unavailable" />
            )}
            {roleQuery.data?.data.isAllModuleAccessible && (
              <p className="text-[var(--admin-muted)]">This role has access to all modules.</p>
            )}
            {permissions && permissions.length > 0 && (
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--admin-border)] p-3">
                {permissions.map((entry) => (
                  <div key={entry.module}>
                    <p className="font-medium">{getPermissionModuleLabel(entry.module)}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {MODULE_ACTION_KEYS.filter((key) => entry[key]).map((key) => (
                        <Badge key={key} variant="default">
                          {MODULE_ACTION_LABELS[key]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>Update your account password.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid max-w-xl gap-4"
            onSubmit={passwordForm.handleSubmit((values) => {
              changePassword.mutate(values);
            })}
          >
            <FormField label="Current password" error={passwordForm.formState.errors.currentPassword?.message} required>
              <PasswordInput {...passwordForm.register("currentPassword")} />
            </FormField>
            <FormField
              label="New password"
              hint={`Special characters allowed: ${PASSWORD_SPECIAL_CHARS}`}
              error={passwordForm.formState.errors.password?.message}
              required
            >
              <PasswordInput autoComplete="new-password" {...passwordForm.register("password")} />
            </FormField>
            <FormField label="Confirm password" error={passwordForm.formState.errors.confirmPassword?.message} required>
              <PasswordInput autoComplete="new-password" {...passwordForm.register("confirmPassword")} />
            </FormField>
            <Button type="submit" isLoading={changePassword.isPending}>
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>
    </AdminListPage>
  );
}