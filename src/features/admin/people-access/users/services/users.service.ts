import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  CreateUserPayload,
  ListUsersQuery,
  PublicUser,
  UpdateUserPayload,
} from "@/features/admin/people-access/users/types/user.types";

export const usersService = {
  async list(params: ListUsersQuery) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicUser[]>>(apiEndpoints.users.list, {
      params,
    });
    return data;
  },

  async getById(userId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.byId(userId)
    );
    return data;
  },

  async create(payload: CreateUserPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.create,
      payload
    );
    return data;
  },

  async update(userId: string, payload: UpdateUserPayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.byId(userId),
      payload
    );
    return data;
  },

  async setStatus(userId: string, isActive: boolean) {
    const { data } = await apiClient.patch<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.status(userId),
      { isActive }
    );
    return data;
  },

  async resendCredentials(userId: string) {
    const { data } = await apiClient.post<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.resendCredentials(userId)
    );
    return data;
  },

  async remove(userId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.users.byId(userId)
    );
    return data;
  },
};