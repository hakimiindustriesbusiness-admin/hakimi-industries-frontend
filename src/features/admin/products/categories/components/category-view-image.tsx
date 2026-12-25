import { HiOutlinePhoto } from "react-icons/hi2";
import { AdminViewImagePreview } from "@/components/shared/admin-view-image-preview";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import type { CategoryImage } from "@/features/admin/products/categories/types/category.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";

interface CategoryViewImageProps {
  image?: CategoryImage | null;
  name: string;
  emptyLabel?: string;
}

/** View-screen category image — same framed layout as user profile photos. */
export function CategoryViewImage({
  image,
  name,
  emptyLabel = "No image on file",
}: CategoryViewImageProps) {
  const hasImage = Boolean(image?.key);
  const previewSrc =
    image?.key != null
      ? resolveMediaDisplayUrl({ key: image.key, url: image.url }) || image.url
      : null;
  const previewAlt = image?.alt?.trim() || name;

  const frame = (
    <div className="admin-profile-photo-frame">
      {hasImage ? (
        <CategoryTableImage image={image} name={name} className="admin-profile-photo-image" />
      ) : (
        <div className="admin-profile-photo-empty" aria-hidden>
          <HiOutlinePhoto className="admin-profile-photo-empty-icon" />
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-profile-photo admin-profile-photo--view">
      {hasImage ? (
        <AdminViewImagePreview src={previewSrc} alt={previewAlt} modalTitle={previewAlt}>
          {frame}
        </AdminViewImagePreview>
      ) : (
        frame
      )}
      {!hasImage ? <p className="admin-profile-photo-empty-label">{emptyLabel}</p> : null}
    </div>
  );
}