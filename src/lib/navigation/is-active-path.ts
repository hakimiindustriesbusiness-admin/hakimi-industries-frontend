/** True when `pathname` matches `href` or a nested route under it. */
export function isActivePath(pathname: string, href?: string) {
  if (!href) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const ADMIN_PRODUCTS_PREFIX = "/admin/products";

/** Segments under `/admin/products` that belong to sibling nav items, not the Products catalog. */
const ADMIN_PRODUCTS_NON_CATALOG_SEGMENTS = new Set([
  "categories",
  "sub-categories",
  "variants",
  "specifications",
  "catalog",
]);

/**
 * Products submenu — list / new / view / edit only (not categories, specs, etc.).
 */
export function isAdminProductCatalogPath(pathname: string) {
  if (pathname === ADMIN_PRODUCTS_PREFIX || pathname === `${ADMIN_PRODUCTS_PREFIX}/new`) {
    return true;
  }
  if (!pathname.startsWith(`${ADMIN_PRODUCTS_PREFIX}/`)) {
    return false;
  }
  const segment = pathname.slice(`${ADMIN_PRODUCTS_PREFIX}/`.length).split("/")[0] ?? "";
  if (ADMIN_PRODUCTS_NON_CATALOG_SEGMENTS.has(segment)) {
    return false;
  }
  return true;
}