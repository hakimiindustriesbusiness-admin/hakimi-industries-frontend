import type { SpecificationAttributeInput } from "@/features/admin/products/specifications/types/product-specification.types";
import { specificationFieldConfigRows } from "@/features/admin/products/specifications/utils/specification-display.utils";

export function SpecificationFieldConfigTable({ attribute }: { attribute: SpecificationAttributeInput }) {
  const rows = specificationFieldConfigRows(attribute);

  return (
    <div className="admin-spec-field-readonly__config-table-wrap">
      <table className="admin-spec-field-readonly__config-table">
        <thead>
          <tr>
            <th scope="col">Label</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.label}</th>
              <td
                className={
                  row.id === "code"
                    ? "admin-spec-field-readonly__config-value--code"
                    : row.id === "placeholder"
                      ? "admin-spec-field-readonly__config-value--placeholder"
                      : undefined
                }
              >
                {row.id === "code" && row.value !== "—" ? <code>{row.value}</code> : row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}