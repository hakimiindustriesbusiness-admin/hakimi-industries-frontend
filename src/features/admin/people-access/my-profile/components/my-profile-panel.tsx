"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineCheckCircle,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineShieldCheck,
  HiOutlineUser,
  HiOutlineXCircle,
} from "react-icons/hi2";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthMeQuery } from "@/features/admin/auth/hooks/use-auth";
import { AdminListPage } from "@/components/shared/admin-list-page";
import { AdminProfilePhoto } from "@/components/shared/admin-profile-photo";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { PermissionsPreview } from "@/features/admin/people-access/roles-permissions/components/permissions-preview";
import { RoleFullAccessSummary } from "@/features/admin/people-access/roles-permissions/components/role-full-access-summary";
import type { ModulePermissionEntry } from "@/features/admin/people-access/roles-permissions/types/role.types";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { formatPhoneDisplay, parseStoredPhone } from "@/lib/utils/phone";
import {
  phoneNumberPayloadFromForm,
  updateUserFormSchema,
  type UpdateUserFormValues,
} from "@/features/admin/people-access/users/schemas/user.schema";
import { profileImageFieldError } from "@/features/admin/people-access/users/utils/form-errors";
import { usersService } from "@/features/admin/people-access/users/services/users.service";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { toastSuccess } from "@/lib/feedback/toast";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { rolesService } from "@/features/admin/people-access/roles-permissions/services/roles.service";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/auth-helpers";
import type { UserProfileImage } from "@/features/admin/auth/types/auth.types";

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
      profileImage: user?.profileImage ?? null,
    },
  });

  const profileImage = useWatch({ control: profileForm.control, name: "profileImage" });

  const persistedProfileKey =
    serverProfileKey && !hiddenServerProfileKeys.has(serverProfileKey) ? serverProfileKey : null;
  const profileClearedOnServer =
    serverProfileKey != null && hiddenServerProfileKeys.has(serverProfileKey) && !profileImage;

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
      const profileDirty = profileForm.getFieldState("profileImage").isDirty;
      const body =
        profileDirty && values.profileImage?.key != null
          ? { ...payload, profileImage: values.profileImage }
          : profileClearedOnServer
            ? { ...payload, profileImage: null }
            : payload;
      return usersService.update(user!._id, body);
    },
    onSuccess: (response) => {
      setSession(response.data, false);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toastSuccess("Profile updated.");
    },
  });

  if (!user) {
    return null;
  }

  const displayName = getUserDisplayName(user.firstName, user.lastName);
  const heroProfileImage: UserProfileImage | null | undefined =
    profileImage ?? user.profileImage ?? null;
  const role = roleQuery.data?.data;
  const permissions = (role?.permissions ?? []) as ModulePermissionEntry[];

  return (
    <AdminListPage title="My profile" className="admin-profile-page">
      <section className="admin-profile-hero" aria-label="Profile summary">
        <div className="admin-profile-hero-layout">
          <div className="admin-profile-hero-media">
            {heroProfileImage?.key ? (
              <AdminProfilePhoto profileImage={heroProfileImage} variant="hero" emptyLabel="" />
            ) : (
              <span className="admin-profile-hero-initials" aria-hidden>
                {getUserInitials(user.firstName, user.lastName)}
              </span>
            )}
          </div>

          <div className="admin-profile-hero-content">
            <div className="admin-profile-hero-title-row">
              <h2 className="admin-profile-hero-name">{displayName}</h2>
              <div className="admin-profile-hero-badges">
                {user.role?.name ? (
                  <span className="admin-profile-hero-badge admin-profile-hero-badge--role">
                    <HiOutlineShieldCheck aria-hidden className="admin-profile-hero-badge-icon" />
                    {user.role.name}
                  </span>
                ) : null}
                <span
                  className={
                    user.isActive
                      ? "admin-profile-hero-badge admin-profile-hero-badge--status-active"
                      : "admin-profile-hero-badge admin-profile-hero-badge--status-inactive"
                  }
                >
                  {user.isActive ? (
                    <HiOutlineCheckCircle aria-hidden className="admin-profile-hero-badge-icon" />
                  ) : (
                    <HiOutlineXCircle aria-hidden className="admin-profile-hero-badge-icon" />
                  )}
                  {user.isActive ? (
                    <>
                      <span className="admin-profile-hero-status-dot" aria-hidden />
                      Active
                    </>
                  ) : (
                    "Inactive"
                  )}
                </span>
              </div>
            </div>

            <ul className="admin-profile-hero-contacts">
              <li>
                <span className="admin-profile-hero-contact-icon-wrap" aria-hidden>
                  <HiOutlineEnvelope className="h-4 w-4" />
                </span>
                <span className="admin-profile-hero-contact-text">{user.email}</span>
              </li>
              {user.phoneNumber ? (
                <li>
                  <span className="admin-profile-hero-contact-icon-wrap" aria-hidden>
                    <HiOutlinePhone className="h-4 w-4" />
                  </span>
                  <span className="admin-profile-hero-contact-text">
                    {formatPhoneDisplay(user.phoneNumber)}
                  </span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </section>

      <section className="admin-profile-section">
        <header className="admin-profile-section-header">
          <span className="admin-profile-section-icon" aria-hidden>
            <HiOutlineUser className="h-5 w-5" />
          </span>
          <div>
            <h3 className="admin-profile-section-title">Personal information</h3>
          </div>
        </header>
        <form
          className="admin-profile-section-body admin-record-form"
          noValidate
          onSubmit={profileForm.handleSubmit((values) => updateProfile.mutate(values))}
        >
          <AdminRecordFormGrid>
            <FormField label="Email" className="admin-record-form-span-full">
              <Input value={user.email} disabled className="admin-input-readonly" />
            </FormField>
            <FormField
              label="First name"
              error={profileForm.formState.errors.firstName?.message}
              required
            >
              <Input
                {...profileForm.register("firstName")}
                maxLength={200}
                hasError={!!profileForm.formState.errors.firstName}
              />
            </FormField>
            <FormField label="Last name" error={profileForm.formState.errors.lastName?.message} required>
              <Input
                {...profileForm.register("lastName")}
                maxLength={200}
                hasError={!!profileForm.formState.errors.lastName}
              />
            </FormField>
            <AdminPhoneFormField
              className="admin-record-form-span-full"
              control={profileForm.control}
              setValue={profileForm.setValue}
              errors={profileForm.formState.errors}
              countryCodeName="phoneCountryCode"
              nationalNumberName="phoneNumber"
              required
            />
            <FormField
              className="admin-record-form-span-full"
              label="Profile photo"
              error={profileImageFieldError(profileForm.formState.errors)}
            >
              <AdminMediaImageUpload
                module={MEDIA_MODULES.users}
                value={profileImage}
                previewSize="large"
                hasError={!!profileForm.formState.errors.profileImage}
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
          </AdminRecordFormGrid>
          <footer className="admin-profile-section-footer">
            <Button type="submit" isLoading={updateProfile.isPending}>
              Save changes
            </Button>
          </footer>
        </form>
      </section>

      <section className="admin-profile-section admin-profile-section--access">
        <header className="admin-profile-section-header">
          <span className="admin-profile-section-icon" aria-hidden>
            <HiOutlineShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h3 className="admin-profile-section-title">Access & permissions</h3>
          </div>
        </header>
        <div className="admin-profile-section-body">
          {roleQuery.isLoading && <Skeleton className="admin-profile-permissions-skeleton" />}
          {roleQuery.isError && (
            <ErrorState message="Unable to load role permissions." title="Permissions unavailable" />
          )}
          {role?.isAllModuleAccessible ? (
            <RoleFullAccessSummary description="You can use every area of the admin panel." />
          ) : null}
          {role && !role.isAllModuleAccessible && permissions.length > 0 ? (
            <div className="admin-profile-permissions-table">
              <h4 className="admin-profile-permissions-table-title">Permissions by module</h4>
              <PermissionsPreview permissions={permissions} />
            </div>
          ) : null}
        </div>
      </section>
    </AdminListPage>
  );
}