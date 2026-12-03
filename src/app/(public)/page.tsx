import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Home,
  KeyRound,
  MapPin,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { HeroSearchBar } from "@/components/home/HeroSearchBar";
import type { PublicProperty } from "@/types/database";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  {
    title: "Buying a Home",
    subtitle: "Apartments, villas & builder floors",
    href: "/properties?listing_type=buy",
    icon: Home,
  },
  {
    title: "Renting a Home",
    subtitle: "Verified rentals with zero hassle",
    href: "/properties?listing_type=rent",
    icon: KeyRound,
  },
  {
    title: "PG & Co-living",
    subtitle: "Furnished stays for students & pros",
    href: "/properties?listing_type=pg",
    icon: Users,
  },
  {
    title: "Commercial",
    subtitle: "Offices, shops & retail spaces",
    href: "/properties?listing_type=commercial",
    icon: Store,
  },
];

const POPULAR_CITIES = [
  "Mumbai",
  "Delhi NCR",
  "Bangalore",
  "Pune",
  "Hyderabad",
  "Chennai",
];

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
      {/* 99acres-style Hero Banner + Tabbed Search */}
      <section className="relative bg-gradient-to-b from-primary/10 via-primary/5 to-background pt-12 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-4 py-1.5 text-xs font-medium text-primary shadow-sm">
            <ShieldCheck className="h-4 w-4" />
            <span>Verified Listings · Agent-Mediated Privacy</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">
            Properties to <span className="text-primary">Buy, Rent &amp; Invest</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground">
            Search verified homes, plots, and commercial spaces across top cities. Every inquiry is
            routed through dedicated agents to protect seller privacy.
          </p>

          <div className="pt-2">
            <HeroSearchBar />
          </div>
        </div>
      </section>

      {/* Explore by Category (99acres-style quick cards) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold tracking-tight">Get Started with Exploring Real Estate</h2>
          <Link href="/register">
            <Button variant="outline" size="sm">
              Post Property FREE
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/50 hover:shadow-md flex items-start gap-4"
              >
                <div className="rounded-lg bg-primary/10 p-3 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">{cat.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Cities */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-muted/30 p-6">
          <h2 className="text-lg font-bold mb-4">Explore Popular Cities</h2>
          <div className="flex flex-wrap gap-3">
            {POPULAR_CITIES.map((cityName) => (
              <Link
                key={cityName}
                href={`/properties?city=${encodeURIComponent(cityName)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {cityName}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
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
          </div>
        )}
      </section>
    </div>
  );
}
