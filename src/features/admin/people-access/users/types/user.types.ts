import type { PublicUser } from "@/features/admin/auth/types/auth.types";

export type { PublicUser };

export interface ListUsersQuery {
  page?: number;
  perPage?: number;
  search?: string;
  isActive?: boolean;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  roleId: string;
  profileImageKey?: string;
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  profileImageKey?: string | null;
}