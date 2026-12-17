/** True when `pathname` matches `href` or a nested route under it. */
export function isActivePath(pathname: string, href?: string) {
  if (!href) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}