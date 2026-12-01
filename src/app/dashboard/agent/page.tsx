"use client";

import { useEffect, useState } from "react";
import { Inbox, Loader2, Mail, Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Inquiry, InquiryStatus } from "@/types/database";

export default function AgentDashboardPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadInquiries() {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("inquiries")
      .select("*, properties(id, title, city, area, price, seller_id)")
      .eq("agent_id", user.id)
      .order("created_at", { ascending: false });

    setInquiries((data as Inquiry[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadInquiries();
  }, []);

  async function updateInquiry(id: string, status: InquiryStatus, agent_notes: string) {
    setSavingId(id);
    const supabase = createClient();
    await supabase
      .from("inquiries")
      .update({ status, agent_notes, updated_at: new Date().toISOString() })
      .eq("id", id);
    await loadInquiries();
    setSavingId(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Agent Inquiry Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Review buyer inquiries first, qualify leads, and connect them with sellers.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Inbox className="mx-auto h-10 w-10 text-muted-foreground/40" />
            <h3 className="mt-3 font-semibold">No inquiries assigned yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              New buyer inquiries for your assigned properties will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <InquiryCard
              key={inq.id}
              inquiry={inq}
              saving={savingId === inq.id}
              onSave={updateInquiry}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function InquiryCard({
  inquiry,
  saving,
  onSave,
}: {
  inquiry: Inquiry;
  saving: boolean;
  onSave: (id: string, status: InquiryStatus, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<InquiryStatus>(inquiry.status);
  const [notes, setNotes] = useState(inquiry.agent_notes || "");

  const statusVariant =
    status === "new"
      ? "default"
      : status === "connected_to_seller"
      ? "success"
      : status === "in_review"
      ? "warning"
      : "secondary";

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">
            {inquiry.properties?.title || "Property Inquiry"}
          </CardTitle>
          <Badge variant={statusVariant} className="capitalize">
            {status.replace(/_/g, " ")}
          </Badge>
        </div>
        {inquiry.properties && (
          <p className="text-xs text-muted-foreground">
            {inquiry.properties.area}, {inquiry.properties.city}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-muted/50 p-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Buyer</p>
            <p className="font-medium">{inquiry.buyer_name}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="truncate">{inquiry.buyer_email}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{inquiry.buyer_phone}</span>
          </div>
        </div>

        <p className="text-sm text-foreground/90">{inquiry.message}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as InquiryStatus)}
          >
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="connected_to_seller">Connected to Seller</option>
            <option value="closed">Closed</option>
          </Select>

          <Textarea
            rows={1}
            placeholder="Agent notes..."
            className="sm:col-span-2 min-h-[40px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <Button
            size="sm"
            disabled={saving}
            onClick={() => onSave(inquiry.id, status, notes)}
          >
            {saving && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
            Update Inquiry
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
