"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import {
  firstLoginChangePasswordFormSchema,
  type FirstLoginChangePasswordFormValues,
} from "@/features/admin/auth/schemas/change-password.schema";
import { authService } from "@/features/admin/auth/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminAuthShell } from "@/components/layouts/admin-auth-shell";
import { AuthFormBackLink } from "@/features/admin/auth/components/auth-form-back-link";
import { AuthFormHeader } from "@/features/admin/auth/components/auth-form-header";

export function ChangePasswordForm() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const user = useAuthStore((s) => s.user);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FirstLoginChangePasswordFormValues>({
    resolver: zodResolver(firstLoginChangePasswordFormSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: FirstLoginChangePasswordFormValues) =>
      authService.firstLoginChangePassword({
        currentPassword: values.currentPassword,
        newPassword: values.password,
      }),
    onSuccess: (response) => {
      setSession(response.data.user, false);
      router.replace(adminRoutes.overview);
    },
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <AdminAuthShell panelTagline="Set a new password to continue">
      <div className="admin-auth-form-card">
        <div className="admin-auth-form-body admin-auth-form-copy">
          <AuthFormHeader
            badge="Account security"
            title="New password"
            description={
              user?.isTemporaryPassword
                ? "Required before you can open the dashboard."
                : "Choose a strong password for your account."
            }
          />

          <form className="admin-auth-form mt-6 sm:mt-7" onSubmit={onSubmit}>
            <div className="admin-auth-fields-group space-y-4">
              <FormField
                label="Current password"
                htmlFor="currentPassword"
                error={errors.currentPassword?.message}
                required
              >
                <PasswordInput
                  id="currentPassword"
                  className="[&_input]:admin-auth-field"
                  hasError={!!errors.currentPassword}
                  {...register("currentPassword")}
                />
              </FormField>

              <FormField label="New password" htmlFor="password" error={errors.password?.message} required>
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  className="[&_input]:admin-auth-field"
                  hasError={!!errors.password}
                  {...register("password")}
                />
              </FormField>

              <FormField
                label="Confirm password"
                htmlFor="confirmPassword"
                error={errors.confirmPassword?.message}
                required
              >
                <PasswordInput
                  id="confirmPassword"
                  autoComplete="new-password"
                  className="[&_input]:admin-auth-field"
                  hasError={!!errors.confirmPassword}
                  {...register("confirmPassword")}
                />
              </FormField>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              className="admin-auth-submit-btn mt-5 text-white"
              isLoading={isSubmitting || mutation.isPending}
            >
              Save and continue
            </Button>

            <AuthFormBackLink className="mt-4" />
          </form>
        </div>
      </div>
    </AdminAuthShell>
  );
}