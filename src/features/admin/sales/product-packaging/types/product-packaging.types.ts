export type ProductPackagingStatus = "active" | "inactive";

export interface PackagingImage {
  key: string;
  url: string;
  alt?: string;
}

export interface PackagingAuditUser {
  _id?: string;
  name?: string;
  email?: string;
}

export interface ProductPackaging {
  _id: string;
  packagingCode: string;
  packagingOption: string;
  packagingType: string;
  quantity: number;
  unit: string;
  sortOrder: number;
  status: ProductPackagingStatus;
  showOnClient: boolean;
  isStandard: boolean;
  image?: PackagingImage | null;
  productId?: string;
  variantId?: string;
  product?: {
    _id: string;
    name: string;
    productCode?: string;
  };
  variant?: {
    _id: string;
    name: string;
    variantCode?: string;
  };
  createdAt: string;
  updatedAt: string;
  createdBy?: PackagingAuditUser | string | null;
  updatedBy?: PackagingAuditUser | string | null;
  /** When true, UI should warn before delete. */
  referencedInFinalizedQuotations?: boolean;
  finalizedQuotationCount?: number;
}

export type ProductPackagingSortField =
  | "updatedAt"
  | "createdAt"
  | "sortOrder"
  | "packagingCode"
  | "packagingOption"
  | "quantity";

export type ProductPackagingSortOrder = "asc" | "desc";

export interface ListProductPackagingQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  productId?: string;
  variantId?: string;
  packagingType?: string;
  unit?: string;
  status?: ProductPackagingStatus;
  sort?: ProductPackagingSortField;
  order?: ProductPackagingSortOrder;
  sortBy?: ProductPackagingSortField;
  sortOrder?: ProductPackagingSortOrder;
}

export interface CreateProductPackagingPayload {
  productId?: string;
  variantId?: string;
  packagingOption: string;
  packagingType: string;
  quantity: number;
  unit: string;
  sortOrder?: number;
  status?: ProductPackagingStatus;
  showOnClient?: boolean;
  isStandard?: boolean;
  image: PackagingImage;
}

export interface UpdateProductPackagingPayload {
  productId?: string;
  variantId?: string;
  packagingOption?: string;
  packagingType?: string;
  quantity?: number;
  unit?: string;
  sortOrder?: number;
  status?: ProductPackagingStatus;
  showOnClient?: boolean;
  isStandard?: boolean;
  image?: PackagingImage | null;
}