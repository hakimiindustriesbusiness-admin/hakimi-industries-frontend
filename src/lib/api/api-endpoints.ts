import { API_PREFIX } from "@/lib/constants/api.constants";

const auth = `${API_PREFIX}/auth`;
const users = `${API_PREFIX}/users`;
const roles = `${API_PREFIX}/roles`;
const media = `${API_PREFIX}/media`;
const adminCategories = `${API_PREFIX}/admin/categories`;
const adminProducts = `${API_PREFIX}/admin/products`;
const adminProductSpecifications = `${API_PREFIX}/admin/product-specifications`;
const adminProductVariants = `${API_PREFIX}/admin/product-variants`;
const adminProductPackaging = `${API_PREFIX}/admin/product-packaging`;
const businessCategories = `${API_PREFIX}/business-categories`;
const businessContacts = `${API_PREFIX}/business-contacts`;
const enquiries = `${API_PREFIX}/enquiries`;
const quotations = `${API_PREFIX}/quotations`;
const companyContents = `${API_PREFIX}/company-contents`;
const websiteMedia = `${API_PREFIX}/website-media`;

export const apiEndpoints = {
  health: `${API_PREFIX}/health`,
  auth: {
    login: `${auth}/login`,
    logout: `${auth}/logout`,
    me: `${auth}/me`,
    firstLoginChangePassword: `${auth}/first-login/change-password`,
    changePassword: `${auth}/change-password`,
  },
  users: {
    list: users,
    create: users,
    byId: (userId: string) => `${users}/${userId}`,
    status: (userId: string) => `${users}/${userId}/status`,
    resendCredentials: (userId: string) => `${users}/${userId}/resend-credentials`,
  },
  roles: {
    list: roles,
    create: roles,
    byId: (roleId: string) => `${roles}/${roleId}`,
  },
  media: {
    upload: `${media}/upload`,
    delete: media,
  },
  categories: {
    list: adminCategories,
    create: adminCategories,
    byId: (categoryId: string) => `${adminCategories}/${categoryId}`,
    status: (categoryId: string) => `${adminCategories}/${categoryId}/status`,
  },
  products: {
    list: adminProducts,
    create: adminProducts,
    byId: (productId: string) => `${adminProducts}/${productId}`,
    status: (productId: string) => `${adminProducts}/${productId}/status`,
    variantSpecifications: (productId: string) =>
      `${adminProducts}/${productId}/variant-specifications`,
    variants: (productId: string) => `${adminProducts}/${productId}/variants`,
    variantById: (productId: string, variantId: string) =>
      `${adminProducts}/${productId}/variants/${variantId}`,
    variantStatus: (productId: string, variantId: string) =>
      `${adminProducts}/${productId}/variants/${variantId}/status`,
    variantDefault: (productId: string, variantId: string) =>
      `${adminProducts}/${productId}/variants/${variantId}/default`,
  },
  productVariants: {
    list: adminProductVariants,
    productOptions: `${adminProductVariants}/products`,
  },
  productSpecifications: {
    list: adminProductSpecifications,
    create: adminProductSpecifications,
    byId: (specificationId: string) => `${adminProductSpecifications}/${specificationId}`,
    bySubcategory: (subcategoryId: string) =>
      `${adminProductSpecifications}/subcategory/${subcategoryId}`,
    status: (specificationId: string) =>
      `${adminProductSpecifications}/${specificationId}/status`,
  },
  productPackaging: {
    list: adminProductPackaging,
    create: adminProductPackaging,
    byId: (packagingId: string) => `${adminProductPackaging}/${packagingId}`,
    status: (packagingId: string) => `${adminProductPackaging}/${packagingId}/status`,
    byVariant: (variantId: string) => `${adminProductPackaging}/variant/${variantId}`,
  },
  businessCategories: {
    list: businessCategories,
    create: businessCategories,
    active: `${businessCategories}/active`,
    byId: (categoryId: string) => `${businessCategories}/${categoryId}`,
    status: (categoryId: string) => `${businessCategories}/${categoryId}/status`,
  },
  businessContacts: {
    list: businessContacts,
    create: businessContacts,
    active: `${businessContacts}/active`,
    byId: (contactId: string) => `${businessContacts}/${contactId}`,
    status: (contactId: string) => `${businessContacts}/${contactId}/status`,
  },
  enquiries: {
    list: enquiries,
    create: enquiries,
    statistics: `${enquiries}/statistics`,
    byId: (enquiryId: string) => `${enquiries}/${enquiryId}`,
    purchaseStatus: (enquiryId: string) => `${enquiries}/${enquiryId}/purchase-status`,
    notes: (enquiryId: string) => `${enquiries}/${enquiryId}/notes`,
    attachment: (enquiryId: string, attachmentId: string) =>
      `${enquiries}/${enquiryId}/attachments/${attachmentId}`,
    byClient: (clientId: string) => `${enquiries}/client/${clientId}`,
  },
  quotations: {
    list: quotations,
    create: quotations,
    statistics: `${quotations}/statistics`,
    byId: (quotationId: string) => `${quotations}/${quotationId}`,
    status: (quotationId: string) => `${quotations}/${quotationId}/status`,
    calculate: (quotationId: string) => `${quotations}/${quotationId}/calculate`,
    generatePdf: (quotationId: string) => `${quotations}/${quotationId}/generate-pdf`,
    pdf: (quotationId: string) => `${quotations}/${quotationId}/pdf`,
    pdfVersions: (quotationId: string) => `${quotations}/${quotationId}/pdf-versions`,
    pdfVersion: (quotationId: string, version: number) =>
      `${quotations}/${quotationId}/pdf-versions/${version}`,
    send: (quotationId: string) => `${quotations}/${quotationId}/send`,
    deliveryHistory: (quotationId: string) => `${quotations}/${quotationId}/delivery-history`,
  },
  companyContents: {
    list: companyContents,
    create: companyContents,
    privacyPolicy: `${companyContents}/privacy-policy`,
    termsAndConditions: `${companyContents}/terms-and-conditions`,
    termsByModule: `${companyContents}/terms`,
    byId: (contentId: string) => `${companyContents}/${contentId}`,
    status: (contentId: string) => `${companyContents}/${contentId}/status`,
    default: (contentId: string) => `${companyContents}/${contentId}/default`,
  },
  websiteMedia: {
    list: websiteMedia,
    create: websiteMedia,
    checkSlug: `${websiteMedia}/check-slug`,
    upload: `${websiteMedia}/upload`,
    uploadImage: `${websiteMedia}/upload`,
    uploadVideo: `${websiteMedia}/upload`,
    uploadThumbnail: `${websiteMedia}/upload`,
    deleteMedia: `${websiteMedia}/media`,
    streamFile: (fileName: string) =>
      `${websiteMedia}/media/website-media/${encodeURIComponent(fileName)}`,
    byId: (websiteMediaId: string) => `${websiteMedia}/${websiteMediaId}`,
    update: (websiteMediaId: string) => `${websiteMedia}/${websiteMediaId}`,
    status: (websiteMediaId: string) => `${websiteMedia}/${websiteMediaId}/status`,
    restore: (websiteMediaId: string) => `${websiteMedia}/${websiteMediaId}/restore`,
    publicBySlug: (slug: string) => `${API_PREFIX}/public/website-media/${slug}`,
  },
} as const;

/** Backend module registry — not implemented on API yet. */
export const permissionModuleRegistryEndpoint = `${API_PREFIX}/permissions/modules`;