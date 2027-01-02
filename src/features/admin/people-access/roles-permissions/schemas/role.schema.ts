import { z } from "zod";
import { MODULE_ACTION_KEYS } from "@/features/admin/people-access/roles-permissions/types/role.types";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug is required.")
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens.");

const modulePermissionEntrySchema = z.object({
  module: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z][a-z0-9-]*$/, "Invalid module name."),
  read: z.boolean(),
  write: z.boolean(),
  view: z.boolean(),
  delete: z.boolean(),
  update: z.boolean(),
});

const roleFormBaseSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  slug: slugSchema,
  description: z.string().trim().max(500).optional(),
  isAllModuleAccessible: z.boolean(),
  isActive: z.boolean(),
  isDefault: z.boolean(),
  permissions: z.array(modulePermissionEntrySchema),
});

function refineRolePermissions(
  data: z.infer<typeof roleFormBaseSchema>,
  ctx: z.RefinementCtx
) {
  if (data.isAllModuleAccessible) return;
  if (!data.permissions.length) {
    ctx.addIssue({
      code: "custom",
      message: "Add at least one module permission or enable all modules.",
      path: ["permissions"],
    });
  }
  for (const [index, entry] of data.permissions.entries()) {
    const hasAny = MODULE_ACTION_KEYS.some((key) => entry[key]);
    if (!hasAny) {
      ctx.addIssue({
        code: "custom",
        message: `Module "${entry.module}" needs at least one action.`,
        path: ["permissions", index],
      });
    }
  }
}

export const createRoleFormSchema = roleFormBaseSchema.superRefine(refineRolePermissions);

export type CreateRoleFormValues = z.infer<typeof createRoleFormSchema>;

export function createRoleFormDefaults(): CreateRoleFormValues {
  return {
    name: "",
    slug: "",
    description: "",
    isAllModuleAccessible: false,
    isActive: true,
    isDefault: false,
    permissions: [],
  };
}

export const updateRoleFormSchema = roleFormBaseSchema.partial({
  name: true,
  slug: true,
  isAllModuleAccessible: true,
  isActive: true,
  isDefault: true,
  permissions: true,
});

export type UpdateRoleFormValues = z.infer<typeof updateRoleFormSchema>;