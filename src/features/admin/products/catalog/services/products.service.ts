import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  AdminProduct,
  CreateProductPayload,
  ListProductsQuery,
  ProductStatus,
  UpdateProductPayload,
} from "@/features/admin/products/catalog/types/product.types";
import {
  normalizeProductDetail,
  toApiCreateProductBody,
  toApiUpdateProductBody,
} from "@/features/admin/products/catalog/utils/product.mapper";

export const productsService = {
  async list(params: ListProductsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<AdminProduct[]>>(
      apiEndpoints.products.list,
      { params }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeProductDetail(row)),
    };
  },

  async getById(productId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<AdminProduct>>(
      apiEndpoints.products.byId(productId)
    );
    return { ...data, data: normalizeProductDetail(data.data) };
  },

  async create(payload: CreateProductPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<AdminProduct>>(
      apiEndpoints.products.create,
      toApiCreateProductBody(payload)
    );
    return { ...data, data: normalizeProductDetail(data.data) };
  },

  async update(productId: string, payload: UpdateProductPayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<AdminProduct>>(
      apiEndpoints.products.byId(productId),
      toApiUpdateProductBody(payload)
    );
    return { ...data, data: normalizeProductDetail(data.data) };
  },

  async setStatus(productId: string, status: ProductStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<AdminProduct>>(
      apiEndpoints.products.status(productId),
      { status }
    );
    return { ...data, data: normalizeProductDetail(data.data) };
  },

  async remove(productId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.products.byId(productId)
    );
    return data;
  },
};