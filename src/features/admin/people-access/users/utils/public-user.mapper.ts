import type { PublicUser, UserProfileImage } from "@/features/admin/auth/types/auth.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import type {
  CreateUserPayload,
  UpdateUserPayload,
} from "@/features/admin/people-access/users/types/user.types";

type ApiProfileImage = {
  profileImageKey?: string;
  profileImageURL?: string;
  key?: string;
  url?: string;
};

type ApiPublicUser = Omit<PublicUser, "phoneNumber" | "profileImage"> & {
  phone?: string;
  phoneNumber?: string;
  profileImage?: ApiProfileImage;
};

function normalizeProfileImage(value: ApiProfileImage | undefined): UserProfileImage | undefined {
  if (!value) {
    return undefined;
  }
  const key = value.profileImageKey ?? value.key;
  const url = value.profileImageURL ?? value.url;
  if (!key) {
    return undefined;
  }
  const resolvedUrl = resolveMediaDisplayUrl({ key, url });
  if (!resolvedUrl) {
    return undefined;
  }
  return { key, url: resolvedUrl };
}

export function normalizePublicUser(user: ApiPublicUser): PublicUser {
  return {
    ...user,
    phoneNumber: user.phoneNumber ?? user.phone,
    profileImage: normalizeProfileImage(user.profileImage),
  };
}

function profileImageToApiBody(image: { key: string; url: string }) {
  return {
    profileImageKey: image.key,
    profileImageURL: image.url,
  };
}

export function toApiCreateUserBody(payload: CreateUserPayload) {
  return {
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    roleId: payload.roleId,
    phone: payload.phoneNumber,
    ...(payload.profileImage ? { profileImage: profileImageToApiBody(payload.profileImage) } : {}),
  };
}

export function toApiUpdateUserBody(payload: UpdateUserPayload) {
  const body: Record<string, unknown> = {};
  if (payload.firstName !== undefined) body.firstName = payload.firstName;
  if (payload.lastName !== undefined) body.lastName = payload.lastName;
  if (payload.email !== undefined) body.email = payload.email;
  if (payload.roleId !== undefined) body.roleId = payload.roleId;
  if (payload.phoneNumber !== undefined) body.phone = payload.phoneNumber;
  if (payload.profileImage === null) {
    body.profileImage = null;
  } else if (payload.profileImage) {
    body.profileImage = profileImageToApiBody(payload.profileImage);
  }
  return body;
}