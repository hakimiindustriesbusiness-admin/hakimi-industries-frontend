import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  CreateProductPackagingPayload,
  ListProductPackagingQuery,
  ProductPackaging,
  ProductPackagingStatus,
  UpdateProductPackagingPayload,
} from "@/features/admin/sales/product-packaging/types/product-packaging.types";
import {
  normalizeProductPackaging,
  toApiCreateProductPackagingBody,
  toApiUpdateProductPackagingBody,
} from "@/features/admin/sales/product-packaging/utils/product-packaging.mapper";

function toListParams(query: ListProductPackagingQuery) {
  const sortBy = query.sortBy ?? query.sort;
  const sortOrder = query.sortOrder ?? query.order;
  const perPage = query.perPage ?? query.limit;
  return {
    page: query.page,
    limit: perPage,
    perPage,
    search: query.search,
    productId: query.productId,
    variantId: query.variantId,
    packagingType: query.packagingType,
    unit: query.unit,
    status: query.status,
    sortBy,
    sortOrder,
    sort: sortBy,
    order: sortOrder,
  };
}

export const productPackagingService = {
  async list(params: ListProductPackagingQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductPackaging[]>>(
      apiEndpoints.productPackaging.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeProductPackaging(row)),
    };
  },

  async listByVariant(variantId: string, status?: ProductPackagingStatus) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductPackaging[]>>(
      apiEndpoints.productPackaging.byVariant(variantId),
      { params: status ? { status } : undefined }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeProductPackaging(row)),
    };
  },

  async getById(packagingId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductPackaging>>(
      apiEndpoints.productPackaging.byId(packagingId)
    );
    return { ...data, data: normalizeProductPackaging(data.data) };
  },

  async create(payload: CreateProductPackagingPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<ProductPackaging>>(
      apiEndpoints.productPackaging.create,
      toApiCreateProductPackagingBody(payload)
    );
    return { ...data, data: normalizeProductPackaging(data.data) };
  },

  async update(packagingId: string, payload: UpdateProductPackagingPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<ProductPackaging>>(
      apiEndpoints.productPackaging.byId(packagingId),
      toApiUpdateProductPackagingBody(payload)
    );
    return { ...data, data: normalizeProductPackaging(data.data) };
  },

  async setStatus(packagingId: string, status: ProductPackagingStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<ProductPackaging>>(
      apiEndpoints.productPackaging.status(packagingId),
      { status }
    );
    return { ...data, data: normalizeProductPackaging(data.data) };
  },

  async remove(packagingId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.productPackaging.byId(packagingId)
    );
    return data;
  },
};