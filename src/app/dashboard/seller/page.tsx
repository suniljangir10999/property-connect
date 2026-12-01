import Link from "next/link";
import { AlertCircle, Building2, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: properties } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("seller_id", user!.id)
    .order("created_at", { ascending: false });

  const isComplete = profile?.is_profile_complete;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Seller Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Manage your seller profile and property listings
          </p>
        </div>
        {isComplete ? (
          <Link href="/dashboard/seller/properties/new">
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Add Property
            </Button>
          </Link>
        ) : (
          <Link href="/dashboard/seller/profile">
            <Button variant="outline">Complete Profile First</Button>
          </Link>
        )}
      </div>

      {!isComplete && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Seller Profile Incomplete</p>
            <p>
              You must complete your Seller Profile (full name, phone, email) before you can
              add properties.
            </p>
            <Link
              href="/dashboard/seller/profile"
              className="inline-block font-semibold underline mt-1"
            >
              Complete Seller Profile →
            </Link>
          </div>
        </div>
      )}

      {!properties || properties.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Building2 className="mx-auto h-10 w-10 text-muted-foreground/40" />
            <h3 className="mt-3 font-semibold">No properties listed yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {isComplete
                ? "Click 'Add Property' to publish your first listing."
                : "Complete your Seller Profile to start listing properties."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {properties.map((prop) => {
            const thumb =
              prop.property_images?.[0]?.url ||
              "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80";
            return (
              <Card key={prop.id} className="overflow-hidden">
                <div className="flex flex-col sm:flex-row">
                  <img
                    src={thumb}
                    alt={prop.title}
                    className="h-40 sm:h-auto sm:w-40 object-cover bg-muted"
                  />
                  <CardContent className="flex-1 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold line-clamp-1">{prop.title}</h3>
                      <Badge variant="outline" className="capitalize">
                        {prop.status}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-primary">{formatPrice(prop.price)}</p>
                    <p className="text-xs text-muted-foreground">
                      {prop.area}, {prop.city} · {prop.bedrooms} bd · {prop.bathrooms} ba
                    </p>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
