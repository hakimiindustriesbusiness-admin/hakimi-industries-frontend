import type { ProductGstType } from "@/lib/constants/product-catalog.constants";

export type ProductStatus = "active" | "inactive";

export interface ProductImage {
  key: string;
  url: string;
  alt: string;
}

export interface ProductGalleryImage extends ProductImage {
  sortOrder: number;
}

export interface ProductSeo {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
}

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  categoryId: string;
  subcategoryId: string;
  shortDescription: string;
  fullDescription: string;
  productCode: string;
  thumbnailImage: ProductImage;
  galleryImages: ProductGalleryImage[];
  status: ProductStatus;
  sortOrder: number;
  isFeatured: boolean;
  hsnCode?: string | null;
  gstApplicable: boolean;
  gstType: ProductGstType;
  gstValue: number;
  seo: ProductSeo;
  createdAt: string;
  updatedAt: string;
  isDeleted?: boolean;
}

export type ProductSortField = "sortOrder" | "name" | "createdAt" | "productCode";
export type ProductSortOrder = "asc" | "desc";

export interface ListProductsQuery {
  page?: number;
  perPage?: number;
  search?: string;
  categoryId?: string;
  subcategoryId?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  sort?: ProductSortField;
  order?: ProductSortOrder;
}

export interface CreateProductPayload {
  name: string;
  categoryId: string;
  subcategoryId: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailImage: ProductImage;
  galleryImages?: ProductGalleryImage[];
  status?: ProductStatus;
  sortOrder?: number;
  isFeatured?: boolean;
  hsnCode?: string | null;
  gstApplicable?: boolean;
  gstType?: ProductGstType;
  gstValue?: number;
  seo: ProductSeo;
}

export interface UpdateProductPayload {
  name?: string;
  categoryId?: string;
  subcategoryId?: string;
  shortDescription?: string;
  fullDescription?: string;
  thumbnailImage?: ProductImage;
  galleryImages?: ProductGalleryImage[];
  status?: ProductStatus;
  sortOrder?: number;
  isFeatured?: boolean;
  hsnCode?: string | null;
  gstApplicable?: boolean;
  gstType?: ProductGstType;
  gstValue?: number;
  seo?: ProductSeo;
}