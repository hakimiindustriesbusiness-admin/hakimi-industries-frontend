import { HiOutlinePhoto } from "react-icons/hi2";
import type { CategoryImage } from "@/features/admin/products/categories/types/category.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import { cn } from "@/lib/utils/cn";

interface CategoryTableImageProps {
  image?: CategoryImage | null;
  name: string;
  className?: string;
}

export function CategoryTableImage({ image, name, className }: CategoryTableImageProps) {
  const src = image?.key
    ? resolveMediaDisplayUrl({ key: image.key, url: image.url })
    : image?.url
      ? resolveMediaDisplayUrl({ key: "", url: image.url })
      : "";
  const resolvedSrc = src.trim() || null;

  if (!resolvedSrc) {
    return (
      <span
        className={cn("admin-category-table-image admin-category-table-image--empty", className)}
        aria-hidden
      >
        <HiOutlinePhoto className="admin-category-table-image-icon" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- admin table thumbnail (S3/CDN)
    <img
      src={resolvedSrc}
      alt={image?.alt?.trim() || name}
      className={cn("admin-category-table-image", className)}
      loading="lazy"
      decoding="async"
    />
  );
}