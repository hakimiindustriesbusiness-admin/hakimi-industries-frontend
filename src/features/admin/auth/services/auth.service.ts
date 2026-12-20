import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponseData,
  PublicUser,
} from "@/features/admin/auth/types/auth.types";
import { normalizePublicUser } from "@/features/admin/people-access/users/utils/public-user.mapper";

export const authService = {
  async login(payload: LoginPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<LoginResponseData>>(
      apiEndpoints.auth.login,
      payload
    );
    return {
      ...data,
      data: {
        ...data.data,
        user: normalizePublicUser(data.data.user),
      },
    };
  },

  async logout() {
    const { data } = await apiClient.post<ApiSuccessResponse<null>>(
      apiEndpoints.auth.logout,
      {}
    );
    return data;
  },

  async me() {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicUser>>(
      apiEndpoints.auth.me
    );
    return { ...data, data: normalizePublicUser(data.data) };
  },

  async firstLoginChangePassword(payload: ChangePasswordPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ user: PublicUser }>>(
      apiEndpoints.auth.firstLoginChangePassword,
      payload
    );
    return {
      ...data,
      data: { user: normalizePublicUser(data.data.user) },
    };
  },

  async changePassword(payload: ChangePasswordPayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<{ user: PublicUser }>>(
      apiEndpoints.auth.changePassword,
      payload
    );
    return {
      ...data,
      data: { user: normalizePublicUser(data.data.user) },
    };
  },
};