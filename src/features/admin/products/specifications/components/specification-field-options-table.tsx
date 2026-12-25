import type { SpecificationAttributeInput } from "@/features/admin/products/specifications/types/product-specification.types";
import { meaningfulSpecificationOptions } from "@/features/admin/products/specifications/utils/specification-display.utils";

export function SpecificationFieldOptionsTable({
  options,
}: {
  options: SpecificationAttributeInput["options"];
}) {
  const rows = meaningfulSpecificationOptions(options);
  if (rows.length === 0) {
    return <p className="admin-spec-field-readonly__options-empty">No options defined.</p>;
  }

  return (
    <div className="admin-spec-field-readonly__options-scroll">
      <table className="admin-spec-field-readonly__options-table">
        <thead>
          <tr>
            <th scope="col">Label</th>
            <th scope="col">Display label</th>
            <th scope="col">Stored value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((option, index) => (
            <tr key={`${option.value}-${index}`}>
              <td>{option.label?.trim() || "—"}</td>
              <td>{option.displayLabel?.trim() || "—"}</td>
              <td className="admin-spec-field-readonly__options-value">{option.value?.trim() || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}