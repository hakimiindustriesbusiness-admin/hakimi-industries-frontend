import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse, PaginatedMeta } from "@/types/api.types";
import type {
  CalculateQuotationPayload,
  CalculateQuotationResult,
  CreateQuotationPayload,
  ListQuotationsQuery,
  Quotation,
  QuotationPdfUrlResult,
  QuotationPdfVersion,
  QuotationStatistics,
  SendQuotationPayload,
  UpdateQuotationPayload,
} from "@/features/admin/sales/quotations/types/quotation.types";
import type { QuotationStatusValue } from "@/lib/constants/quotations.constants";
import {
  normalizeCalculateResult,
  normalizeQuotation,
  normalizeQuotationStatistics,
  toApiCreateQuotationBody,
  toApiUpdateQuotationBody,
} from "@/features/admin/sales/quotations/utils/quotation.mapper";

function toListParams(query: ListQuotationsQuery) {
  const perPage = query.perPage ?? query.limit;
  const sortBy = query.sortBy ?? query.sort ?? "quotationDate";
  const sortOrder = query.sortOrder ?? query.order ?? "desc";
  const dateFrom = query.dateFrom ?? query.quotationDateFrom;
  const dateTo = query.dateTo ?? query.quotationDateTo;
  return {
    page: query.page,
    perPage,
    limit: perPage,
    search: query.search,
    quotationNumber: query.quotationNumber,
    customerName: query.customerName,
    phoneNumber: query.phoneNumber,
    clientId: query.clientId,
    enquiryId: query.enquiryId,
    status: query.status,
    dateFrom,
    dateTo,
    quotationDateFrom: dateFrom,
    quotationDateTo: dateTo,
    sort: sortBy,
    sortBy,
    order: sortOrder,
    sortOrder,
  };
}

export const quotationsService = {
  async list(params: ListQuotationsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<Quotation[]> & PaginatedMeta>(
      apiEndpoints.quotations.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeQuotation(row)),
    };
  },

  async getStatistics(params?: Pick<ListQuotationsQuery, "search" | "customerName" | "clientId" | "enquiryId" | "status" | "dateFrom" | "dateTo">) {
    const { data } = await apiClient.get<ApiSuccessResponse<QuotationStatistics>>(
      apiEndpoints.quotations.statistics,
      { params }
    );
    return { ...data, data: normalizeQuotationStatistics(data.data) };
  },

  async getById(quotationId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<Quotation>>(
      apiEndpoints.quotations.byId(quotationId)
    );
    return { ...data, data: normalizeQuotation(data.data) };
  },

  async create(payload: CreateQuotationPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<Quotation>>(
      apiEndpoints.quotations.create,
      toApiCreateQuotationBody(payload)
    );
    return { ...data, data: normalizeQuotation(data.data) };
  },

  async update(quotationId: string, payload: UpdateQuotationPayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<Quotation>>(
      apiEndpoints.quotations.byId(quotationId),
      toApiUpdateQuotationBody(payload)
    );
    return { ...data, data: normalizeQuotation(data.data) };
  },

  async updateStatus(quotationId: string, status: QuotationStatusValue) {
    const { data } = await apiClient.patch<ApiSuccessResponse<Quotation>>(
      apiEndpoints.quotations.status(quotationId),
      { status }
    );
    return { ...data, data: normalizeQuotation(data.data) };
  },

  async remove(quotationId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.quotations.byId(quotationId)
    );
    return data;
  },

  async calculate(quotationId: string, payload: CalculateQuotationPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<CalculateQuotationResult>>(
      apiEndpoints.quotations.calculate(quotationId),
      payload
    );
    return { ...data, data: normalizeCalculateResult(data.data) };
  },

  async generatePdf(quotationId: string, reason?: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<unknown>>(
      apiEndpoints.quotations.generatePdf(quotationId),
      reason ? { reason } : {}
    );
    return data;
  },

  async getPdfUrl(quotationId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<QuotationPdfUrlResult>>(
      apiEndpoints.quotations.pdf(quotationId)
    );
    return data.data;
  },

  async listPdfVersions(quotationId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<QuotationPdfVersion[]>>(
      apiEndpoints.quotations.pdfVersions(quotationId)
    );
    return data.data;
  },

  async getPdfVersionUrl(quotationId: string, version: number) {
    const { data } = await apiClient.get<ApiSuccessResponse<QuotationPdfUrlResult>>(
      apiEndpoints.quotations.pdfVersion(quotationId, version)
    );
    return data.data;
  },

  async send(quotationId: string, payload: SendQuotationPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<Quotation>>(
      apiEndpoints.quotations.send(quotationId),
      payload
    );
    return { ...data, data: normalizeQuotation(data.data) };
  },

  async deliveryHistory(quotationId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<Quotation["deliveryHistory"]>>(
      apiEndpoints.quotations.deliveryHistory(quotationId)
    );
    return data.data;
  },
};