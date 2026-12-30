import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type {
  BusinessCategory,
  BusinessCategoryStatus,
  CreateBusinessCategoryPayload,
  ListBusinessCategoriesQuery,
  UpdateBusinessCategoryPayload,
} from "@/features/admin/contact-management/business-categories/types/business-category.types";
import {
  normalizeBusinessCategory,
  toApiCreateBusinessCategoryBody,
  toApiUpdateBusinessCategoryBody,
} from "@/features/admin/contact-management/business-categories/utils/business-category.mapper";
import type { ApiSuccessResponse } from "@/types/api.types";

function toListParams(query: ListBusinessCategoriesQuery) {
  const sortBy = query.sortBy ?? query.sort;
  const sortOrder = query.sortOrder ?? query.order;
  const perPage = query.perPage ?? query.limit;
  return {
    page: query.page,
    limit: perPage,
    perPage,
    search: query.search,
    status: query.status,
    sortBy,
    sortOrder,
    sort: sortBy,
    order: sortOrder,
  };
}

export const businessCategoriesService = {
  async list(params: ListBusinessCategoriesQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessCategory[]>>(
      apiEndpoints.businessCategories.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeBusinessCategory(row)),
    };
  },

  async listActive() {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessCategory[]>>(
      apiEndpoints.businessCategories.active
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeBusinessCategory(row)),
    };
  },

  async getById(categoryId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<BusinessCategory>>(
      apiEndpoints.businessCategories.byId(categoryId)
    );
    return { ...data, data: normalizeBusinessCategory(data.data) };
  },

  async create(payload: CreateBusinessCategoryPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<BusinessCategory>>(
      apiEndpoints.businessCategories.create,
      toApiCreateBusinessCategoryBody(payload)
    );
    return { ...data, data: normalizeBusinessCategory(data.data) };
  },

  async update(categoryId: string, payload: UpdateBusinessCategoryPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<BusinessCategory>>(
      apiEndpoints.businessCategories.byId(categoryId),
      toApiUpdateBusinessCategoryBody(payload)
    );
    return { ...data, data: normalizeBusinessCategory(data.data) };
  },

  async setStatus(categoryId: string, status: BusinessCategoryStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<BusinessCategory>>(
      apiEndpoints.businessCategories.status(categoryId),
      { status }
    );
    return { ...data, data: normalizeBusinessCategory(data.data) };
  },

  async remove(categoryId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.businessCategories.byId(categoryId)
    );
    return data;
  },
};