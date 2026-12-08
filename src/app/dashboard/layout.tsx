import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, Inbox, LayoutDashboard, PlusCircle, Shield, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const role = profile?.role || "buyer";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-60 shrink-0 space-y-2">
          <div className="rounded-xl border border-border bg-card p-4 space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {role} Portal
            </p>
            <p className="font-semibold truncate">{profile?.full_name || user.email}</p>
          </div>

          <nav className="rounded-xl border border-border bg-card p-2 space-y-1 text-sm">
            {role === "seller" && (
              <>
                <Link
                  href="/dashboard/seller"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
                >
                  <LayoutDashboard className="h-4 w-4 text-primary" />
                  My Properties
                </Link>
                <Link
                  href="/dashboard/seller/profile"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
                >
                  <UserCheck className="h-4 w-4 text-primary" />
                  Seller Profile
                </Link>
                <Link
                  href="/dashboard/seller/properties/new"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
                >
                  <PlusCircle className="h-4 w-4 text-primary" />
                  Add Property
                </Link>
              </>
            )}

            {role === "agent" && (
              <Link
                href="/dashboard/agent"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
              >
                <Inbox className="h-4 w-4 text-primary" />
                Assigned Inquiries
              </Link>
            )}

            {role === "admin" && (
              <Link
                href="/dashboard/admin"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
              >
                <Shield className="h-4 w-4 text-primary" />
                Admin Console
              </Link>
            )}

            <Link
              href="/properties"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
            >
              <Building2 className="h-4 w-4 text-muted-foreground" />
              Public Listings
            </Link>

            {role !== "seller" && (
              <>
                <Link
                  href="/dashboard/seller/profile"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
                >
                  <UserCheck className="h-4 w-4 text-primary" />
                  Profile
                </Link>
                <Link
                  href="/dashboard/seller/properties/new"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-accent"
                >
                  <PlusCircle className="h-4 w-4 text-primary" />
                  Add a Property
                </Link>
              </>
            )}
          </nav>
        </aside>

        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
