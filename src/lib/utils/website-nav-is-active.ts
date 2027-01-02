/** Whether `href` matches the current public-site pathname (including subpaths). */
export function websiteNavIsActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}