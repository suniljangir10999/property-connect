import { Suspense } from "react";
import { Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { PropertyFilters } from "@/components/properties/PropertyFilters";
import type { PublicProperty } from "@/types/database";

export const dynamic = "force-dynamic";

interface PropertiesPageProps {
  searchParams: Promise<{
    q?: string;
    city?: string;
    type?: string;
    minPrice?: string;
    maxPrice?: string;
    bedrooms?: string;
  }>;
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("public_properties")
    .select("*")
    .order("created_at", { ascending: false });

  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,area.ilike.%${params.q}%,description.ilike.%${params.q}%`);
  }
  if (params.city) {
    query = query.ilike("city", `%${params.city}%`);
  }
  if (params.type) {
    query = query.eq("property_type", params.type);
  }
  if (params.minPrice) {
    query = query.gte("price", Number(params.minPrice));
  }
  if (params.maxPrice) {
    query = query.lte("price", Number(params.maxPrice));
  }
  if (params.bedrooms) {
    query = query.gte("bedrooms", Number(params.bedrooms));
  }

  const { data: properties } = await query;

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Browse Properties</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Showing {enriched.length} {enriched.length === 1 ? "property" : "properties"}
        </p>
      </div>

      <Suspense fallback={<div className="h-24 rounded-xl bg-muted animate-pulse" />}>
        <PropertyFilters />
      </Suspense>

      {enriched.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {enriched.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <Building2 className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-lg font-semibold">No matching properties found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your search keywords, price range, or location filters.
          </p>
        </div>
      )}
    </div>
  );
}
