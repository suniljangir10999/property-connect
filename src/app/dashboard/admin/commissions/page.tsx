import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCommissionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: deals } = await supabase
    .from("deals_commissions")
    .select("*")
    .order("created_at", { ascending: false });

  const totalCommission = (deals || []).reduce(
    (sum, d) => sum + Number(d.commission_amount_inr || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          1% Commission &amp; Deal Tracking
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track buyer/seller commission agreements, deal amounts, and 1% SJ Properties Group commission.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Deals Tracked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{deals?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Commission Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">1.0%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Commission (₹)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">
              {formatPrice(totalCommission)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Deals</CardTitle>
        </CardHeader>
        <CardContent>
          {!deals || deals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No deals recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {deals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      Deal Amount: {formatPrice(Number(deal.deal_amount_inr))}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      1% Commission: {formatPrice(Number(deal.commission_amount_inr || 0))} · Buyer Agreed:{" "}
                      {deal.buyer_agreement_accepted ? "Yes" : "No"} · Seller Agreed:{" "}
                      {deal.seller_agreement_accepted ? "Yes" : "No"}
                    </p>
                  </div>
                  <Badge className="capitalize w-fit">{deal.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
