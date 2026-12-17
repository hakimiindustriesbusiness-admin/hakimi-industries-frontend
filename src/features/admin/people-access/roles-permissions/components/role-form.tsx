"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createRoleFormSchema,
  type CreateRoleFormValues,
} from "@/features/admin/people-access/roles-permissions/schemas/role.schema";
import {
  MODULE_ACTION_KEYS,
  MODULE_ACTION_LABELS,
  type ModulePermissionEntry,
  type PublicRole,
} from "@/features/admin/people-access/roles-permissions/types/role.types";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";

function emptyPermission(module: string): ModulePermissionEntry {
  return { module, read: false, write: false, view: false, delete: false, update: false };
}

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
  const [selectedModule, setSelectedModule] = useState(knownModules[0] ?? "");

  const form = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      isAllModuleAccessible: false,
      isActive: true,
      permissions: [],
    },
  });

  useEffect(() => {
    if (mode === "edit" && role) {
      form.reset({
        name: role.name,
        slug: role.slug,
        description: role.description ?? "",
        isAllModuleAccessible: role.isAllModuleAccessible,
        isActive: role.isActive,
        permissions: role.permissions ?? [],
      });
    }
  }, [mode, role, form, knownModules]);

  const permissions = useWatch({ control: form.control, name: "permissions" }) ?? [];
  const isAllModuleAccessible = useWatch({ control: form.control, name: "isAllModuleAccessible" }) ?? false;
  const isActive = useWatch({ control: form.control, name: "isActive" }) ?? true;

  const activeModule = knownModules.includes(selectedModule)
    ? selectedModule
    : (knownModules[0] ?? "");

  const upsertPermission = (entry: ModulePermissionEntry) => {
    const index = permissions.findIndex((p) => p.module === entry.module);
    if (index >= 0) {
      const next = [...permissions];
      next[index] = entry;
      form.setValue("permissions", next, { shouldValidate: true });
      return;
    }
    form.setValue("permissions", [...permissions, entry], { shouldValidate: true });
  };

  const currentEntry =
    permissions.find((p) => p.module === activeModule) ?? emptyPermission(activeModule);

  const submit = form.handleSubmit(onSubmit);

  return (
    <form id={formId} className="space-y-5" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" error={form.formState.errors.name?.message} required>
          <Input {...form.register("name")} />
        </FormField>
        {mode === "create" && (
          <FormField label="Slug" error={form.formState.errors.slug?.message} required>
            <Input {...form.register("slug")} />
          </FormField>
        )}
      </div>

      <FormField label="Description" error={form.formState.errors.description?.message}>
        <Textarea rows={3} {...form.register("description")} />
      </FormField>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={isAllModuleAccessible}
            onCheckedChange={(checked) => form.setValue("isAllModuleAccessible", checked)}
            label="All module access"
          />
          <span>All modules accessible</span>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={isActive}
            onCheckedChange={(checked) => form.setValue("isActive", checked)}
            label="Role active"
          />
          <span>Active role</span>
        </label>
      </div>

      {!isAllModuleAccessible && (
        <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--admin-border)] p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <FormField label="Module" className="flex-1">
              {knownModules.length > 0 ? (
                <Select value={activeModule} onChange={(e) => setSelectedModule(e.target.value)}>
                  {knownModules.map((module) => (
                    <option key={module} value={module}>
                      {module}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  value={activeModule}
                  onChange={(e) => setSelectedModule(e.target.value.toLowerCase())}
                  placeholder="module-name"
                />
              )}
            </FormField>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!activeModule.trim()) return;
                upsertPermission(emptyPermission(activeModule.trim()));
              }}
            >
              Add module
            </Button>
          </div>

          {activeModule && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {MODULE_ACTION_KEYS.map((action) => (
                <label key={action} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={currentEntry[action]}
                    onChange={(e) =>
                      upsertPermission({
                        ...currentEntry,
                        module: activeModule,
                        [action]: e.target.checked,
                      })
                    }
                  />
                  {MODULE_ACTION_LABELS[action]}
                </label>
              ))}
            </div>
          )}

          {permissions.length > 0 && (
            <div className="text-sm text-[var(--admin-muted)]">
              Configured modules: {permissions.map((p) => p.module).join(", ")}
            </div>
          )}

          {form.formState.errors.permissions?.message && (
            <p className="text-sm text-[var(--admin-danger)]">
              {String(form.formState.errors.permissions.message)}
            </p>
          )}
        </div>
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