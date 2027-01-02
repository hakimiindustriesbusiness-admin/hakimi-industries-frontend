import type { IconType } from "react-icons";
import {
  HiOutlineArchiveBox,
  HiOutlineBuildingOffice2,
  HiOutlineClipboardDocumentList,
  HiOutlineCube,
  HiOutlineCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineInbox,
  HiOutlinePhoto,
  HiOutlineRectangleStack,
  HiOutlineUserCircle,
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
    label: "Master Management",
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
    id: "media-management",
    label: "Media Management",
    icon: HiOutlinePhoto,
    permission: "website-media",
    children: [
      {
        id: "website-media",
        label: "Website Media",
        href: adminRoutes.websiteMedia,
        icon: HiOutlinePhoto,
        permission: "website-media",
      },
    ],
  },
  {
    id: "company-content",
    label: "Company Content",
    icon: HiOutlineClipboardDocumentList,
    permission: "company-contents",
    children: [
      {
        id: "terms-and-conditions",
        label: "Terms & Conditions",
        href: adminRoutes.termsAndConditions,
        icon: HiOutlineDocumentText,
        permission: "company-contents",
      },
      {
        id: "privacy-policy",
        label: "Privacy Policy",
        href: adminRoutes.privacyPolicy,
        icon: HiOutlineShieldCheck,
        permission: "company-contents",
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
    ],
  },
  {
    id: "quotation-management",
    label: "Quotation Management",
    icon: HiOutlineDocumentText,
    children: [
      {
        id: "enquiries",
        label: "Enquiries",
        href: adminRoutes.salesEnquiries,
        icon: HiOutlineInbox,
        permission: "enquiries",
      },
      {
        id: "quotations-listing",
        label: "Quotations",
        href: adminRoutes.salesQuotations,
        icon: HiOutlineDocumentText,
        permission: "quotations",
      },
    ],
  },
  {
    id: "business-contacts",
    label: "Contact Management",
    icon: HiOutlineBuildingOffice2,
    children: [
      {
        id: "business-contact-categories",
        label: "Business Categories",
        href: adminRoutes.businessCategories,
        icon: HiOutlineTag,
      },
      {
        id: "business-contacts-list",
        label: "All Business Contacts",
        href: adminRoutes.businessContacts,
        icon: HiOutlineUserCircle,
      },
    ],
  },
];