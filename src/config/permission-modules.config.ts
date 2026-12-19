import { adminNavigation } from "@/config/navigation.config";

export interface PermissionModuleOption {
  module: string;
  label: string;
}

export interface PermissionModuleGroup {
  label: string;
  options: PermissionModuleOption[];
}

export interface PermissionModuleCatalog {
  standalone: PermissionModuleOption[];
  groups: PermissionModuleGroup[];
}

/** Admin menu modules used for role permissions (derived from navigation). */
export function getPermissionModuleCatalog(): PermissionModuleCatalog {
  const standalone: PermissionModuleOption[] = [];
  const groups: PermissionModuleGroup[] = [];

  for (const item of adminNavigation) {
    if (item.children?.length) {
      groups.push({
        label: item.label,
        options: item.children.map((child) => ({
          module: child.id,
          label: child.label,
        })),
      });
      continue;
    }

    standalone.push({
      module: item.id,
      label: item.label,
    });
  }

  return { standalone, groups };
}

const moduleLabelById = (() => {
  const map = new Map<string, string>();
  const catalog = getPermissionModuleCatalog();
  for (const option of catalog.standalone) {
    map.set(option.module, option.label);
  }
  for (const group of catalog.groups) {
    for (const option of group.options) {
      map.set(option.module, option.label);
    }
  }
  return map;
})();

export function getRegisteredPermissionModuleIds(): string[] {
  const catalog = getPermissionModuleCatalog();
  const ids: string[] = [];
  for (const option of catalog.standalone) {
    ids.push(option.module);
  }
  for (const group of catalog.groups) {
    for (const option of group.options) {
      ids.push(option.module);
    }
  }
  return ids;
}

export function getPermissionModuleLabel(moduleId: string): string {
  return moduleLabelById.get(moduleId) ?? formatUnknownModuleLabel(moduleId);
}

function formatUnknownModuleLabel(moduleId: string): string {
  return moduleId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Registered modules first, then any legacy ids from existing roles/API. */
export function mergePermissionModuleIds(...extraLists: readonly string[][]): string[] {
  const merged = new Set(getRegisteredPermissionModuleIds());
  for (const list of extraLists) {
    for (const id of list) {
      if (id.trim()) merged.add(id);
    }
  }
  return Array.from(merged);
}

export function isRegisteredPermissionModule(moduleId: string): boolean {
  return moduleLabelById.has(moduleId);
}

export interface PermissionModuleTableSection {
  /** When set, renders a grouped section header row in the matrix. */
  title: string | null;
  modules: PermissionModuleOption[];
}

export function getPermissionModuleTableSections(
  legacyModuleIds: readonly string[] = []
): PermissionModuleTableSection[] {
  const catalog = getPermissionModuleCatalog();
  const sections: PermissionModuleTableSection[] = [];

  if (catalog.standalone.length > 0) {
    sections.push({ title: null, modules: catalog.standalone });
  }

  for (const group of catalog.groups) {
    sections.push({ title: group.label, modules: group.options });
  }

  const legacy = legacyModuleIds
    .filter((id) => id.trim() && !isRegisteredPermissionModule(id))
    .sort()
    .map((module) => ({
      module,
      label: getPermissionModuleLabel(module),
    }));

  if (legacy.length > 0) {
    sections.push({ title: "Other", modules: legacy });
  }

  return sections;
}