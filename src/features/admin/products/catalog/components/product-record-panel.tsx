"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
  AdminRecordViewSectionHeading,
  AdminRecordViewSectionMeta,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { adminRoutes } from "@/config/admin-routes.config";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { toastSuccess } from "@/lib/feedback/toast";
import { ApiError } from "@/lib/api/api-error";
import type { AdminRecordMode } from "@/types/admin-record.types";
import type { StoredMediaObject } from "@/types/media.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { ParentCategorySelect } from "@/features/admin/products/categories/components/parent-category-select";
import { AdminViewImagePreview } from "@/components/shared/admin-view-image-preview";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import {
  createProductFormSchema,
  editProductFormSchema,
  formatMetaKeywordsForInput,
  parseMetaKeywordsInput,
  productGstFormDefaults,
  type CreateProductFormValues,
  type EditProductFormValues,
} from "@/features/admin/products/catalog/schemas/product.schema";
import {
  productGstPayloadFromForm,
  storedMediaToProductImage,
} from "@/features/admin/products/catalog/utils/product.mapper";
import {
  formatProductGstValue,
  productGstTypeLabel,
} from "@/lib/constants/product-catalog.constants";
import { ProductGstFormFields } from "@/features/admin/products/catalog/components/product-gst-form-fields";
import type { ProductGalleryImage } from "@/features/admin/products/catalog/types/product.types";
import { ProductSubcategorySelect } from "@/features/admin/products/catalog/components/product-subcategory-select";
import { ProductGalleryEditor } from "@/features/admin/products/catalog/components/product-gallery-editor";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";

function listHref(): string {
  return adminRoutes.products;
}

function viewHref(productId: string): string {
  return adminRoutes.productView(productId);
}

function editHref(productId: string): string {
  return adminRoutes.productEdit(productId);
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create product";
  if (mode === "edit") return "Edit product";
  return "View product";
}

function galleryForApi(items: ProductGalleryImage[]): ProductGalleryImage[] {
  return items
    .filter((item) => item.key?.trim() && item.url?.trim() && item.alt?.trim())
    .map((item) => ({
      key: item.key.trim(),
      url: item.url.trim(),
      alt: item.alt.trim(),
      sortOrder: item.sortOrder,
    }));
}

const CREATE_DEFAULTS: CreateProductFormValues = {
  ...productGstFormDefaults,
  name: "",
  categoryId: "",
  subcategoryId: "",
  shortDescription: "",
  fullDescription: "",
  thumbnailImage: { key: "", url: "", alt: "" },
  galleryImages: [],
  seo: {
    metaTitle: "",
    metaDescription: "",
    metaKeywordsInput: "",
  },
};

interface ProductRecordPanelProps {
  mode: AdminRecordMode;
  productId?: string;
}

