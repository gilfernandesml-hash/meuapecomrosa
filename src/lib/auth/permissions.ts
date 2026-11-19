export const ADMIN_ROLES = ["admin", "editor"] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];
export type AdminCapability = "view_dashboard" | "manage_properties" | "manage_site";

export function isAdminRole(role: unknown): role is AdminRole {
  return typeof role === "string" && ADMIN_ROLES.includes(role as AdminRole);
}

export function hasAdminCapability(role: unknown, capability: AdminCapability) {
  if (!isAdminRole(role)) return false;
  if (role === "admin") return true;
  return capability === "view_dashboard" || capability === "manage_properties";
}

export function canAccessAdminPath(role: unknown, pathname: string) {
  if (!isAdminRole(role)) return false;
  if (role === "admin") return true;
  return pathname === "/admin" || pathname === "/admin/imoveis" || pathname.startsWith("/admin/imoveis/");
}
