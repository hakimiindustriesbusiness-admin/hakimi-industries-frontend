export type BusinessCategoryStatus = "active" | "inactive";

export interface BusinessCategoryAuditUser {
  _id?: string;
  name?: string;
  email?: string;
}

export interface BusinessCategory {
  _id: string;
  categoryCode: string;
  name: string;
  description?: string;
  sortOrder: number;
  status: BusinessCategoryStatus;
  createdAt: string;
  updatedAt: string;
  createdBy?: BusinessCategoryAuditUser | string | null;
  updatedBy?: BusinessCategoryAuditUser | string | null;
}

export type BusinessCategorySortField =
  | "sortOrder"
  | "createdAt"
  | "updatedAt"
  | "categoryCode"
  | "name";

export type BusinessCategorySortOrder = "asc" | "desc";

export interface ListBusinessCategoriesQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  status?: BusinessCategoryStatus;
  sort?: BusinessCategorySortField;
  order?: BusinessCategorySortOrder;
  sortBy?: BusinessCategorySortField;
  sortOrder?: BusinessCategorySortOrder;
}

export interface CreateBusinessCategoryPayload {
  name: string;
  description?: string;
  sortOrder?: number;
  status: BusinessCategoryStatus;
}

export interface UpdateBusinessCategoryPayload {
  name: string;
  description?: string;
  sortOrder: number;
  status: BusinessCategoryStatus;
}