import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import { MEDIA_MODULES, type MediaModule } from "@/lib/constants/media.constants";
import { fileForMediaUpload } from "@/lib/utils/media-file";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import type { ApiSuccessResponse } from "@/types/api.types";
import type { MediaDeleteParams, MediaUploadParams, StoredMediaObject } from "@/types/media.types";

function readStringField(record: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }
  return undefined;
}

function normalizeUploadData(data: unknown): StoredMediaObject {
  if (typeof data === "string") {
    return { key: data, url: data };
  }
  if (!data || typeof data !== "object") {
    throw new Error("Unexpected media upload response.");
  }

  const record = data as Record<string, unknown>;
  const key = readStringField(record, "key", "objectKey");
  if (!key) {
    throw new Error("Unexpected media upload response.");
  }

  const rawUrl = readStringField(record, "url", "objectURL", "objectUrl");
  const url =
    rawUrl && /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : resolveMediaDisplayUrl({ key, url: rawUrl });
  return { key, url };
}

export const mediaService = {
  async upload({ file, module }: MediaUploadParams) {
    const uploadFile = fileForMediaUpload(file, module);
    const form = new FormData();
    form.append("file", uploadFile);
    form.append("module", module);

    const { data } = await apiClient.post<ApiSuccessResponse<StoredMediaObject | string>>(
      apiEndpoints.media.upload,
      form,
      {
        // Let the browser set multipart boundary (default client uses application/json).
        headers: { "Content-Type": undefined },
      }
    );

    return {
      ...data,
      data: normalizeUploadData(data.data),
    };
  },

  async delete({ objectKey }: MediaDeleteParams) {
    const { data } = await apiClient.delete<ApiSuccessResponse<string>>(apiEndpoints.media.delete, {
      data: { objectKey },
    });
    return data;
  },
};

/** Delete existing object(s), then upload (replace flow). */
export async function replaceMediaUpload(params: {
  file: File;
  module: MediaModule;
  removeObjectKeys?: readonly (string | null | undefined)[];
}) {
  const keys = [...new Set(params.removeObjectKeys?.filter((k): k is string => Boolean(k)) ?? [])];
  for (const objectKey of keys) {
    await mediaService.delete({ objectKey });
  }
  return mediaService.upload({ file: params.file, module: params.module });
}

export async function uploadUserProfileImage(
  file: File,
  options?: { removeObjectKeys?: readonly (string | null | undefined)[] }
) {
  return replaceMediaUpload({
    file,
    module: MEDIA_MODULES.users,
    removeObjectKeys: options?.removeObjectKeys,
  });
}