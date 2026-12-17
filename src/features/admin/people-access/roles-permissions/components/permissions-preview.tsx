import { Badge } from "@/components/ui/badge";
import {
  MODULE_ACTION_KEYS,
  MODULE_ACTION_LABELS,
  type ModulePermissionEntry,
} from "@/features/admin/people-access/roles-permissions/types/role.types";

export function PermissionsPreview({ permissions }: { permissions: ModulePermissionEntry[] }) {
  return (
    <div className="space-y-2 text-xs">
      {permissions.map((entry) => (
        <div key={entry.module} className="flex flex-wrap gap-1">
          <span className="font-medium">{entry.module}:</span>
          {MODULE_ACTION_KEYS.filter((k) => entry[k]).map((k) => (
            <Badge key={k} variant="default">
              {MODULE_ACTION_LABELS[k]}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  );
}