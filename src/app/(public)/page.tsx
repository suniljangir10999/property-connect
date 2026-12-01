import Link from "next/link";
import { ArrowRight, Building2, ShieldCheck, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/properties/PropertyCard";
import type { PublicProperty } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: properties } = await supabase
    .from("public_properties")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(6);

  const propertyIds = (properties || []).map((p) => p.id);
  const { data: images } = propertyIds.length
    ? await supabase
        .from("property_images")
        .select("*")
        .in("property_id", propertyIds)
        .order("display_order", { ascending: true })
    : { data: [] };

  const enriched: PublicProperty[] = (properties || []).map((p) => ({
    ...p,
    property_images: (images || []).filter((img) => img.property_id === p.id),
  }));

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-primary/5 via-background to-background py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <ShieldCheck className="h-4 w-4" />
            <span>Verified Listings · Agent-Mediated Privacy</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground">
            Find Your Next Property with{" "}
            <span className="text-primary">Complete Confidence</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground">
            Browse apartments, houses, villas, plots, and commercial spaces. Every inquiry is
            handled by a dedicated agent first—protecting seller privacy and ensuring smooth
            communication.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link href="/properties">
              <Button size="lg" className="gap-2">
                Browse Properties
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline">
                List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-2">
            <Building2 className="h-8 w-8 text-primary" />
            <h3 className="font-semibold text-lg">Curated Listings</h3>
            <p className="text-sm text-muted-foreground">
              Explore detailed property specs, high-resolution galleries, and transparent pricing.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 space-y-2">
            <ShieldCheck className="h-8 w-8 text-primary" />
            <h3 className="font-semibold text-lg">Seller Privacy First</h3>
            <p className="text-sm text-muted-foreground">
              Seller personal details are never exposed publicly. All inquiries go through vetted agents.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 space-y-2">
            <Users className="h-8 w-8 text-primary" />
            <h3 className="font-semibold text-lg">Dedicated Agents</h3>
            <p className="text-sm text-muted-foreground">
              Agents review every buyer inquiry and coordinate viewings and negotiations seamlessly.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Latest Properties</h2>
            <p className="text-sm text-muted-foreground">
              Recently listed properties available now
            </p>
          </div>
          <Link href="/properties">
            <Button variant="ghost" className="gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {enriched.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {enriched.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <Building2 className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <h3 className="mt-3 font-semibold">No properties listed yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to list a property on PropertyConnect.
            </p>
            <Link href="/register" className="mt-4 inline-block">
              <Button size="sm">Register as Seller</Button>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
