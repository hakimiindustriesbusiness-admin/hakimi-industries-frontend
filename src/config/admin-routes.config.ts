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
  salesEnquiries: "/admin/sales/enquiries",
  salesQuotations: "/admin/sales/quotations",
} as const;