"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, LogOut, Menu, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { AdminNotificationsBell } from "@/components/layout/AdminNotificationsBell";
import type { Profile } from "@/types/database";

export function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setIsLoggedIn(false);
        setProfile(null);
        return;
      }
      setIsLoggedIn(true);
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      setProfile(data);
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setProfile(null);
    router.push("/");
    router.refresh();
  }

  const dashboardHref =
    profile?.role === "seller"
      ? "/dashboard/seller"
      : profile?.role === "agent"
      ? "/dashboard/agent"
      : profile?.role === "admin"
      ? "/dashboard/admin"
      : "/dashboard/seller/profile";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
          <Building2 className="h-6 w-6" />
          <span>SJ Properties Group</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/properties" className="text-foreground/80 hover:text-primary transition-colors">
            Browse Properties
          </Link>
          <Link href="/requirements" className="text-foreground/80 hover:text-primary transition-colors">
            Post Requirement
          </Link>
          {isLoggedIn && (
            <Link href={dashboardHref} className="text-foreground/80 hover:text-primary transition-colors">
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <>
              {profile?.role === "admin" && <AdminNotificationsBell />}
              <Link href={dashboardHref}>
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  <span className="capitalize">{profile?.role || "Profile"}</span>
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-1.5">
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-md hover:bg-accent"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          <Link
            href="/properties"
            className="block text-sm font-medium py-2"
            onClick={() => setMobileOpen(false)}
          >
            Browse Properties
          </Link>
          {profile ? (
            <>
              <Link
                href={dashboardHref}
                className="block text-sm font-medium py-2"
                onClick={() => setMobileOpen(false)}
              >
                Dashboard ({profile.role})
              </Link>
              <Button variant="outline" size="sm" onClick={handleSignOut} className="w-full">
                Sign Out
              </Button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button size="sm" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
