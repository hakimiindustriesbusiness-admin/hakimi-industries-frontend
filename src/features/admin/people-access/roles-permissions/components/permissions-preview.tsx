import {
  getPermissionModuleTableSections,
  isRegisteredPermissionModule,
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

function hasAnyAction(entry: ModulePermissionEntry): boolean {
  return MODULE_ACTION_KEYS.some((key) => entry[key]);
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

  const rows = sections.flatMap((section) =>
    section.modules
      .filter((module) => activeByModule.has(module.module))
      .map((module) => ({
        label: module.label,
        moduleId: module.module,
        entry: activeByModule.get(module.module)!,
      }))
  );

  return (
    <div className="admin-permissions-matrix admin-permissions-matrix--readonly admin-permissions-matrix--embedded">
      <Table variant="admin" className="admin-permissions-matrix-table">
        <colgroup>
          <col style={{ width: "42%" }} />
          {MODULE_ACTION_KEYS.map((action) => (
            <col key={action} style={{ width: "11.6%" }} />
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
          {rows.map((row) => (
            <TableRow key={row.entry.module} className="admin-permissions-matrix-row--active">
              <TableCell>
                <span className="admin-permissions-matrix-module-label">{row.label}</span>
              </TableCell>
              {MODULE_ACTION_KEYS.map((action) => {
                const allowed = isActionAllowedForModule(row.moduleId, action);
                const granted = allowed && row.entry[action];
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
          ))}
        </TableBody>
      </Table>
    </div>
  );
}