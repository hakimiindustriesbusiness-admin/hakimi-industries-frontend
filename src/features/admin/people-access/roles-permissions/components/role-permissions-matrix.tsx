"use client";

import { useMemo } from "react";
import {
  getPermissionModuleTableSections,
  type PermissionModuleTableSection,
} from "@/config/permission-modules.config";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ModuleAccessProgress } from "@/features/admin/people-access/roles-permissions/components/module-access-progress";
import {
  MODULE_ACTION_KEYS,
  PermissionMatrixAllColumnHeader,
  PermissionMatrixColumnHeader,
} from "@/features/admin/people-access/roles-permissions/components/permission-matrix-column-header";
import {
  MODULE_ACTION_LABELS,
  type ModuleActionKey,
  type ModulePermissionEntry,
} from "@/features/admin/people-access/roles-permissions/types/role.types";
import {
  applicableActionsForModule,
  hasFullMatrixAccess,
  isActionAllowedForModule,
  matrixAccessPercent,
  normalizeModulePermissionEntry,
} from "@/features/admin/people-access/roles-permissions/utils/module-access.utils";

function emptyPermission(module: string): ModulePermissionEntry {
  return { module, read: false, write: false, view: false, delete: false, update: false };
}

function hasAnyAction(entry: ModulePermissionEntry): boolean {
  return MODULE_ACTION_KEYS.some((key) => entry[key]);
}

function entryForModule(permissions: ModulePermissionEntry[], module: string): ModulePermissionEntry {
  return permissions.find((p) => p.module === module) ?? emptyPermission(module);
}

function upsertModuleEntry(
  permissions: ModulePermissionEntry[],
  entry: ModulePermissionEntry
): ModulePermissionEntry[] {
  const without = permissions.filter((p) => p.module !== entry.module);
  if (!hasAnyAction(entry)) return without;
  return [...without, entry];
}

function allModuleIdsFromSections(sections: PermissionModuleTableSection[]): string[] {
  return sections.flatMap((section) => section.modules.map((m) => m.module));
}

interface RolePermissionsMatrixProps {
  permissions: ModulePermissionEntry[];
  legacyModuleIds?: string[];
  onChange: (next: ModulePermissionEntry[]) => void;
  errorMessage?: string;
}

export function RolePermissionsMatrix({
  permissions,
  legacyModuleIds = [],
  onChange,
  errorMessage,
}: RolePermissionsMatrixProps) {
  const sections = useMemo(
    () => getPermissionModuleTableSections(legacyModuleIds),
    [legacyModuleIds]
  );
  const allModuleIds = useMemo(() => allModuleIdsFromSections(sections), [sections]);

  const setAction = (module: string, action: ModuleActionKey, checked: boolean) => {
    if (!isActionAllowedForModule(module, action)) return;
    const entry = entryForModule(permissions, module);
    const next = normalizeModulePermissionEntry({ ...entry, module, [action]: checked });
    onChange(upsertModuleEntry(permissions, next));
  };

  const setRowAll = (module: string, checked: boolean) => {
    const entry = emptyPermission(module);
    if (checked) {
      for (const action of applicableActionsForModule(module)) {
        entry[action] = true;
      }
    }
    onChange(upsertModuleEntry(permissions, normalizeModulePermissionEntry(entry)));
  };

  const rowAllChecked = (module: string) =>
    applicableActionsForModule(module).every((k) => entryForModule(permissions, module)[k]);

  const rowAnyChecked = (module: string) => hasAnyAction(entryForModule(permissions, module));

  const matrixFullAccess = hasFullMatrixAccess(permissions, allModuleIds);
  const matrixPercent = matrixAccessPercent(permissions, allModuleIds);

  return (
    <div className="admin-permissions-matrix">
      <div className="admin-permissions-matrix-header">
        <h3 className="admin-permissions-matrix-title">Permissions by module</h3>
        <ModuleAccessProgress
          percent={matrixPercent}
          fullAccess={matrixFullAccess}
          className="admin-permissions-matrix-progress"
        />
      </div>

      <Table variant="admin" className="admin-permissions-matrix-table">
        <colgroup>
          <col style={{ width: "38%" }} />
          {MODULE_ACTION_KEYS.map((action) => (
            <col key={action} style={{ width: "10%" }} />
          ))}
          <col style={{ width: "10%" }} />
        </colgroup>
        <TableHead>
          <TableRow>
            <TableHeader>Module</TableHeader>
            {MODULE_ACTION_KEYS.map((action) => (
              <TableHeader key={action} className="admin-permissions-matrix-check-col">
                <PermissionMatrixColumnHeader action={action} />
              </TableHeader>
            ))}
            <TableHeader className="admin-permissions-matrix-check-col">
              <PermissionMatrixAllColumnHeader />
            </TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {sections.map((section) => (
            <SectionRows
              key={section.title ?? section.modules.map((m) => m.module).join("-")}
              section={section}
              permissions={permissions}
              rowAllChecked={rowAllChecked}
              rowAnyChecked={rowAnyChecked}
              setAction={setAction}
              setRowAll={setRowAll}
            />
          ))}
        </TableBody>
      </Table>

      {errorMessage && <p className="admin-permissions-matrix-error">{errorMessage}</p>}
    </div>
  );
}

interface SectionRowsProps {
  section: PermissionModuleTableSection;
  permissions: ModulePermissionEntry[];
  rowAllChecked: (module: string) => boolean;
  rowAnyChecked: (module: string) => boolean;
  setAction: (module: string, action: ModuleActionKey, checked: boolean) => void;
  setRowAll: (module: string, checked: boolean) => void;
}

function SectionRows({
  section,
  permissions,
  rowAllChecked,
  rowAnyChecked,
  setAction,
  setRowAll,
}: SectionRowsProps) {
  return (
    <>
      {section.title && (
        <TableRow className="admin-permissions-matrix-section-row">
          <TableCell colSpan={MODULE_ACTION_KEYS.length + 2}>{section.title}</TableCell>
        </TableRow>
      )}
      {section.modules.map((moduleOption) => {
        const entry = entryForModule(permissions, moduleOption.module);
        const active = rowAnyChecked(moduleOption.module);

        return (
          <TableRow
            key={moduleOption.module}
            className={active ? "admin-permissions-matrix-row--active" : undefined}
          >
            <TableCell>
              <span className="admin-permissions-matrix-module-label">{moduleOption.label}</span>
            </TableCell>
            {MODULE_ACTION_KEYS.map((action) => {
              const allowed = isActionAllowedForModule(moduleOption.module, action);
              return (
                <TableCell key={action} className="admin-permissions-matrix-check-col">
                  <div className="admin-permissions-matrix-check-cell">
                    <Checkbox
                      checked={allowed ? entry[action] : false}
                      disabled={!allowed}
                      onChange={(e) => setAction(moduleOption.module, action, e.target.checked)}
                      aria-label={`${MODULE_ACTION_LABELS[action]} for ${moduleOption.label}`}
                    />
                  </div>
                </TableCell>
              );
            })}
            <TableCell className="admin-permissions-matrix-check-col">
              <div className="admin-permissions-matrix-check-cell">
                <Checkbox
                  checked={rowAllChecked(moduleOption.module)}
                  onChange={(e) => setRowAll(moduleOption.module, e.target.checked)}
                  aria-label={`All permissions for ${moduleOption.label}`}
                />
              </div>
            </TableCell>
          </TableRow>
        );
      })}
    </>
  );
}