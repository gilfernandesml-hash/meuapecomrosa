import type { Metadata } from "next";
import { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { requireAdminCapability } from "@/lib/auth/admin";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { role } = await requireAdminCapability("view_dashboard");
  return <div className="min-h-screen bg-[#f3f1ed] md:flex"><AdminSidebar role={role}/><main className="min-w-0 flex-1 p-5 md:p-10">{children}</main></div>;
}
