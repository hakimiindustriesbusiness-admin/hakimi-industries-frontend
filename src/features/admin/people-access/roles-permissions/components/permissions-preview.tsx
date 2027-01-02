import {
  getPermissionModuleTableSections,
  isRegisteredPermissionModule,
  type PermissionModuleTableSection,
} from "@/config/permission-modules.config";
import { PermissionMatrixColumnHeader } from "@/features/admin/people-access/roles-permissions/components/permission-matrix-column-header";
import {
  MODULE_ACTION_KEYS,
  type ModulePermissionEntry,
} from "@/features/admin/people-access/roles-permissions/types/role.types";
import { isActionAllowedForModule } from "@/features/admin/people-access/roles-permissions/utils/module-access.utils";
import { HiOutlineCheck } from "react-icons/hi2";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";

function hasAnyAction(entry: ModulePermissionEntry): boolean {
  return MODULE_ACTION_KEYS.some((key) => entry[key]);
}

function sectionHasActiveModules(
  section: PermissionModuleTableSection,
  activeByModule: Map<string, ModulePermissionEntry>
): boolean {
  return section.modules.some((module) => activeByModule.has(module.module));
}

function PermissionPreviewSection({
  section,
  activeByModule,
}: {
  section: PermissionModuleTableSection;
  activeByModule: Map<string, ModulePermissionEntry>;
}) {
  const isNestedSection = Boolean(section.title);

  return (
    <>
      {section.title ? (
        <TableRow className="admin-role-view-permissions-section-row">
          <TableCell colSpan={MODULE_ACTION_KEYS.length + 1}>
            <span className="admin-role-view-permissions-section-title">{section.title}</span>
          </TableCell>
        </TableRow>
      ) : null}
      {section.modules
        .filter((module) => activeByModule.has(module.module))
        .map((module) => {
          const entry = activeByModule.get(module.module)!;
          const isNested = isNestedSection;
          return (
            <TableRow
              key={module.module}
              className={cn(
                "admin-role-view-permissions-row",
                isNested
                  ? "admin-role-view-permissions-row--nested"
                  : "admin-role-view-permissions-row--root"
              )}
            >
              <TableCell className="admin-role-view-permissions-module-col">
                <span
                  className={cn(
                    "admin-role-view-permissions-module-label",
                    isNested
                      ? "admin-role-view-permissions-module-label--nested"
                      : "admin-role-view-permissions-module-label--root"
                  )}
                >
                  {module.label}
                </span>
              </TableCell>
              {MODULE_ACTION_KEYS.map((action) => {
                const allowed = isActionAllowedForModule(module.module, action);
                const granted = allowed && entry[action];
                return (
                  <TableCell key={action} className="admin-permissions-matrix-check-col">
                    {granted ? (
                      <span className="admin-permissions-matrix-readonly-check" aria-label="Allowed">
                        <HiOutlineCheck aria-hidden />
                      </span>
                    ) : (
                      <span
                        className={
                          allowed
                            ? "admin-permissions-matrix-off"
                            : "admin-permissions-matrix-off admin-permissions-matrix-off--na"
                        }
                        aria-hidden
                      >
                        —
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          );
        })}
    </>
  );
}

export function PermissionsPreview({ permissions }: { permissions: ModulePermissionEntry[] }) {
  const active = permissions.filter(hasAnyAction);
  if (active.length === 0) {
    return (
      <p className="admin-role-view-permissions-empty">No module permissions configured.</p>
    );
  }

  const activeByModule = new Map(active.map((entry) => [entry.module, entry]));
  const legacyIds = active.map((p) => p.module).filter((id) => !isRegisteredPermissionModule(id));
  const sections = getPermissionModuleTableSections(legacyIds);

  return (
    <div className="admin-permissions-matrix admin-permissions-matrix--readonly admin-permissions-matrix--embedded admin-permissions-matrix--role-view">
      <div className="admin-table-scroll admin-role-view-permissions-scroll">
        <Table
          variant="admin"
          className="admin-permissions-matrix-table admin-role-view-permissions-table"
        >
          <colgroup>
            <col style={{ width: "44%" }} />
            {MODULE_ACTION_KEYS.map((action) => (
              <col key={action} style={{ width: "11.2%" }} />
            ))}
          </colgroup>
          <TableHead>
            <TableRow>
              <TableHeader>Module</TableHeader>
              {MODULE_ACTION_KEYS.map((action) => (
                <TableHeader key={action} className="admin-permissions-matrix-check-col">
                  <PermissionMatrixColumnHeader action={action} />
                </TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {sections.map((section) =>
              sectionHasActiveModules(section, activeByModule) ? (
                <PermissionPreviewSection
                  key={section.title ?? section.modules.map((m) => m.module).join("-")}
                  section={section}
                  activeByModule={activeByModule}
                />
              ) : null
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}