import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  CreateProductSpecificationPayload,
  ListProductSpecificationsQuery,
  ProductSpecification,
  ProductSpecificationStatus,
  UpdateProductSpecificationPayload,
} from "@/features/admin/products/specifications/types/product-specification.types";
import {
  normalizeProductSpecification,
  toApiCreateProductSpecificationBody,
  toApiUpdateProductSpecificationBody,
} from "@/features/admin/products/specifications/utils/product-specification.mapper";

export const productSpecificationsService = {
  async list(params: ListProductSpecificationsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductSpecification[]>>(
      apiEndpoints.productSpecifications.list,
      { params }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeProductSpecification(row)),
    };
  },

  async getById(specificationId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductSpecification>>(
      apiEndpoints.productSpecifications.byId(specificationId)
    );
    return { ...data, data: normalizeProductSpecification(data.data) };
  },

  async getBySubcategory(subcategoryId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductSpecification | null>>(
      apiEndpoints.productSpecifications.bySubcategory(subcategoryId)
    );
    if (data.data == null) {
      return { ...data, data: null };
    }
    return { ...data, data: normalizeProductSpecification(data.data) };
  },

  async create(payload: CreateProductSpecificationPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<ProductSpecification>>(
      apiEndpoints.productSpecifications.create,
      toApiCreateProductSpecificationBody(payload)
    );
    return { ...data, data: normalizeProductSpecification(data.data) };
  },

  async update(specificationId: string, payload: UpdateProductSpecificationPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<ProductSpecification>>(
      apiEndpoints.productSpecifications.byId(specificationId),
      toApiUpdateProductSpecificationBody(payload)
    );
    return { ...data, data: normalizeProductSpecification(data.data) };
  },

  async setStatus(specificationId: string, status: ProductSpecificationStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<ProductSpecification>>(
      apiEndpoints.productSpecifications.status(specificationId),
      { status }
    );
    return { ...data, data: normalizeProductSpecification(data.data) };
  },

  async remove(specificationId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.productSpecifications.byId(specificationId)
    );
    return data;
  },
};