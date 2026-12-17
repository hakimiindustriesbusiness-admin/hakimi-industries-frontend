import type { PublicRole } from "@/features/admin/people-access/roles-permissions/types/role.types";

/** Interim helper until backend exposes a dedicated module registry endpoint. */
export function collectKnownModulesFromRoles(roles: PublicRole[]): string[] {
  const modules = new Set<string>();
  for (const role of roles) {
    role.permissions?.forEach((entry) => modules.add(entry.module));
  }
  return Array.from(modules).sort();
}