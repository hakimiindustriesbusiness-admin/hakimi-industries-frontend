import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints, permissionModuleRegistryEndpoint } from "@/lib/api/api-endpoints";
import type { ApiSuccessResponse } from "@/types/api.types";
import type {
  PermissionModuleRegistryItem,
  PublicRole,
  RolePermissionsList,
} from "@/features/admin/people-access/roles-permissions/types/role.types";

export interface CreateRolePayload {
  name: string;
  slug: string;
  description?: string;
  isAllModuleAccessible: boolean;
  permissions?: RolePermissionsList | null;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface UpdateRolePayload {
  name?: string;
  slug?: string;
  description?: string;
  isAllModuleAccessible?: boolean;
  permissions?: RolePermissionsList | null;
  isActive?: boolean;
  isDefault?: boolean;
}

export const rolesService = {
  async list(params?: { isActive?: boolean }) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicRole[]>>(apiEndpoints.roles.list, {
      params,
    });
    return data;
  },

  async getById(roleId: string) {
    const { data } = await apiClient.get<ApiSuccessResponse<PublicRole>>(
      apiEndpoints.roles.byId(roleId)
    );
    return data;
  },

  async create(payload: CreateRolePayload) {
    const { data } = await apiClient.post<ApiSuccessResponse<PublicRole>>(
      apiEndpoints.roles.create,
      payload
    );
    return data;
  },

  async update(roleId: string, payload: UpdateRolePayload) {
    const { data } = await apiClient.patch<ApiSuccessResponse<PublicRole>>(
      apiEndpoints.roles.byId(roleId),
      payload
    );
    return data;
  },

  async remove(roleId: string) {
    const { data } = await apiClient.delete<ApiSuccessResponse<PublicRole>>(
      apiEndpoints.roles.byId(roleId)
    );
    return data;
  },

  /** Optional — endpoint not yet available on backend. */
  async fetchPermissionModuleRegistry() {
    const { data } = await apiClient.get<ApiSuccessResponse<PermissionModuleRegistryItem[]>>(
      permissionModuleRegistryEndpoint
    );
    return data;
  },
};