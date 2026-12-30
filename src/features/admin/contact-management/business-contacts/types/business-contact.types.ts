export type BusinessContactStatus = "active" | "inactive";

export interface BusinessContactPostalAddress {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  stateCode: string | null;
  pincode: string | null;
  country: string | null;
}

export interface BusinessContactCategoryRef {
  _id: string;
  name: string;
  categoryCode?: string;
}

export interface BusinessContact {
  _id: string;
  contactCode: string;
  name: string;
  phoneNumber: string;
  email?: string;
  businessCategoryId: string;
  businessCategory?: BusinessContactCategoryRef | null;
  status: BusinessContactStatus;
  gstin?: string | null;
  billingAddress?: BusinessContactPostalAddress;
  shippingAddress?: BusinessContactPostalAddress;
  createdAt: string;
  updatedAt: string;
}

export type BusinessContactSortField =
  | "createdAt"
  | "updatedAt"
  | "contactCode"
  | "name"
  | "phoneNumber"
  | "email";

export type BusinessContactSortOrder = "asc" | "desc";

export interface ListBusinessContactsQuery {
  page?: number;
  perPage?: number;
  limit?: number;
  search?: string;
  businessCategoryId?: string;
  status?: BusinessContactStatus;
  sort?: BusinessContactSortField;
  order?: BusinessContactSortOrder;
  sortBy?: BusinessContactSortField;
  sortOrder?: BusinessContactSortOrder;
}

export interface CreateBusinessContactPayload {
  name: string;
  phoneNumber: string;
  businessCategoryId: string;
  email?: string;
  status: BusinessContactStatus;
}

export interface UpdateBusinessContactPayload {
  name: string;
  phoneNumber: string;
  businessCategoryId: string;
  email?: string;
  status: BusinessContactStatus;
}