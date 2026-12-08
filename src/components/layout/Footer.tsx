import Link from "next/link";
import { Building2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Building2 className="h-5 w-5 text-primary" />
            <span>SJ Properties Group</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Trusted, agent-mediated real estate marketplace. Seller privacy protected.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/properties" className="hover:text-foreground">
              Properties
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
