import type { MediaModule } from "@/lib/constants/media.constants";

function extensionFromFile(file: File): string {
  const fromName = file.name.match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase();
  if (fromName) {
    return fromName;
  }
  switch (file.type) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "application/pdf":
      return ".pdf";
    case "application/msword":
      return ".doc";
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return ".docx";
    case "application/vnd.ms-excel":
      return ".xls";
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return ".xlsx";
    case "text/plain":
      return ".txt";
    default:
      return ".jpg";
  }
}

/** `{module}_{timestamp}{ext}` — e.g. `users_1732851234567.webp`. */
export function buildMediaUploadFilename(module: MediaModule, file: File): string {
  return `${module}_${Date.now()}${extensionFromFile(file)}`;
}

export function fileForMediaUpload(file: File, module: MediaModule): File {
  const name = buildMediaUploadFilename(module, file);
  return new File([file], name, { type: file.type, lastModified: file.lastModified });
}