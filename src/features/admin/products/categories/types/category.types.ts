export interface CategoryImage {
  key: string;
  url: string;
  alt: string;
}

export interface CategoryParentSummary {
  _id: string;
  code: string;
  name: string;
  slug: string;
}

export interface PublicCategory {
  _id: string;
  code: string;
  name: string;
  slug: string;
  description?: string;
  parentId: string | null;
  image?: CategoryImage | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCategoryDetail extends PublicCategory {
  parent?: CategoryParentSummary | null;
  subcategoryCount?: number;
}

export type CategorySortField = "sortOrder" | "name" | "createdAt";
export type CategorySortOrder = "asc" | "desc";

export interface ListCategoriesQuery {
  page?: number;
  perPage?: number;
  search?: string;
  level?: "main" | "subcategory";
  parentId?: string;
  parentIds?: string[];
  isActive?: boolean;
  sort?: CategorySortField;
  order?: CategorySortOrder;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  parentId?: string | null;
  sortOrder?: number;
  image?: CategoryImage | null;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  parentId?: string | null;
  sortOrder?: number;
  image?: CategoryImage | null;
}