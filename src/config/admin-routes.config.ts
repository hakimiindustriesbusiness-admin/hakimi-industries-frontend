export const adminRoutes = {
  overview: "/admin/overview",
  login: "/admin/login",
  changePassword: "/admin/change-password",
  users: "/admin/people-access/users",
  userNew: "/admin/people-access/users/new",
  userView: (userId: string) => `/admin/people-access/users/${userId}`,
  userEdit: (userId: string) => `/admin/people-access/users/${userId}?mode=edit`,
  myProfile: "/admin/people-access/my-profile",
  rolesPermissions: "/admin/people-access/roles-permissions",
  roleNew: "/admin/people-access/roles-permissions/new",
  roleView: (roleId: string) => `/admin/people-access/roles-permissions/${roleId}`,
  roleEdit: (roleId: string) => `/admin/people-access/roles-permissions/${roleId}?mode=edit`,
} as const;