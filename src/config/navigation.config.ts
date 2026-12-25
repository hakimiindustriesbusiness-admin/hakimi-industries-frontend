import type { IconType } from "react-icons";
import {
  HiOutlineArchiveBox,
  HiOutlineClipboardDocumentList,
  HiOutlineCube,
  HiOutlineCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineInbox,
  HiOutlineRectangleStack,
  HiOutlineShieldCheck,
  HiOutlineShoppingBag,
  HiOutlineSquares2X2,
  HiOutlineSwatch,
  HiOutlineTag,
  HiOutlineUser,
  HiOutlineUserGroup,
} from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { isAdminProductCatalogPath } from "@/lib/navigation/is-active-path";

export interface AdminNavItem {
  id: string;
  label: string;
  href?: string;
  icon?: IconType;
  children?: AdminNavItem[];
  /** Future: permission keys from backend */
  permission?: string;
  /** When set, overrides default prefix matching for the active nav state. */
  isActive?: (pathname: string) => boolean;
}

export const adminNavigation: AdminNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: adminRoutes.overview,
    icon: HiOutlineSquares2X2,
  },
  {
    id: "people-access",
    label: "People & access",
    icon: HiOutlineUserGroup,
    children: [
      {
        id: "roles-permissions",
        label: "Roles & Permissions",
        href: adminRoutes.rolesPermissions,
        icon: HiOutlineShieldCheck,
      },
      {
        id: "users",
        label: "Users",
        href: adminRoutes.users,
        icon: HiOutlineUserGroup,
      },
      {
        id: "my-profile",
        label: "My Profile",
        href: adminRoutes.myProfile,
        icon: HiOutlineUser,
      },
    ],
  },
  {
    id: "products",
    label: "Products",
    icon: HiOutlineCube,
    children: [
      {
        id: "categories",
        label: "Categories",
        href: adminRoutes.productsCategories,
        icon: HiOutlineTag,
      },
      {
        id: "sub-categories",
        label: "Sub categories",
        href: adminRoutes.productsSubCategories,
        icon: HiOutlineRectangleStack,
      },
      {
        id: "products-list",
        label: "Products",
        href: adminRoutes.products,
        icon: HiOutlineShoppingBag,
        isActive: isAdminProductCatalogPath,
      },
      {
        id: "product-specifications",
        label: "Product specifications",
        href: adminRoutes.productsSpecifications,
        icon: HiOutlineClipboardDocumentList,
      },
      {
        id: "product-variants",
        label: "Product variants",
        href: adminRoutes.productsVariants,
        icon: HiOutlineSwatch,
      },
    ],
  },
  {
    id: "sales-management",
    label: "Sales Management",
    icon: HiOutlineCurrencyDollar,
    children: [
      {
        id: "product-packaging",
        label: "Product Packaging",
        href: adminRoutes.salesProductPackaging,
        icon: HiOutlineArchiveBox,
      },
      {
        id: "enquiries",
        label: "Enquiries",
        href: adminRoutes.salesEnquiries,
        icon: HiOutlineInbox,
      },
      {
        id: "quotations",
        label: "Quotations",
        href: adminRoutes.salesQuotations,
        icon: HiOutlineDocumentText,
      },
    ],
  },
];