export function ProductRecordPanel({ mode, productId }: ProductRecordPanelProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";

  const productQuery = useQuery({
    queryKey: ["products", productId],
    queryFn: () => productsService.getById(productId!),
    enabled: !isCreate && Boolean(productId),
  });

  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !isView,
  });

  const product = productQuery.data?.data;
  const mainCategories = mainCategoriesQuery.data?.data ?? [];

  const createForm = useForm<CreateProductFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(createProductFormSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  const editForm = useForm<EditProductFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(editProductFormSchema),
    defaultValues: {
      ...CREATE_DEFAULTS,
      sortOrder: 0,
      status: "active",
    },
  });

  const watchedCreateCategoryId = useWatch({ control: createForm.control, name: "categoryId" });
  const watchedEditCategoryId = useWatch({ control: editForm.control, name: "categoryId" });

  const createSubcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options", watchedCreateCategoryId],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        parentId: watchedCreateCategoryId,
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: Boolean(watchedCreateCategoryId) && mode === "create",
  });

  const editSubcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options", watchedEditCategoryId],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        parentId: watchedEditCategoryId,
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: Boolean(watchedEditCategoryId) && mode === "edit",
  });

  const viewCategoryQuery = useQuery({
    queryKey: ["categories", product?.categoryId],
    queryFn: () => categoriesService.getById(product!.categoryId),
    enabled: isView && Boolean(product?.categoryId),
  });

  const viewSubcategoryQuery = useQuery({
    queryKey: ["categories", product?.subcategoryId],
    queryFn: () => categoriesService.getById(product!.subcategoryId),
    enabled: Boolean(product?.subcategoryId) && (isView || mode === "edit"),
  });

  const createThumbnail = useWatch({ control: createForm.control, name: "thumbnailImage" });
  const editThumbnail = useWatch({ control: editForm.control, name: "thumbnailImage" });
  const createGallery = useWatch({ control: createForm.control, name: "galleryImages" });
  const editGallery = useWatch({ control: editForm.control, name: "galleryImages" });

  const serverThumbnailKey = product?.thumbnailImage?.key ?? null;
  const [hiddenServerThumbnailKeys, setHiddenServerThumbnailKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  useEffect(() => {
    if (!isCreate) {
      return;
    }
    setHiddenServerThumbnailKeys(new Set());
    createForm.reset(CREATE_DEFAULTS);
  }, [isCreate, pathname, createForm]);

  useEffect(() => {
    if (mode !== "edit" || !product) {
      return;
    }
    setHiddenServerThumbnailKeys(new Set());
    editForm.reset({
      name: product.name,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId,
      shortDescription: product.shortDescription,
      fullDescription: product.fullDescription,
      thumbnailImage: {
        key: product.thumbnailImage.key,
        url: product.thumbnailImage.url,
        alt: product.thumbnailImage.alt,
      },
      galleryImages: product.galleryImages.map((item) => ({ ...item })),
      sortOrder: product.sortOrder,
      status: product.status,
      seo: {
        metaTitle: product.seo.metaTitle,
        metaDescription: product.seo.metaDescription,
        metaKeywordsInput: formatMetaKeywordsForInput(product.seo.metaKeywords),
      },
      hsnCode: product.hsnCode ?? "",
      gstApplicable: product.gstApplicable,
      gstType: product.gstType,
      gstValue: product.gstValue,
    });
  }, [mode, product, productId, editForm]);

  const persistedThumbnailKey =
    serverThumbnailKey && !hiddenServerThumbnailKeys.has(serverThumbnailKey)
      ? serverThumbnailKey
      : null;
  const thumbnailClearedOnServer =
    serverThumbnailKey != null &&
    hiddenServerThumbnailKeys.has(serverThumbnailKey) &&
    !editThumbnail?.key;

  const hideServerThumbnailKey = (key: string) => {
    setHiddenServerThumbnailKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const buildSeoPayload = (seo: CreateProductFormValues["seo"]) => ({
    metaTitle: seo.metaTitle,
    metaDescription: seo.metaDescription,
    metaKeywords: parseMetaKeywordsInput(seo.metaKeywordsInput),
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateProductFormValues) => {
      const thumbnail = storedMediaToProductImage(
        { key: values.thumbnailImage.key, url: values.thumbnailImage.url },
        values.thumbnailImage.alt || values.name
      );
      if (!thumbnail) {
        throw new Error("Thumbnail image is required.");
      }
      return productsService.create({
        name: values.name,
        categoryId: values.categoryId,
        subcategoryId: values.subcategoryId,
        shortDescription: values.shortDescription,
        fullDescription: values.fullDescription,
        thumbnailImage: {
          ...thumbnail,
          alt: values.thumbnailImage.alt.trim() || thumbnail.alt,
        },
        galleryImages: galleryForApi(values.galleryImages),
        isFeatured: false,
        seo: buildSeoPayload(values.seo),
        ...productGstPayloadFromForm(values),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess("Product created.");
      createForm.reset(CREATE_DEFAULTS);
      setHiddenServerThumbnailKeys(new Set());
      goTo(listHref());
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: EditProductFormValues) => {
      if (!product) throw new Error("Product not loaded.");
      const thumbnailDirty = editForm.getFieldState("thumbnailImage").isDirty;
      const galleryDirty = editForm.getFieldState("galleryImages").isDirty;

      const payload: Parameters<typeof productsService.update>[1] = {
        name: values.name,
        categoryId: values.categoryId,
        subcategoryId: values.subcategoryId,
        shortDescription: values.shortDescription,
        fullDescription: values.fullDescription,
        sortOrder: values.sortOrder,
        seo: buildSeoPayload(values.seo),
        ...productGstPayloadFromForm(values),
      };

      if (thumbnailDirty && values.thumbnailImage.key) {
        const thumbnail = storedMediaToProductImage(
          { key: values.thumbnailImage.key, url: values.thumbnailImage.url },
          values.thumbnailImage.alt || values.name
        );
        if (thumbnail) {
          payload.thumbnailImage = {
            ...thumbnail,
            alt: values.thumbnailImage.alt.trim() || thumbnail.alt,
          };
        }
      } else if (thumbnailClearedOnServer) {
        throw new Error("Thumbnail image is required.");
      }

      if (galleryDirty) {
        payload.galleryImages = galleryForApi(values.galleryImages);
      }

      const updated = await productsService.update(product._id, payload);
      if (values.status !== product.status) {
        await productsService.setStatus(product._id, values.status);
      }
      return updated;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      if (productId) {
        void queryClient.invalidateQueries({ queryKey: ["products", productId] });
      }
      toastSuccess("Product updated.");
      if (productId) {
        goTo(viewHref(productId));
      }
    },
  });

  const loadError =
    productQuery.error instanceof ApiError
      ? productQuery.error.message
      : productQuery.isError
        ? "Unable to load product."
        : null;

  const cancelHref =
    mode === "create" ? listHref() : productId ? viewHref(productId) : listHref();

  const headerActions =
    isView && productId ? (
      <AdminRecordEditLinkAction href={editHref(productId)} label="Edit product" />
    ) : null;

  const thumbnailMediaValue = (image: {
    key: string;
    url: string;
  }): StoredMediaObject | null => {
    if (!image.key || !image.url) return null;
    return { key: image.key, url: image.url };
  };

  const viewCategoryName = viewCategoryQuery.data?.data.name ?? "—";
  const viewSubcategoryName = viewSubcategoryQuery.data?.data.name ?? "—";

  return (
    <AdminRecordPage title={recordTitle(mode)} backHref={listHref()} actions={headerActions}>
      {!isCreate && productQuery.isLoading && <Skeleton className="admin-record-skeleton" />}
      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && product && (
        <div className="admin-product-view">
          <AdminRecordPanel>
            <AdminRecordViewSectionHeader title="Product overview" />
            <div className="admin-product-view-hero">
              <div className="admin-product-view-thumbnail-column" aria-label="Product image">
                {product.thumbnailImage?.key ? (
                  <AdminViewImagePreview
                    src={
                      resolveMediaDisplayUrl({
                        key: product.thumbnailImage.key,
                        url: product.thumbnailImage.url,
                      }) || product.thumbnailImage.url
                    }
                    alt={product.thumbnailImage.alt?.trim() || product.name}
                    modalTitle={product.name}
                    className="admin-view-image-preview-trigger--product-thumb"
                  >
                    <div className="admin-product-view-thumbnail-frame">
                      <div className="admin-product-view-thumbnail-media">
                        <CategoryTableImage
                          image={product.thumbnailImage}
                          name={product.name}
                          className="admin-product-view-thumbnail-img"
                        />
                      </div>
                    </div>
                  </AdminViewImagePreview>
                ) : (
                  <p className="admin-profile-photo-empty-label">No product image on file</p>
                )}
                {product.thumbnailImage?.alt?.trim() ? (
                  <p className="admin-product-view-thumbnail-alt">{product.thumbnailImage.alt}</p>
                ) : null}
              </div>
              <div className="admin-product-view-overview">
                <div className="admin-product-view-title-row">
                  <h2 className="admin-product-view-name">{product.name}</h2>
                  <Badge variant={product.status === "active" ? "success" : "danger"}>
                    {product.status === "active" ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <ul className="admin-product-view-meta-chips" aria-label="Product highlights">
                  <li className="admin-product-view-chip tabular-nums">{product.productCode}</li>
                  <li className="admin-product-view-chip">Sort order {product.sortOrder}</li>
                </ul>
                <AdminRecordFieldGrid className="admin-record-field-grid--view admin-product-view-fields">
                  <AdminRecordField label="Category" value={viewCategoryName} />
                  <AdminRecordField label="Subcategory" value={viewSubcategoryName} />
                  <AdminRecordField label="Slug" value={product.slug} />
                </AdminRecordFieldGrid>
              </div>
            </div>
            <AdminRecordViewSectionHeader title="Descriptions" nested />
            <section className="admin-product-view-descriptions" aria-label="Descriptions">
              <div className="admin-product-view-description-block">
                <AdminRecordViewSectionHeading level={3} subdued>
                  Short description
                </AdminRecordViewSectionHeading>
                <p className="admin-product-view-description-text">{product.shortDescription}</p>
              </div>
              <div className="admin-product-view-description-block admin-product-view-description-block--full">
                <AdminRecordViewSectionHeading level={3} subdued>
                  Full description
                </AdminRecordViewSectionHeading>
                <p className="admin-product-view-description-text admin-product-view-description-text--pre-wrap">
                  {product.fullDescription}
                </p>
              </div>
            </section>
          </AdminRecordPanel>

          <AdminRecordPanel>
            <AdminRecordViewSectionHeader title="GST" />
            <AdminRecordFieldGrid className="admin-record-field-grid--view admin-product-view-fields">
              <AdminRecordField label="HSN code" value={product.hsnCode?.trim() || "—"} />
              <AdminRecordField label="GST type" value={productGstTypeLabel(product.gstType)} />
              <AdminRecordField
                label="GST value"
                value={
                  product.gstApplicable
                    ? formatProductGstValue(product.gstValue, product.gstType)
                    : "—"
                }
              />
              <AdminRecordField
                label="GST applicable"
                value={product.gstApplicable ? "Yes" : "No"}
              />
            </AdminRecordFieldGrid>
          </AdminRecordPanel>

          <AdminRecordPanel>
            <AdminRecordViewSectionHeader title="Product gallery">
              <AdminRecordViewSectionMeta>
                {product.galleryImages.length} image
                {product.galleryImages.length === 1 ? "" : "s"}
              </AdminRecordViewSectionMeta>
            </AdminRecordViewSectionHeader>
            {product.galleryImages.length > 0 ? (
              <ul className="admin-product-gallery-view-grid">
                {product.galleryImages.map((image) => {
                  const galleryPreviewSrc =
                    resolveMediaDisplayUrl({ key: image.key, url: image.url }) || image.url;
                  const galleryAlt = image.alt?.trim() || product.name;

                  return (
                    <li key={image.key}>
                      <article className="admin-product-gallery-view-card">
                        <AdminViewImagePreview
                          src={galleryPreviewSrc}
                          alt={galleryAlt}
                          modalTitle={galleryAlt}
                          className="admin-view-image-preview-trigger--gallery"
                        >
                          <div className="admin-product-gallery-view-media">
                            <span className="admin-product-gallery-view-order-badge">
                              Order {image.sortOrder}
                            </span>
                            <CategoryTableImage
                              image={image}
                              name={image.alt}
                              className="admin-product-gallery-view-image"
                            />
                          </div>
                        </AdminViewImagePreview>
                        <div className="admin-product-gallery-view-card-body">
                          <p className="admin-product-gallery-view-caption-alt">{image.alt}</p>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="admin-profile-photo-empty-label">No gallery images</p>
            )}
          </AdminRecordPanel>

          <AdminRecordPanel>
            <AdminRecordViewSectionHeader title="Search & metadata" />
            <AdminRecordFieldGrid className="admin-record-field-grid--view admin-product-view-seo-fields">
              <AdminRecordField label="Meta title" value={product.seo.metaTitle} />
              <AdminRecordField
                className="admin-record-form-span-full"
                label="Meta description"
                value={product.seo.metaDescription}
              />
              <AdminRecordField
                className="admin-record-form-span-full"
                label="Meta keywords"
                value={
                  product.seo.metaKeywords.length > 0
                    ? product.seo.metaKeywords.join(", ")
                    : "—"
                }
              />
            </AdminRecordFieldGrid>
          </AdminRecordPanel>
        </div>
      )}

      {mode === "create" && (
        <AdminRecordPanel>
          <form
            id="create-product-form"
            className="admin-record-form"
            noValidate
            onSubmit={createForm.handleSubmit((values) => createMutation.mutate(values))}
          >
            <div className="admin-product-record-form-sections">
            <ProductFormSection title="Product details">
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Product name"
                error={createForm.formState.errors.name?.message}
                required
              >
                <Input
                  {...createForm.register("name")}
                  maxLength={200}
                  hasError={!!createForm.formState.errors.name}
                />
              </FormField>
              <div className="admin-record-form-span-full admin-product-category-row">
                <FormField
                  label="Category"
                  error={createForm.formState.errors.categoryId?.message}
                  required
                >
                  <ParentCategorySelect
                    {...createForm.register("categoryId", {
                      onChange: () => {
                        createForm.setValue("subcategoryId", "", {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      },
                    })}
                    options={mainCategories}
                    isLoading={mainCategoriesQuery.isLoading}
                    hasError={!!createForm.formState.errors.categoryId}
                  />
                </FormField>
                <FormField
                  label="Subcategory"
                  error={createForm.formState.errors.subcategoryId?.message}
                  required
                >
                  <ProductSubcategorySelect
                    {...createForm.register("subcategoryId")}
                    options={createSubcategoriesQuery.data?.data ?? []}
                    isLoading={createSubcategoriesQuery.isLoading}
                    disabled={!watchedCreateCategoryId}
                    hasError={!!createForm.formState.errors.subcategoryId}
                  />
                </FormField>
              </div>
              <FormField
                className="admin-record-form-span-full"
                label="Short description"
                error={createForm.formState.errors.shortDescription?.message}
                required
              >
                <Textarea
                  rows={3}
                  {...createForm.register("shortDescription")}
                  maxLength={500}
                  hasError={!!createForm.formState.errors.shortDescription}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Full description"
                error={createForm.formState.errors.fullDescription?.message}
                required
              >
                <Textarea
                  rows={6}
                  {...createForm.register("fullDescription")}
                  maxLength={10000}
                  hasError={!!createForm.formState.errors.fullDescription}
                />
              </FormField>
            </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="GST">
              <AdminRecordFormGrid>
                <ProductGstFormFields form={createForm} />
              </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="Media">
              <div className="admin-product-media-stack">
                <div className="admin-product-thumbnail-block">
                  <FormField
                    label="Thumbnail image"
                    error={
                      createForm.formState.errors.thumbnailImage?.message ||
                      createForm.formState.errors.thumbnailImage?.root?.message
                    }
                    required
                  >
                    <AdminMediaImageUpload
                      key={`create-product-thumb-${pathname}`}
                      className="admin-product-thumbnail-upload"
                      module={MEDIA_MODULES.products}
                      value={thumbnailMediaValue(createThumbnail)}
                      previewSize="large"
                      onChange={(media) => {
                        const alt =
                          createForm.getValues("thumbnailImage.alt") ||
                          createForm.getValues("name") ||
                          "Product image";
                        createForm.setValue(
                          "thumbnailImage",
                          media
                            ? { key: media.key, url: media.url, alt }
                            : { key: "", url: "", alt: "" },
                          { shouldValidate: true, shouldDirty: true }
                        );
                      }}
                      showExternalError={false}
                      label=""
                    />
                  </FormField>
                  <FormField
                    label="Thumbnail alt text"
                    error={createForm.formState.errors.thumbnailImage?.alt?.message}
                    required
                  >
                    <Input
                      value={createThumbnail.alt}
                      maxLength={200}
                      onChange={(event) => {
                        createForm.setValue(
                          "thumbnailImage",
                          { ...createThumbnail, alt: event.target.value },
                          { shouldValidate: true, shouldDirty: true }
                        );
                      }}
                    />
                  </FormField>
                </div>
                <div className="admin-product-gallery-block">
                  <p className="admin-product-gallery-block-label">Gallery images</p>
                  <ProductGalleryEditor
                    value={createGallery ?? []}
                    defaultAlt={createForm.watch("name") || "Product image"}
                    error={createForm.formState.errors.galleryImages?.message}
                    onChange={(next) =>
                      createForm.setValue("galleryImages", next, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  />
                </div>
              </div>
            </ProductFormSection>

            <ProductFormSection title="SEO">
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Meta title"
                error={createForm.formState.errors.seo?.metaTitle?.message}
                required
              >
                <Input
                  {...createForm.register("seo.metaTitle")}
                  maxLength={200}
                  hasError={!!createForm.formState.errors.seo?.metaTitle}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Meta description"
                error={createForm.formState.errors.seo?.metaDescription?.message}
                required
              >
                <Textarea
                  rows={3}
                  {...createForm.register("seo.metaDescription")}
                  maxLength={500}
                  hasError={!!createForm.formState.errors.seo?.metaDescription}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Meta keywords"
                error={createForm.formState.errors.seo?.metaKeywordsInput?.message}
              >
                <Textarea
                  rows={2}
                  {...createForm.register("seo.metaKeywordsInput")}
                  maxLength={2000}
                  hasError={!!createForm.formState.errors.seo?.metaKeywordsInput}
                />
              </FormField>
            </AdminRecordFormGrid>
            </ProductFormSection>
            </div>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="create-product-form"
              submitLabel="Create product"
              isLoading={createMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}

      {mode === "edit" && product && (
        <AdminRecordPanel>
          <form
            id="edit-product-form"
            className="admin-record-form"
            noValidate
            onSubmit={editForm.handleSubmit((values) => updateMutation.mutate(values))}
          >
            <div className="admin-product-record-form-sections">
            <ProductFormSection
              title="Product details"
              description={`Product code: ${product.productCode}`}
            >
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Product name"
                error={editForm.formState.errors.name?.message}
                required
              >
                <Input {...editForm.register("name")} maxLength={200} />
              </FormField>
              <div className="admin-record-form-span-full admin-product-category-row">
                <FormField
                  label="Category"
                  error={editForm.formState.errors.categoryId?.message}
                  required
                >
                  <ParentCategorySelect
                    {...editForm.register("categoryId", {
                      onChange: () => {
                        editForm.setValue("subcategoryId", "", {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      },
                    })}
                    options={mainCategories}
                    isLoading={mainCategoriesQuery.isLoading}
                    hasError={!!editForm.formState.errors.categoryId}
                  />
                </FormField>
                <FormField
                  label="Subcategory"
                  error={editForm.formState.errors.subcategoryId?.message}
                  required
                >
                  <ProductSubcategorySelect
                    {...editForm.register("subcategoryId")}
                    options={editSubcategoriesQuery.data?.data ?? []}
                    currentSubcategory={
                      viewSubcategoryQuery.data?.data
                        ? {
                            _id: viewSubcategoryQuery.data.data._id,
                            name: viewSubcategoryQuery.data.data.name,
                          }
                        : { _id: product.subcategoryId, name: "Selected subcategory" }
                    }
                    isLoading={editSubcategoriesQuery.isLoading}
                    disabled={!watchedEditCategoryId}
                    hasError={!!editForm.formState.errors.subcategoryId}
                  />
                </FormField>
              </div>
              <FormField
                className="admin-record-form-span-full"
                label="Short description"
                error={editForm.formState.errors.shortDescription?.message}
                required
              >
                <Textarea rows={3} {...editForm.register("shortDescription")} maxLength={500} />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Full description"
                error={editForm.formState.errors.fullDescription?.message}
                required
              >
                <Textarea rows={6} {...editForm.register("fullDescription")} maxLength={10000} />
              </FormField>
            </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="GST">
              <AdminRecordFormGrid>
                <ProductGstFormFields form={editForm} />
              </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="Product settings">
            <AdminRecordFormGrid>
              <FormField label="Sort order" error={editForm.formState.errors.sortOrder?.message}>
                <Input
                  type="number"
                  min={0}
                  max={9999}
                  {...editForm.register("sortOrder", { valueAsNumber: true })}
                />
              </FormField>
              <FormField label="Status" error={editForm.formState.errors.status?.message}>
                <AdminActiveStatusSwitch
                  checked={editForm.watch("status") === "active"}
                  onCheckedChange={(checked) =>
                    editForm.setValue("status", checked ? "active" : "inactive", {
                      shouldDirty: true,
                    })
                  }
                />
              </FormField>
            </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="Media">
              <div className="admin-product-media-stack">
                <div className="admin-product-thumbnail-block">
                  <FormField label="Thumbnail image" required>
                    <AdminMediaImageUpload
                      className="admin-product-thumbnail-upload"
                      module={MEDIA_MODULES.products}
                      value={thumbnailMediaValue(editThumbnail)}
                      previewSize="large"
                      persistedObjectKey={persistedThumbnailKey}
                      onChange={(media, meta) => {
                        const alt =
                          editForm.getValues("thumbnailImage.alt") ||
                          editForm.getValues("name") ||
                          "Product image";
                        editForm.setValue(
                          "thumbnailImage",
                          media
                            ? { key: media.key, url: media.url, alt }
                            : { key: "", url: "", alt: "" },
                          { shouldValidate: true, shouldDirty: true }
                        );
                        if (meta?.clearedPersisted && serverThumbnailKey) {
                          hideServerThumbnailKey(serverThumbnailKey);
                        }
                      }}
                      existingPreviewUrl={persistedThumbnailKey ? product.thumbnailImage?.url : null}
                      showExternalError={false}
                      label=""
                    />
                  </FormField>
                  <FormField label="Thumbnail alt text" required>
                    <Input
                      value={editThumbnail.alt}
                      maxLength={200}
                      onChange={(event) => {
                        editForm.setValue(
                          "thumbnailImage",
                          { ...editThumbnail, alt: event.target.value },
                          { shouldValidate: true, shouldDirty: true }
                        );
                      }}
                    />
                  </FormField>
                </div>
                <div className="admin-product-gallery-block">
                  <p className="admin-product-gallery-block-label">Gallery images</p>
                  <ProductGalleryEditor
                    value={editGallery ?? []}
                    defaultAlt={editForm.watch("name") || "Product image"}
                    error={editForm.formState.errors.galleryImages?.message}
                    onChange={(next) =>
                      editForm.setValue("galleryImages", next, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  />
                </div>
              </div>
            </ProductFormSection>

            <ProductFormSection title="SEO">
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Meta title"
                error={editForm.formState.errors.seo?.metaTitle?.message}
                required
              >
                <Input
                  {...editForm.register("seo.metaTitle")}
                  maxLength={200}
                  hasError={!!editForm.formState.errors.seo?.metaTitle}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Meta description"
                error={editForm.formState.errors.seo?.metaDescription?.message}
                required
              >
                <Textarea
                  rows={3}
                  {...editForm.register("seo.metaDescription")}
                  maxLength={500}
                  hasError={!!editForm.formState.errors.seo?.metaDescription}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Meta keywords"
                error={editForm.formState.errors.seo?.metaKeywordsInput?.message}
              >
                <Textarea
                  rows={2}
                  {...editForm.register("seo.metaKeywordsInput")}
                  maxLength={2000}
                  hasError={!!editForm.formState.errors.seo?.metaKeywordsInput}
                />
              </FormField>
            </AdminRecordFormGrid>
            </ProductFormSection>
            </div>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="edit-product-form"
              isLoading={updateMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}
    </AdminRecordPage>
  );
}