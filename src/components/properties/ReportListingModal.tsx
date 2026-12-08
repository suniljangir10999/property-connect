"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReportListingModalProps {
  propertyId: string;
}

const REASONS = [
  "Fake or misleading photos",
  "Incorrect price or area",
  "Property already sold / rented",
  "Duplicate listing",
  "Suspicious / Fraudulent",
];

export function ReportListingModal({ propertyId }: ReportListingModalProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setError("Please login first to report a listing.");
      return;
    }

    const { error: insertError } = await supabase.from("reports").insert({
      property_id: propertyId,
      reporter_id: user.id,
      reason,
      details: details.trim() || null,
      status: "open",
    });

    setLoading(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setDone(true);
    setDetails("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setDone(false);
          setError(null);
        }}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
      >
        <Flag className="h-3.5 w-3.5" />
        Report Fake Listing
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-background p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Report Fake Listing</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 hover:bg-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {done ? (
              <div className="space-y-3">
                <p className="text-sm text-emerald-700 bg-emerald-500/10 rounded-md p-3">
                  Thank you. Our admin team will review this listing shortly.
                </p>
                <Button onClick={() => setOpen(false)} className="w-full">
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <p className="text-xs text-destructive bg-destructive/10 rounded-md p-2.5">
                    {error}
                  </p>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="report-reason">Reason</Label>
                  <select
                    id="report-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="report-details">Additional Details</Label>
                  <Textarea
                    id="report-details"
                    rows={3}
                    placeholder="Describe the issue..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="destructive" className="w-full" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Report"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
