import type {
  SpecificationAttribute,
  SpecificationFieldType,
  SpecificationOption,
} from "@/features/admin/products/specifications/types/product-specification.types";

export type ProductVariantStatus = "active" | "inactive";

export type VariantAttributeValue = string | number | boolean | string[];

export interface VariantAttributeDetail {
  code: string;
  label: string;
  displayValue: string;
  value: VariantAttributeValue;
  unit?: string;
}

export interface VariantProductOption {
  _id: string;
  name: string;
  productCode: string;
  categoryId: string;
  subcategoryId: string;
  categoryName?: string;
  subcategoryName?: string;
  status: "active" | "inactive";
}

export interface ProductVariant {
  _id: string;
  productId: string;
  variantCode: string;
  name: string;
  isDefault: boolean;
  status: ProductVariantStatus;
  sortOrder: number;
  attributes: Record<string, VariantAttributeValue>;
  attributeDetails?: VariantAttributeDetail[];
  createdAt: string;
  updatedAt: string;
  product?: {
    _id: string;
    name: string;
    productCode: string;
    categoryId: string;
    subcategoryId: string;
  };
  category?: { _id: string; name: string };
  subcategory?: { _id: string; name: string };
  categoryId?: string;
  subcategoryId?: string;
}

export interface VariantSpecificationDependsOn {
  attributeCode: string;
  values: string[];
}

export interface VariantSpecificationAttribute extends SpecificationAttribute {
  allowedValues?: number[];
  dependsOn?: VariantSpecificationDependsOn;
}

export interface VariantSpecificationsConfig {
  productId: string;
  attributes: VariantSpecificationAttribute[];
}

export type ProductVariantSortField =
  | "updatedAt"
  | "createdAt"
  | "sortOrder"
  | "variantCode"
  | "name";

export type ProductVariantSortOrder = "asc" | "desc";

export interface ListProductVariantsQuery {
  page?: number;
  perPage?: number;
  search?: string;
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  status?: ProductVariantStatus;
  isDefault?: boolean;
  sort?: ProductVariantSortField;
  order?: ProductVariantSortOrder;
}

export interface ListVariantProductOptionsQuery {
  page?: number;
  perPage?: number;
  search?: string;
}

export interface CreateProductVariantPayload {
  categoryId: string;
  subcategoryId: string;
  productId: string;
  variantName: string;
  isDefault?: boolean;
  sortOrder?: number;
  status?: ProductVariantStatus;
  attributes: Record<string, VariantAttributeValue>;
}

export interface UpdateProductVariantPayload {
  categoryId: string;
  subcategoryId: string;
  productId: string;
  variantName?: string;
  isDefault?: boolean;
  sortOrder?: number;
  status?: ProductVariantStatus;
  attributes?: Record<string, VariantAttributeValue>;
}

export type { SpecificationFieldType, SpecificationOption };