import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminCapability, hasAdminCapability, isAdminRole } from "@/lib/auth/permissions";

export async function requireAdminCapability(capability: AdminCapability) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.active || !isAdminRole(profile.role)) redirect("/admin/login");
  if (!hasAdminCapability(profile.role, capability)) redirect("/admin");

  return { supabase, user, role: profile.role };
}
