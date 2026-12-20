import {
  MEDIA_ACCEPTED_IMAGE_TYPES,
  MEDIA_IMAGE_ACCEPT_ATTR,
} from "@/lib/constants/media.constants";

/** Stricter limit for user profile photos (API allows up to 5 MB). */
export const PROFILE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const PROFILE_IMAGE_MAX_MB = 2;
export const PROFILE_IMAGE_ACCEPTED_TYPES = MEDIA_ACCEPTED_IMAGE_TYPES;
export const PROFILE_IMAGE_ACCEPT_ATTR = MEDIA_IMAGE_ACCEPT_ATTR;