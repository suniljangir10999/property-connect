import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PropertyForm } from "@/components/properties/PropertyForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_profile_complete")
    .eq("id", user.id)
    .single();

  if (!profile?.is_profile_complete) {
    redirect("/dashboard/seller/profile");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Property</CardTitle>
        <CardDescription>
          Your personal contact details will remain hidden on all public pages.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PropertyForm />
      </CardContent>
    </Card>
  );
}
