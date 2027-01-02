import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type {
  CompanyContent,
  CreateCompanyContentPayload,
  ListCompanyContentsQuery,
  PublicPrivacyPolicy,
  PublicTermsAndConditions,
  TermsTemplateOption,
  UpdateCompanyContentPayload,
} from "@/features/admin/company-content/types/company-content.types";
import {
  normalizeCompanyContent,
  normalizePublicPrivacyPolicy,
  normalizePublicTermsAndConditions,
  normalizeTermsTemplateOption,
  toApiCreateCompanyContentBody,
  toApiUpdateCompanyContentBody,
} from "@/features/admin/company-content/utils/company-content.mapper";
import type { CompanyContentModuleType, CompanyContentStatus } from "@/lib/constants/company-contents.constants";
import type { ApiSuccessResponse } from "@/types/api.types";

function toListParams(query: ListCompanyContentsQuery) {
  const sortBy = query.sortBy ?? query.sort;
  const sortOrder = query.sortOrder ?? query.order;
  const perPage = query.perPage ?? query.limit;
  return {
    page: query.page,
    perPage,
    limit: perPage,
    search: query.search,
    contentType: query.contentType,
    status: query.status,
    moduleType: query.moduleType,
    isDefault: query.isDefault,
    sortBy,
    sort: sortBy,
    sortOrder,
    order: sortOrder,
  };
}

export const companyContentsService = {
  async list(params: ListCompanyContentsQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<CompanyContent[]>>(
      apiEndpoints.companyContents.list,
      { params: toListParams(params) }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeCompanyContent(row)),
    };
  },

  async getById(contentId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<CompanyContent>>(
      apiEndpoints.companyContents.byId(contentId)
    );
    return { ...data, data: normalizeCompanyContent(data.data) };
  },

  async create(payload: CreateCompanyContentPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<CompanyContent>>(
      apiEndpoints.companyContents.create,
      toApiCreateCompanyContentBody(payload)
    );
    return { ...data, data: normalizeCompanyContent(data.data) };
  },

  async update(contentId: string, payload: UpdateCompanyContentPayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<CompanyContent>>(
      apiEndpoints.companyContents.byId(contentId),
      toApiUpdateCompanyContentBody(payload)
    );
    return { ...data, data: normalizeCompanyContent(data.data) };
  },

  async setStatus(contentId: string, status: CompanyContentStatus) {
    const { data } = await apiClient.patch<ApiSuccessResponse<CompanyContent>>(
      apiEndpoints.companyContents.status(contentId),
      { status }
    );
    return { ...data, data: normalizeCompanyContent(data.data) };
  },

  async setDefault(contentId: string, isDefault: boolean) {
    const { data } = await apiClient.patch<ApiSuccessResponse<CompanyContent>>(
      apiEndpoints.companyContents.default(contentId),
      { isDefault }
    );
    return { ...data, data: normalizeCompanyContent(data.data) };
  },

  async remove(contentId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<null>>(
      apiEndpoints.companyContents.byId(contentId)
    );
    return data;
  },

  async listTermsTemplates(moduleType: CompanyContentModuleType) {
    const { data } = await apiClient.get<ApiSuccessResponse<TermsTemplateOption[]>>(
      apiEndpoints.companyContents.termsByModule,
      { params: { moduleType } }
    );
    return {
      ...data,
      data: data.data.map((row) => normalizeTermsTemplateOption(row)),
    };
  },

  async getPublicPrivacyPolicy() {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicPrivacyPolicy>>(
      apiEndpoints.companyContents.privacyPolicy
    );
    return { ...data, data: normalizePublicPrivacyPolicy(data.data) };
  },

  async getPublicTermsAndConditions() {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicTermsAndConditions>>(
      apiEndpoints.companyContents.termsAndConditions
    );
    return { ...data, data: normalizePublicTermsAndConditions(data.data) };
  },
};