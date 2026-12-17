import type { MediaModule } from "@/lib/constants/media.constants";

export interface StoredMediaObject {
  key: string;
  url: string;
}

export interface MediaUploadParams {
  file: File;
  module: MediaModule;
}

export interface MediaDeleteParams {
  objectKey: string;
}