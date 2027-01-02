import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import {
  normalizeWebsiteMedia,
  normalizeWebsiteMediaDetail,
} from "@/features/admin/media-management/website-media/utils/website-media.mapper";
import type {
  CreateWebsiteMediaPayload,
  ListWebsiteMediaQuery,
  UpdateWebsiteMediaPayload,
  WebsiteMedia,
  WebsiteMediaDetail,
  WebsiteMediaSlugCheckResult,
  WebsiteMediaUploadResult,
} from "@/features/admin/media-management/website-media/types/website-media.types";
import type { WebsiteMediaStatus } from "@/lib/constants/website-media.constants";
import type { ApiSuccessResponse } from "@/types/api.types";

function toListParams(query: ListWebsiteMediaQuery) {
  const sortBy = query.sortBy ?? query.sort;
  const sortOrder = query.sortOrder ?? query.order;
  const perPage = query.perPage ?? query.limit;
  return {
    page: query.page,
    perPage,
    limit: perPage,
    search: query.search,
    status: query.status,
    displayType: query.displayType,
    displayMode: query.displayMode,
    sortBy,
    sortOrder,
    order: sortOrder,
  };
}

export const websiteMediaService = {
  async list(params: ListWebsiteMediaQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<WebsiteMedia[]>>(
      apiEndpoints.websiteMedia.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeWebsiteMedia(row)),
    };
  },

  async getById(websiteMediaId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<WebsiteMediaDetail>>(
      apiEndpoints.websiteMedia.byId(websiteMediaId)
    );
    return { ...data, data: normalizeWebsiteMediaDetail(data.data) };
  },

  async create(payload: CreateWebsiteMediaPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<WebsiteMedia>>(
      apiEndpoints.websiteMedia.create,
      payload
    );
    return { ...data, data: normalizeWebsiteMedia(data.data) };
  },

  async update(websiteMediaId: string, payload: UpdateWebsiteMediaPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<WebsiteMedia>>(
      apiEndpoints.websiteMedia.update(websiteMediaId),
      payload
    );
    return { ...data, data: normalizeWebsiteMedia(data.data) };
  },

  async setStatus(websiteMediaId: string, status: WebsiteMediaStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<WebsiteMedia>>(
      apiEndpoints.websiteMedia.status(websiteMediaId),
      { status }
    );
    return { ...data, data: normalizeWebsiteMedia(data.data) };
  },

  async remove(websiteMediaId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.websiteMedia.byId(websiteMediaId)
    );
    return data;
  },

  async restore(websiteMediaId: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<WebsiteMedia>>(
      apiEndpoints.websiteMedia.restore(websiteMediaId)
    );
    return { ...data, data: normalizeWebsiteMedia(data.data) };
  },

  async checkSlug(pageSlug: string, excludeId?: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<WebsiteMediaSlugCheckResult>>(
      apiEndpoints.websiteMedia.checkSlug,
      { params: { pageSlug: pageSlug.trim().toLowerCase(), excludeId } }
    );
    return data.data;
  },

  async uploadFile(file: File, mediaKind: "image" | "video") {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.post<ApiSuccessResponse<WebsiteMediaUploadResult>>(
      apiEndpoints.websiteMedia.upload,
      form,
      {
        params: { mediaKind },
        headers: { "Content-Type": undefined },
      }
    );
    return data.data;
  },

  async deleteMediaObject(storageKey: string, websiteMediaId?: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.websiteMedia.deleteMedia,
      {
        data: { storageKey },
        params: websiteMediaId ? { websiteMediaId } : undefined,
      }
    );
    return data;
  },
};