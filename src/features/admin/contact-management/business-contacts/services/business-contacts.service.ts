import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type {
  BusinessContact,
  BusinessContactStatus,
  CreateBusinessContactPayload,
  ListBusinessContactsQuery,
  UpdateBusinessContactPayload,
} from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import { normalizeBusinessContact, toApiCreateBusinessContactBody, toApiUpdateBusinessContactBody } from "@/features/admin/contact-management/business-contacts/utils/business-contact.mapper";
import type { ApiSuccessResponse } from "@/types/api.types";

function toListParams(query: ListBusinessContactsQuery) {
  const sortBy = query.sortBy ?? query.sort;
  const sortOrder = query.sortOrder ?? query.order;
  const perPage = query.perPage ?? query.limit;
  return {
    page: query.page,
    limit: perPage,
    perPage,
    search: query.search,
    businessCategoryId: query.businessCategoryId,
    status: query.status,
    sortBy,
    sortOrder,
    sort: sortBy,
    order: sortOrder,
  };
}

export const businessContactsService = {
  async list(params: ListBusinessContactsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessContact[]>>(
      apiEndpoints.businessContacts.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeBusinessContact(row)),
    };
  },

  async listActive() {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessContact[]>>(
      apiEndpoints.businessContacts.active
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeBusinessContact(row)),
    };
  },

  async getById(contactId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessContact>>(
      apiEndpoints.businessContacts.byId(contactId)
    );
    return { ...data, data: normalizeBusinessContact(data.data) };
  },

  async create(payload: CreateBusinessContactPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<BusinessContact>>(
      apiEndpoints.businessContacts.create,
      toApiCreateBusinessContactBody(payload)
    );
    return { ...data, data: normalizeBusinessContact(data.data) };
  },

  async update(contactId: string, payload: UpdateBusinessContactPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<BusinessContact>>(
      apiEndpoints.businessContacts.byId(contactId),
      toApiUpdateBusinessContactBody(payload)
    );
    return { ...data, data: normalizeBusinessContact(data.data) };
  },

  async setStatus(contactId: string, status: BusinessContactStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<BusinessContact>>(
      apiEndpoints.businessContacts.status(contactId),
      { status }
    );
    return { ...data, data: normalizeBusinessContact(data.data) };
  },

  async remove(contactId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.businessContacts.byId(contactId)
    );
    return data;
  },
};