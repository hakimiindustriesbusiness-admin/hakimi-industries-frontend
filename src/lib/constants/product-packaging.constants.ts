/** Permission module id — matches `navigation.config` child `product-packaging`. */
export const PRODUCT_PACKAGING_MODULE = "product-packaging" as const;

export const PACKAGING_UI = {
  showOnClientFieldLabel: "Storefront visibility",
  showOnClientTableHeader: "Storefront",
  showOnClientViewLabel: "Storefront visibility",
  showOnClientOn: "Visible",
  showOnClientOff: "Not visible",
  showOnClientAriaOn: "Visible on storefront",
  showOnClientAriaOff: "Not visible on storefront",
  isStandardFieldLabel: "Standard packaging",
  isStandardTableHeader: "Standard",
  isStandardViewLabel: "Standard packaging",
  isStandardOn: "Standard option",
  isStandardOff: "Not standard",
  isStandardAriaOn: "Standard packaging option",
  isStandardAriaOff: "Not a standard packaging option",
} as const;

export const PACKAGING_TYPE_VALUES = [
  "Packet",
  "Bag",
  "Box",
  "Carton",
  "Pouch",
  "Drum",
  "Bucket",
  "Bundle",
  "Other",
] as const;

export type PackagingTypeValue = (typeof PACKAGING_TYPE_VALUES)[number];

export const PACKAGING_TYPE_OPTIONS: ReadonlyArray<{
  value: PackagingTypeValue;
  label: string;
}> = [
  { value: "Packet", label: "Packet" },
  { value: "Bag", label: "Bag" },
  { value: "Box", label: "Box" },
  { value: "Carton", label: "Carton" },
  { value: "Pouch", label: "Pouch" },
  { value: "Drum", label: "Drum" },
  { value: "Bucket", label: "Bucket" },
  { value: "Bundle", label: "Bundle" },
  { value: "Other", label: "Other" },
];

export const PACKAGING_UNIT_VALUES = [
  "kg",
  "gram",
  "pieces",
  "dozen",
  "meter",
  "litre",
  "roll",
  "set",
] as const;

export type PackagingUnitValue = (typeof PACKAGING_UNIT_VALUES)[number];

export const PACKAGING_UNIT_OPTIONS: ReadonlyArray<{
  value: PackagingUnitValue;
  label: string;
}> = [
  { value: "kg", label: "kg" },
  { value: "gram", label: "gram" },
  { value: "pieces", label: "pieces" },
  { value: "dozen", label: "dozen" },
  { value: "meter", label: "meter" },
  { value: "litre", label: "litre" },
  { value: "roll", label: "roll" },
  { value: "set", label: "set" },
];