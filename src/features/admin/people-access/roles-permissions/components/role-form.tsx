"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createRoleFormDefaults,
  createRoleFormSchema,
  type CreateRoleFormValues,
} from "@/features/admin/people-access/roles-permissions/schemas/role.schema";
import type { PublicRole } from "@/features/admin/people-access/roles-permissions/types/role.types";
import { isRegisteredPermissionModule } from "@/config/permission-modules.config";
import { RolePermissionsMatrix } from "@/features/admin/people-access/roles-permissions/components/role-permissions-matrix";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

interface RoleFormProps {
  mode: "create" | "edit";
  role?: PublicRole;
  knownModules: string[];
  isSubmitting: boolean;
  onSubmit: (values: CreateRoleFormValues) => void | Promise<void>;
  formId?: string;
  footer?: ReactNode;
}

export function RoleForm({
  mode,
  role,
  knownModules,
  isSubmitting,
  onSubmit,
  formId,
  footer,
}: RoleFormProps) {
  const pathname = usePathname();
  const legacyModuleIds = useMemo(() => {
    const ids = new Set<string>();
    for (const id of knownModules) {
      if (!isRegisteredPermissionModule(id)) ids.add(id);
    }
    for (const entry of role?.permissions ?? []) {
      if (!isRegisteredPermissionModule(entry.module)) ids.add(entry.module);
    }
    return Array.from(ids).sort();
  }, [knownModules, role?.permissions]);

  const form = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleFormSchema),
    defaultValues: createRoleFormDefaults(),
  });

  useEffect(() => {
    if (mode === "create") {
      form.reset(createRoleFormDefaults());
      return;
    }
    if (role) {
      form.reset({
        name: role.name,
        slug: role.slug,
        description: role.description ?? "",
        isAllModuleAccessible: role.isAllModuleAccessible,
        isActive: role.isActive,
        isDefault: role.isDefault ?? false,
        permissions: role.permissions ?? [],
      });
    }
  }, [mode, role, form, pathname]);

  const permissions = useWatch({ control: form.control, name: "permissions" }) ?? [];
  const isAllModuleAccessible = useWatch({ control: form.control, name: "isAllModuleAccessible" }) ?? false;
  const isActive = useWatch({ control: form.control, name: "isActive" }) ?? true;
  const isDefault = useWatch({ control: form.control, name: "isDefault" }) ?? false;

  const submit = form.handleSubmit(onSubmit);

  return (
    <form id={formId} className="admin-record-form space-y-6" onSubmit={submit}>
      <div className="admin-record-form-grid">
        <FormField label="Name" error={form.formState.errors.name?.message} required>
          <Input {...form.register("name")} />
        </FormField>
        <FormField label="Slug" error={form.formState.errors.slug?.message} required>
          <Input {...form.register("slug")} />
        </FormField>
        <FormField
          label="Description"
          error={form.formState.errors.description?.message}
          className="admin-record-form-span-full"
        >
          <Textarea rows={3} {...form.register("description")} />
        </FormField>
      </div>

      <div className="admin-role-form-toggles">
        <label className="admin-role-form-toggle">
          <Switch
            checked={isAllModuleAccessible}
            onCheckedChange={(checked) => form.setValue("isAllModuleAccessible", checked)}
            label="All module access"
          />
          <span className="admin-role-form-toggle-title">All modules accessible</span>
        </label>
        <label className="admin-role-form-toggle">
          <Switch
            checked={isActive}
            onCheckedChange={(checked) => form.setValue("isActive", checked)}
            label="Role active"
          />
          <span className="admin-role-form-toggle-title">Active role</span>
        </label>
        <label className="admin-role-form-toggle">
          <Switch
            checked={isDefault}
            onCheckedChange={(checked) => form.setValue("isDefault", checked)}
            label="Default role"
          />
          <span className="admin-role-form-toggle-title">Default role</span>
        </label>
      </div>

      {!isAllModuleAccessible && (
        <RolePermissionsMatrix
          permissions={permissions}
          legacyModuleIds={legacyModuleIds}
          onChange={(next) => form.setValue("permissions", next, { shouldValidate: true })}
          errorMessage={
            form.formState.errors.permissions?.message
              ? String(form.formState.errors.permissions.message)
              : undefined
          }
        />
      )}

      {footer ?? (
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSubmitting}>
            Save role
          </Button>
        </div>
      )}
    </form>
  );
}