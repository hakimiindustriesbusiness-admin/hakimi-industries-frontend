export interface UserProfileImage {
  key: string;
  url: string;
}

export interface UserAddress {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface PublicUserRole {
  _id: string;
  name: string;
  slug: string;
}

export interface PublicUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  profileImage?: UserProfileImage;
  address?: UserAddress;
  roleId: string;
  role?: PublicUserRole;
  isTemporaryPassword: boolean;
  passwordExpiresAt?: string | null;
  passwordChangedAt?: string | null;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponseData {
  user: PublicUser;
  requiresPasswordChange: boolean;
  /** Returned for tooling; not persisted client-side — session uses HttpOnly cookie. */
  accessToken?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}