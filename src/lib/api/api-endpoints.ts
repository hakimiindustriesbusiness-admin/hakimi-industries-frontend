import { API_PREFIX } from "@/lib/constants/api.constants";

const auth = `${API_PREFIX}/auth`;
const users = `${API_PREFIX}/users`;
const roles = `${API_PREFIX}/roles`;
const media = `${API_PREFIX}/media`;

export const apiEndpoints = {
  health: `${API_PREFIX}/health`,
  auth: {
    login: `${auth}/login`,
    logout: `${auth}/logout`,
    me: `${auth}/me`,
    firstLoginChangePassword: `${auth}/first-login/change-password`,
    changePassword: `${auth}/change-password`,
  },
  users: {
    list: users,
    create: users,
    byId: (userId: string) => `${users}/${userId}`,
    status: (userId: string) => `${users}/${userId}/status`,
    resendCredentials: (userId: string) => `${users}/${userId}/resend-credentials`,
  },
  roles: {
    list: roles,
    create: roles,
    byId: (roleId: string) => `${roles}/${roleId}`,
  },
  media: {
    upload: `${media}/upload`,
    delete: media,
  },
} as const;

/** Backend module registry — not implemented on API yet. */
export const permissionModuleRegistryEndpoint = `${API_PREFIX}/permissions/modules`;