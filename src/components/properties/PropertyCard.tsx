import Link from "next/link";
import { Bath, BedDouble, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import type { PublicProperty } from "@/types/database";

interface PropertyCardProps {
  property: PublicProperty;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const primaryImage =
    property.property_images?.find((img) => img.is_primary)?.url ||
    property.property_images?.[0]?.url ||
    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80";

  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <Card className="overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/40">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={primaryImage}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <Badge className="bg-background/90 text-foreground backdrop-blur-sm">
              {property.property_type}
            </Badge>
            {property.listing_type && (
              <Badge variant="secondary" className="uppercase text-[10px]">
                {property.listing_type === "buy" ? "For Sale" : property.listing_type}
              </Badge>
            )}
          </div>
          {property.is_verified && (
            <Badge className="absolute right-3 top-3 bg-emerald-600 text-white gap-1">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </Badge>
          )}
        </div>
        <CardContent className="p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
              {property.title}
            </h3>
            <span className="font-bold text-primary whitespace-nowrap">
              {formatPrice(property.price)}
              {(property.listing_type === "rent" || property.listing_type === "pg") && (
                <span className="text-xs font-normal text-muted-foreground">/mo</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">
              {property.area}, {property.city}
            </span>
          </div>

          <div className="flex items-center gap-4 pt-2 border-t border-border text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5" />
              {property.bedrooms} Beds
            </span>
            <span className="flex items-center gap-1">
              <Bath className="h-3.5 w-3.5" />
              {property.bathrooms} Baths
            </span>
            <span className="flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5" />
              {property.size_sqft.toLocaleString()} sqft
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
