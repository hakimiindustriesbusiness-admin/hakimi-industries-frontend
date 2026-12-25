import { ADMIN_TABLE_UI } from "@/lib/constants/admin-table-ui.constants";

/**
 * User-facing labels for product specifications (forms, lists, validation).
 * API payloads and types still use `attributes` on the backend.
 */
export const SPECIFICATION_UI = {
  sectionTitle: "Specification fields",
  field: "Field",
  fieldNumber: (index: number) => `Field ${index}`,
  addField: "Add field",
  addFieldBelow: "Add field below",
  moveFieldUp: "Move field up",
  moveFieldDown: "Move field down",
  removeField: (index: number) => `Remove field ${index}`,
  noFieldsYet: "No specification fields yet. Use",
  tableFieldNamesColumn: "Field names",
  tableNoOfActiveFields: ADMIN_TABLE_UI.noOf("active fields"),
  tableNoOfRequiredFields: ADMIN_TABLE_UI.noOf("required fields"),
  tableNoOfInactiveFields: ADMIN_TABLE_UI.noOf("inactive fields"),
  totalFields: "Total fields",
  requiredFields: "Required fields",
  viewSectionTitle: "Specification fields",
  previewTitle: "Preview",
  previewSubtitle: "How these fields will appear when collecting product data.",
  noActiveFields: "No active fields configured.",
  fieldDefinitionsTitle: "Field definitions",
  validation: {
    needOneActive: "Add at least one active specification field.",
    uniqueLabels: "Field labels must be unique.",
  },
} as const;