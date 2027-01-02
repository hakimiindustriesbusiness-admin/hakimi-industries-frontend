export const adminRoutes = {
  overview: "/admin/overview",
  productsCategories: "/admin/products/categories",
  productCategoryNew: "/admin/products/categories/new",
  productCategoryView: (categoryId: string) => `/admin/products/categories/${categoryId}`,
  productCategoryEdit: (categoryId: string) =>
    `/admin/products/categories/${categoryId}?mode=edit`,
  productsSubCategories: "/admin/products/sub-categories",
  productSubCategoryNew: "/admin/products/sub-categories/new",
  productSubCategoryView: (categoryId: string) => `/admin/products/sub-categories/${categoryId}`,
  productSubCategoryEdit: (categoryId: string) =>
    `/admin/products/sub-categories/${categoryId}?mode=edit`,
  products: "/admin/products",
  productNew: "/admin/products/new",
  productView: (productId: string) => `/admin/products/${productId}`,
  productEdit: (productId: string) => `/admin/products/${productId}?mode=edit`,
  productsVariants: "/admin/products/variants",
  productVariantNew: "/admin/products/variants/new",
  productVariantView: (productId: string, variantId: string) =>
    `/admin/products/variants/${variantId}?productId=${encodeURIComponent(productId)}`,
  productVariantEdit: (productId: string, variantId: string) =>
    `/admin/products/variants/${variantId}?productId=${encodeURIComponent(productId)}&mode=edit`,
  productsSpecifications: "/admin/products/specifications",
  productSpecificationNew: "/admin/products/specifications/new",
  productSpecificationView: (specificationId: string) =>
    `/admin/products/specifications/${specificationId}`,
  productSpecificationEdit: (specificationId: string) =>
    `/admin/products/specifications/${specificationId}?mode=edit`,
  login: "/admin/login",
  changePassword: "/admin/change-password",
  users: "/admin/people-access/users",
  userNew: "/admin/people-access/users/new",
  userView: (userId: string) => `/admin/people-access/users/${userId}`,
  userEdit: (userId: string) => `/admin/people-access/users/${userId}?mode=edit`,
  myProfile: "/admin/people-access/my-profile",
  rolesPermissions: "/admin/people-access/roles-permissions",
  roleNew: "/admin/people-access/roles-permissions/new",
  roleView: (roleId: string) => `/admin/people-access/roles-permissions/${roleId}`,
  roleEdit: (roleId: string) => `/admin/people-access/roles-permissions/${roleId}?mode=edit`,
  salesProductPackaging: "/admin/sales/product-packaging",
  salesProductPackagingNew: "/admin/sales/product-packaging/new",
  salesProductPackagingView: (packagingId: string) =>
    `/admin/sales/product-packaging/${packagingId}`,
  salesProductPackagingEdit: (packagingId: string) =>
    `/admin/sales/product-packaging/${packagingId}?mode=edit`,
  salesEnquiries: "/admin/sales/enquiries",
  salesEnquiryNew: "/admin/sales/enquiries/new",
  salesEnquiryView: (enquiryId: string) => `/admin/sales/enquiries/${enquiryId}`,
  salesEnquiryEdit: (enquiryId: string) =>
    `/admin/sales/enquiries/${enquiryId}?mode=edit`,
  salesQuotations: "/admin/sales/quotations",
  salesQuotationNew: "/admin/sales/quotations/new",
  salesQuotationView: (quotationId: string) => `/admin/sales/quotations/${quotationId}`,
  salesQuotationEdit: (quotationId: string) =>
    `/admin/sales/quotations/${quotationId}?mode=edit`,
  businessCategories: "/admin/business-categories",
  businessCategoryNew: "/admin/business-categories/new",
  businessCategoryView: (categoryId: string) => `/admin/business-categories/${categoryId}`,
  businessCategoryEdit: (categoryId: string) =>
    `/admin/business-categories/${categoryId}?mode=edit`,
  /** @deprecated Use businessCategories — kept for redirects. */
  businessContactsCategories: "/admin/business-contacts/categories",
  businessContacts: "/admin/business-contacts",
  businessContactNew: "/admin/business-contacts/new",
  businessContactView: (contactId: string) => `/admin/business-contacts/${contactId}`,
  businessContactEdit: (contactId: string) =>
    `/admin/business-contacts/${contactId}?mode=edit`,
  /** @deprecated Use businessContacts — kept for redirects. */
  businessContactsListLegacy: "/admin/business-contacts/contacts",
  termsAndConditions: "/admin/company-content/terms-and-conditions",
  termsAndConditionsNew: "/admin/company-content/terms-and-conditions/new",
  termsAndConditionsView: (contentId: string) =>
    `/admin/company-content/terms-and-conditions/${contentId}`,
  termsAndConditionsEdit: (contentId: string) =>
    `/admin/company-content/terms-and-conditions/${contentId}?mode=edit`,
  privacyPolicy: "/admin/company-content/privacy-policy",
  privacyPolicyNew: "/admin/company-content/privacy-policy/new",
  privacyPolicyView: (contentId: string) => `/admin/company-content/privacy-policy/${contentId}`,
  privacyPolicyEdit: (contentId: string) =>
    `/admin/company-content/privacy-policy/${contentId}?mode=edit`,
  websiteMedia: "/admin/media-management/website-media",
  websiteMediaNew: "/admin/media-management/website-media/new",
  websiteMediaView: (websiteMediaId: string) =>
    `/admin/media-management/website-media/${websiteMediaId}`,
  websiteMediaEdit: (websiteMediaId: string) =>
    `/admin/media-management/website-media/${websiteMediaId}?mode=edit`,
} as const;