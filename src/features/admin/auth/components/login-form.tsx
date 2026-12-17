"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HiOutlineArrowRight, HiOutlineLockClosed, HiOutlineEnvelope } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { loginSchema, type LoginFormValues } from "@/features/admin/auth/schemas/login.schema";
import { useLogin } from "@/features/admin/auth/hooks/use-login";
import { AdminAuthShell } from "@/components/layouts/admin-auth-shell";
import { BrandLogo } from "@/components/shared/brand-logo";
import { AuthFormBackLink } from "@/features/admin/auth/components/auth-form-back-link";
import { AuthFormHeader } from "@/features/admin/auth/components/auth-form-header";

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values);
  });

  return (
    <AdminAuthShell>
      <div className="admin-auth-form-card">
        <div className="admin-auth-form-body admin-auth-form-copy">
          <div className="admin-auth-mobile-logo-stage mb-6 hidden max-lg:flex">
            <div className="admin-auth-mobile-logo-plaque">
              <BrandLogo
                surface="light"
                size="md"
                bare
                priority
                className="admin-auth-mobile-logo-mark w-full justify-center"
              />
            </div>
          </div>

          <AuthFormHeader
            title="Welcome back"
            description="Sign in with your work email to manage orders, inventory, and team access."
          />

          <form className="admin-auth-form mt-6 sm:mt-7" onSubmit={onSubmit} noValidate>
            <div className="admin-auth-fields-group space-y-4">
              <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
                <div className="relative">
                  <HiOutlineEnvelope className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-secondary)]" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className="admin-auth-field w-full pl-10"
                    hasError={!!errors.email}
                    {...register("email")}
                  />
                </div>
              </FormField>

              <FormField label="Password" htmlFor="password" error={errors.password?.message} required>
                <div className="relative">
                  <HiOutlineLockClosed className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[var(--brand-secondary)]" />
                  <PasswordInput
                    id="password"
                    placeholder="Enter password"
                    className="w-full [&_input]:admin-auth-field [&_input]:w-full [&_input]:pl-10"
                    hasError={!!errors.password}
                    {...register("password")}
                  />
                </div>
              </FormField>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              className="admin-auth-submit-btn group mt-5 text-white"
              isLoading={isSubmitting || login.isPending}
            >
              <span className="inline-flex items-center gap-2">
                Sign in to continue
                {!login.isPending && !isSubmitting && (
                  <HiOutlineArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                )}
              </span>
            </Button>

            <AuthFormBackLink className="mt-4" />
          </form>
        </div>
      </div>
    </AdminAuthShell>
  );
}