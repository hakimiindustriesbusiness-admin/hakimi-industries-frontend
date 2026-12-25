import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  CreateCategoryPayload,
  ListCategoriesQuery,
  PublicCategoryDetail,
  UpdateCategoryPayload,
} from "@/features/admin/products/categories/types/category.types";
import {
  normalizeCategoryDetail,
  toApiCreateCategoryBody,
  toApiUpdateCategoryBody,
} from "@/features/admin/products/categories/utils/category.mapper";

export const categoriesService = {
  async list(params: ListCategoriesQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicCategoryDetail[]>>(
      apiEndpoints.categories.list,
      { params }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeCategoryDetail(row)),
    };
  },

  async getById(categoryId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicCategoryDetail>>(
      apiEndpoints.categories.byId(categoryId)
    );
    return { ...data, data: normalizeCategoryDetail(data.data) };
  },

  async create(payload: CreateCategoryPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<PublicCategoryDetail>>(
      apiEndpoints.categories.create,
      toApiCreateCategoryBody(payload)
    );
    return { ...data, data: normalizeCategoryDetail(data.data) };
  },

  async update(categoryId: string, payload: UpdateCategoryPayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<PublicCategoryDetail>>(
      apiEndpoints.categories.byId(categoryId),
      toApiUpdateCategoryBody(payload)
    );
    return { ...data, data: normalizeCategoryDetail(data.data) };
  },

  async setStatus(categoryId: string, isActive: boolean) {
    const { data } = await apiClient.patch<ApiSuccessResponse<PublicCategoryDetail>>(
      apiEndpoints.categories.status(categoryId),
      { isActive }
    );
    return { ...data, data: normalizeCategoryDetail(data.data) };
  },

  async remove(categoryId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.categories.byId(categoryId)
    );
    return data;
  },
};