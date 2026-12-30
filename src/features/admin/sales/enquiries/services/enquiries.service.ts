import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type {
  CreateEnquiryPayload,
  Enquiry,
  EnquiryNote,
  EnquiryStatistics,
  ListEnquiriesQuery,
  UpdateEnquiryPayload,
} from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  normalizeEnquirySourceForApi,
  type EnquiryPurchaseStatusValue,
} from "@/lib/constants/enquiries.constants";
import {
  normalizeEnquiry,
  normalizeEnquiryNote,
  normalizeEnquiryStatistics,
  toApiCreateEnquiryBody,
  toApiUpdateEnquiryBody,
} from "@/features/admin/sales/enquiries/utils/enquiry.mapper";
import type { ApiSuccessResponse } from "@/types/api.types";

function toListParams(query: ListEnquiriesQuery) {
  return {
    page: query.page,
    perPage: query.perPage,
    limit: query.perPage,
    search: query.search,
    source: query.source ? normalizeEnquirySourceForApi(query.source) : undefined,
    enquiryStatus: query.enquiryStatus,
    purchaseStatus: query.purchaseStatus,
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
    sort: query.sort,
    order: query.order,
    sortBy: query.sort,
    sortOrder: query.order,
  };
}

export const enquiriesService = {
  async list(params: ListEnquiriesQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<Enquiry[]>>(
      apiEndpoints.enquiries.list,
      { params: toListParams(params) }
    );
    return { ...data, data: data.data.map((row) => normalizeEnquiry(row)) };
  },

  async getStatistics() {
    const { data } = await apiClient.get<ApiSuccessResponse<EnquiryStatistics>>(
      apiEndpoints.enquiries.statistics
    );
    return { ...data, data: normalizeEnquiryStatistics(data.data) };
  },

  async listByClient(clientId: string, params?: { page?: number; perPage?: number }) {
    const { data } = await apiClient.get<ApiSuccessResponse<Enquiry[]>>(
      apiEndpoints.enquiries.byClient(clientId),
      { params: { page: params?.page ?? 1, perPage: params?.perPage ?? 50 } }
    );
    return { ...data, data: data.data.map((row) => normalizeEnquiry(row)) };
  },

  async getById(enquiryId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<Enquiry>>(
      apiEndpoints.enquiries.byId(enquiryId)
    );
    return { ...data, data: normalizeEnquiry(data.data) };
  },

  async create(payload: CreateEnquiryPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<Enquiry>>(
      apiEndpoints.enquiries.create,
      toApiCreateEnquiryBody(payload)
    );
    return { ...data, data: normalizeEnquiry(data.data) };
  },

  async update(enquiryId: string, payload: UpdateEnquiryPayload) {
    const { data } = await apiClient.put<ApiSuccessResponse<Enquiry>>(
      apiEndpoints.enquiries.byId(enquiryId),
      toApiUpdateEnquiryBody(payload)
    );
    return { ...data, data: normalizeEnquiry(data.data) };
  },

  async setPurchaseStatus(enquiryId: string, purchaseStatus: EnquiryPurchaseStatusValue) {
    const { data } = await apiClient.patch<ApiSuccessResponse<Enquiry>>(
      apiEndpoints.enquiries.purchaseStatus(enquiryId),
      { purchaseStatus }
    );
    return { ...data, data: normalizeEnquiry(data.data) };
  },

  async listNotes(enquiryId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<EnquiryNote[]>>(
      apiEndpoints.enquiries.notes(enquiryId)
    );
    return { ...data, data: data.data.map((row) => normalizeEnquiryNote(row)) };
  },

  async addNote(enquiryId: string, body: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<EnquiryNote>>(
      apiEndpoints.enquiries.notes(enquiryId),
      { body }
    );
    return { ...data, data: normalizeEnquiryNote(data.data) };
  },

  async removeAttachment(enquiryId: string, attachmentId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.enquiries.attachment(enquiryId, attachmentId)
    );
    return data;
  },

  async remove(enquiryId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.enquiries.byId(enquiryId)
    );
    return data;
  },
};