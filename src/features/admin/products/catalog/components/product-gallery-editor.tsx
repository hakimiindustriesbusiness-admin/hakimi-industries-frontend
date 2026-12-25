"use client";

import { HiOutlineMinus, HiOutlinePhoto, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { AdminIconActionButton } from "@/components/shared/admin-icon-actions";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import type { ProductGalleryImage } from "@/features/admin/products/catalog/types/product.types";
import type { StoredMediaObject } from "@/types/media.types";

interface ProductGalleryEditorProps {
  value: ProductGalleryImage[];
  onChange: (next: ProductGalleryImage[]) => void;
  defaultAlt?: string;
  disabled?: boolean;
  error?: string;
}

const GALLERY_LIMIT = 20;

function mediaFromGalleryItem(item: ProductGalleryImage): StoredMediaObject | null {
  if (!item.key?.trim() || !item.url?.trim()) {
    return null;
  }
  return { key: item.key, url: item.url };
}

function nextGallerySortOrder(items: ProductGalleryImage[]): number {
  if (items.length === 0) {
    return 1;
  }
  const max = Math.max(...items.map((item) => item.sortOrder));
  return Math.min(max + 1, 9999);
}

function GallerySortStepper({
  value,
  disabled,
  onChange,
}: {
  value: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}) {
  return (
    <div className="admin-product-gallery-sort" role="group" aria-label="Gallery sort order">
      <span className="admin-product-gallery-sort-label">Order</span>
      <AdminIconActionButton
        size="compact"
        label="Decrease sort order"
        disabled={disabled || value <= 0}
        onClick={() => onChange(Math.max(0, value - 1))}
      >
        <HiOutlineMinus className="h-3.5 w-3.5" aria-hidden />
      </AdminIconActionButton>
      <span className="admin-product-gallery-sort-value">{value}</span>
      <AdminIconActionButton
        size="compact"
        label="Increase sort order"
        disabled={disabled || value >= 9999}
        onClick={() => onChange(Math.min(9999, value + 1))}
      >
        <HiOutlinePlus className="h-3.5 w-3.5" aria-hidden />
      </AdminIconActionButton>
    </div>
  );
}

export function ProductGalleryEditor({
  value,
  onChange,
  defaultAlt = "Product image",
  disabled = false,
  error,
}: ProductGalleryEditorProps) {
  const addItem = () => {
    if (value.length >= GALLERY_LIMIT) {
      return;
    }
    onChange([
      ...value,
      {
        key: "",
        url: "",
        alt: defaultAlt.trim() || "Product image",
        sortOrder: nextGallerySortOrder(value),
      },
    ]);
  };

  const updateItem = (index: number, patch: Partial<ProductGalleryImage>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-product-gallery-editor">
      <div className="admin-product-gallery-editor-toolbar">
        <p className="admin-product-gallery-editor-meta">
          {value.length} of {GALLERY_LIMIT} images
        </p>
        <button
          type="button"
          className="admin-product-gallery-add"
          disabled={disabled || value.length >= GALLERY_LIMIT}
          onClick={addItem}
        >
          <HiOutlinePlus className="h-4 w-4" aria-hidden />
          Add image
        </button>
      </div>

      {value.length === 0 ? (
        <button
          type="button"
          className="admin-product-gallery-empty-card"
          disabled={disabled}
          onClick={addItem}
        >
          <HiOutlinePhoto className="admin-product-gallery-empty-card-icon" aria-hidden />
          <span className="admin-product-gallery-empty-card-title">Add gallery images</span>
          <span className="admin-product-gallery-empty-card-hint">
            Optional extra photos for the product page (up to {GALLERY_LIMIT}).
          </span>
        </button>
      ) : (
        <ul className="admin-product-gallery-grid">
          {value.map((item, index) => (
            <li key={`gallery-${index}-${item.key || "new"}`}>
              <article className="admin-product-gallery-card">
                <div className="admin-product-gallery-card-top">
                  <span className="admin-product-gallery-card-index">Image {index + 1}</span>
                  <AdminIconActionButton
                    tone="danger"
                    label={`Remove gallery image ${index + 1}`}
                    disabled={disabled}
                    onClick={() => removeItem(index)}
                  >
                    <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminIconActionButton>
                </div>
                <div className="admin-product-gallery-card-upload">
                  <AdminMediaImageUpload
                    className="admin-product-gallery-upload"
                    module={MEDIA_MODULES.products}
                    value={mediaFromGalleryItem(item)}
                    previewSize="default"
                    disabled={disabled}
                    showExternalError={false}
                    label=""
                    onChange={(media) => {
                      if (!media?.key || !media.url) {
                        updateItem(index, { key: "", url: "" });
                        return;
                      }
                      updateItem(index, {
                        key: media.key,
                        url: media.url,
                        alt: item.alt?.trim() || defaultAlt.trim() || "Product image",
                      });
                    }}
                  />
                </div>
                <div className="admin-product-gallery-card-fields">
                  <FormField label="Alt text" className="admin-product-gallery-card-alt">
                    <Input
                      value={item.alt}
                      maxLength={200}
                      disabled={disabled}
                      placeholder="Describe this image"
                      onChange={(event) => updateItem(index, { alt: event.target.value })}
                    />
                  </FormField>
                  <GallerySortStepper
                    value={item.sortOrder}
                    disabled={disabled}
                    onChange={(sortOrder) => updateItem(index, { sortOrder })}
                  />
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {error ? <p className="text-sm text-[var(--admin-danger)]">{error}</p> : null}
    </div>
  );
}