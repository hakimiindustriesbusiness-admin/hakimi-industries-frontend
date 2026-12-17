import type { IconType } from "react-icons";
import { HiOutlineSquares2X2, HiOutlineUserGroup, HiOutlineUser, HiOutlineShieldCheck } from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";

export interface AdminNavItem {
  id: string;
  label: string;
  href?: string;
  icon?: IconType;
  children?: AdminNavItem[];
  /** Future: permission keys from backend */
  permission?: string;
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
        id: "users",
        label: "User Directory",
        href: adminRoutes.users,
        icon: HiOutlineUserGroup,
      },
      {
        id: "my-profile",
        label: "My Profile",
        href: adminRoutes.myProfile,
        icon: HiOutlineUser,
      },
      {
        id: "roles-permissions",
        label: "Roles & Permissions",
        href: adminRoutes.rolesPermissions,
        icon: HiOutlineShieldCheck,
      },
    ],
  },
];