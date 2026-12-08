import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bath, BedDouble, Check, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ContactAgentModal } from "@/components/inquiries/ContactAgentModal";
import { PropertyGallery } from "@/components/properties/PropertyGallery";
import { WhatsAppEnquiryButton } from "@/components/properties/WhatsAppEnquiryButton";
import { ReportListingModal } from "@/components/properties/ReportListingModal";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Query ONLY the public_properties view (strictly hides seller_id & seller PII)
  const { data: property } = await supabase
    .from("public_properties")
    .select("*")
    .eq("id", id)
    .single();

  if (!property) {
    notFound();
  }

  const { data: images } = await supabase
    .from("property_images")
    .select("*")
    .eq("property_id", id)
    .order("display_order", { ascending: true });

  const gallery =
    images && images.length > 0
      ? images.map((img) => img.url)
      : ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/properties"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>

      {/* Image Gallery */}
      <PropertyGallery images={gallery} title={property.title} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{property.property_type}</Badge>
              <Badge variant="success" className="capitalize">
                {property.status}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{property.title}</h1>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>
                {property.area}, {property.city}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2.5">
              <BedDouble className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Bedrooms</p>
                <p className="font-semibold">{property.bedrooms}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Bath className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Bathrooms</p>
                <p className="font-semibold">{property.bathrooms}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Maximize2 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Area</p>
                <p className="font-semibold">{property.size_sqft.toLocaleString()} sqft</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Description</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {property.amenities && property.amenities.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {property.amenities.map((amenity: string) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
                  >
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar CTA */}
        <div>
          <Card className="sticky top-24">
            <CardContent className="p-6 space-y-5">
              <div>
                <p className="text-sm text-muted-foreground">Asking Price</p>
                <p className="text-3xl font-bold text-primary">{formatPrice(property.price)}</p>
              </div>

              <ContactAgentModal propertyId={property.id} propertyTitle={property.title} />

              <WhatsAppEnquiryButton propertyId={property.id} propertyTitle={property.title} />

              <div className="flex justify-center pt-1">
                <ReportListingModal propertyId={property.id} />
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Seller contact details are kept private. Your inquiry goes directly to a
                  verified SJ Properties Group agent who will assist you.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
