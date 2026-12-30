"use client";

import { Badge } from "@/components/ui/badge";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSection,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { CategoryViewImage } from "@/features/admin/products/categories/components/category-view-image";
import type { ProductPackaging } from "@/features/admin/sales/product-packaging/types/product-packaging.types";
import {
  resolvePackagingIsStandard,
  resolvePackagingShowOnClient,
} from "@/features/admin/sales/product-packaging/utils/product-packaging.mapper";
import { PackagingStandardIcon } from "@/features/admin/sales/product-packaging/components/packaging-standard-icon";
import { PackagingStorefrontVisibilityIcon } from "@/features/admin/sales/product-packaging/components/packaging-storefront-visibility-icon";
import { PACKAGING_UI } from "@/lib/constants/product-packaging.constants";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

interface PackagingViewContentProps {
  packaging: ProductPackaging;
}

export function PackagingViewContent({ packaging }: PackagingViewContentProps) {
  const imageName =
    packaging.packagingOption || packaging.packagingCode || "Packaging image";
  const showOnClient = resolvePackagingShowOnClient(packaging);
  const isStandard = resolvePackagingIsStandard(packaging);

  return (
    <div className="admin-spec-view">
      <AdminRecordPanel>
        <AdminRecordViewSection
          className="admin-record-view-section--media"
          title="Packaging image"
          aria-label="Packaging image"
        >
          <CategoryViewImage
            image={
              packaging.image
                ? { ...packaging.image, alt: packaging.image.alt ?? imageName }
                : packaging.image
            }
            name={imageName}
            emptyLabel="No packaging image on file"
          />
        </AdminRecordViewSection>
        <AdminRecordViewSectionHeader title="Packaging information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Packaging code" value={packaging.packagingCode || "—"} />
          <AdminRecordField label="Packaging option" value={packaging.packagingOption || "—"} />
          <AdminRecordField label="Packaging type" value={packaging.packagingType || "—"} />
          <AdminRecordField label="Quantity" value={String(packaging.quantity)} />
          <AdminRecordField label="Unit" value={packaging.unit || "—"} />
          <AdminRecordField
            label={PACKAGING_UI.isStandardViewLabel}
            value={
              <span className="inline-flex items-center gap-2">
                <PackagingStandardIcon isStandard={isStandard} />
                <span className="text-sm text-[var(--admin-text)]">
                  {isStandard ? PACKAGING_UI.isStandardOn : PACKAGING_UI.isStandardOff}
                </span>
              </span>
            }
          />
          <AdminRecordField
            label={PACKAGING_UI.showOnClientViewLabel}
            value={
              <span className="inline-flex items-center gap-2">
                <PackagingStorefrontVisibilityIcon visible={showOnClient} />
                <span className="text-sm text-[var(--admin-text)]">
                  {showOnClient ? PACKAGING_UI.showOnClientOn : PACKAGING_UI.showOnClientOff}
                </span>
              </span>
            }
          />
          <AdminRecordField
            label="Status"
            value={
              <Badge variant={packaging.status === "active" ? "success" : "danger"}>
                {packaging.status === "active" ? "Active" : "Inactive"}
              </Badge>
            }
          />
          <AdminRecordField label="Sort order" value={String(packaging.sortOrder)} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Audit information" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField
            label="Created at"
            value={formatAdminDateTime(packaging.createdAt)}
          />
          <AdminRecordField
            label="Updated at"
            value={formatAdminDateTime(packaging.updatedAt)}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>
    </div>
  );
}