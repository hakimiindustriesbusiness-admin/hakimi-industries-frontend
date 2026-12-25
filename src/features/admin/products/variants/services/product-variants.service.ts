import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  CreateProductVariantPayload,
  ListProductVariantsQuery,
  ListVariantProductOptionsQuery,
  ProductVariant,
  ProductVariantStatus,
  UpdateProductVariantPayload,
  VariantProductOption,
  VariantSpecificationsConfig,
} from "@/features/admin/products/variants/types/product-variant.types";
import {
  normalizeProductVariant,
  normalizeVariantProductOption,
  normalizeVariantSpecificationsConfig,
  toApiVariantAttributesBody,
} from "@/features/admin/products/variants/utils/product-variant.mapper";

export const productVariantsService = {
  async list(params: ListProductVariantsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductVariant[]>>(
      apiEndpoints.productVariants.list,
      { params }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeProductVariant(row)),
    };
  },

  async listProductOptions(params: ListVariantProductOptionsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<VariantProductOption[]>>(
      apiEndpoints.productVariants.productOptions,
      { params }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeVariantProductOption(row)),
    };
  },

  async getVariantSpecifications(productId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<unknown>>(
      apiEndpoints.products.variantSpecifications(productId)
    );
    return {
      ...data,
      data: normalizeVariantSpecificationsConfig(productId, data.data),
    };
  },

  async getById(productId: string, variantId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductVariant>>(
      apiEndpoints.products.variantById(productId, variantId)
    );
    return { ...data, data: normalizeProductVariant(data.data) };
  },

  async create(productId: string, payload: CreateProductVariantPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<ProductVariant>>(
      apiEndpoints.products.variants(productId),
      {
        categoryId: payload.categoryId,
        subcategoryId: payload.subcategoryId,
        productId: payload.productId,
        variantName: payload.variantName.trim(),
        isDefault: payload.isDefault ?? false,
        sortOrder: payload.sortOrder ?? 1,
        status: payload.status ?? "active",
        attributes: toApiVariantAttributesBody(payload.attributes),
      }
    );
    return { ...data, data: normalizeProductVariant(data.data) };
  },

  async update(productId: string, variantId: string, payload: UpdateProductVariantPayload) {
    const body: Record<string, unknown> = {
      categoryId: payload.categoryId,
      subcategoryId: payload.subcategoryId,
      productId: payload.productId,
    };
    if (payload.variantName !== undefined) body.variantName = payload.variantName.trim();
    if (payload.isDefault !== undefined) body.isDefault = payload.isDefault;
    if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder;
    if (payload.status !== undefined) body.status = payload.status;
    if (payload.attributes !== undefined) {
      body.attributes = toApiVariantAttributesBody(payload.attributes);
    }
    const { data } = await apiClient.put<ApiSuccessResponse<ProductVariant>>(
      apiEndpoints.products.variantById(productId, variantId),
      body
    );
    return { ...data, data: normalizeProductVariant(data.data) };
  },

  async setStatus(productId: string, variantId: string, status: ProductVariantStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<ProductVariant>>(
      apiEndpoints.products.variantStatus(productId, variantId),
      { status }
    );
    return { ...data, data: normalizeProductVariant(data.data) };
  },

  async setDefault(productId: string, variantId: string) {
    const { data } = await apiClient.patch<ApiSuccessResponse<ProductVariant>>(
      apiEndpoints.products.variantDefault(productId, variantId),
      {}
    );
    return { ...data, data: normalizeProductVariant(data.data) };
  },

  async remove(productId: string, variantId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.products.variantById(productId, variantId)
    );
    return data;
  },
};