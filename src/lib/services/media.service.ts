import { apiClient } from "@/lib/api/api-client";
import { apiEndpoints } from "@/lib/api/api-endpoints";
import { MEDIA_MODULES, type MediaModule } from "@/lib/constants/media.constants";
import { fileForMediaUpload } from "@/lib/utils/media-file";
import type { ApiSuccessResponse } from "@/types/api.types";
import type { MediaDeleteParams, MediaUploadParams, StoredMediaObject } from "@/types/media.types";

function normalizeUploadData(data: unknown): StoredMediaObject {
  if (typeof data === "string") {
    return { key: data, url: data };
  }
  if (data && typeof data === "object" && "key" in data && typeof data.key === "string") {
    const record = data as StoredMediaObject;
    return {
      key: record.key,
      url: typeof record.url === "string" ? record.url : record.key,
    };
  }
  throw new Error("Unexpected media upload response.");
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
      { headers: { "Content-Type": "multipart/form-data" } }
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