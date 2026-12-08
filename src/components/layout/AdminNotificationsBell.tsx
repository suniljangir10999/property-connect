"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface InquiryNotification {
  id: string;
  buyer_name: string | null;
  buyer_phone: string | null;
  buyer_email: string | null;
  message: string | null;
  status: string;
  created_at: string;
  property_id: string;
}

export function AdminNotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<InquiryNotification[]>([]);

  useEffect(() => {
    const supabase = createClient();
    const load = async () => {
      const { data } = await supabase
        .from("inquiries")
        .select("id, buyer_name, buyer_phone, buyer_email, message, status, created_at, property_id")
        .order("created_at", { ascending: false })
        .limit(8);
      if (data) setItems(data as InquiryNotification[]);
    };
    load();
  }, []);

  const newCount = items.filter((i) => i.status === "new" || i.status === "pending").length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Admin inquiry notifications"
        className="relative rounded-full p-2 text-foreground/80 hover:bg-muted cursor-pointer"
      >
        <Bell className="h-5 w-5" />
        {newCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
            {newCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-background p-3 shadow-lg z-50 space-y-2">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="text-sm font-semibold">Recent Inquiries</span>
            <Link
              href="/dashboard/admin"
              onClick={() => setOpen(false)}
              className="text-xs text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No inquiries yet.
            </p>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2">
              {items.map((inq) => (
                <Link
                  key={inq.id}
                  href={`/dashboard/admin?inquiry=${inq.id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg border border-border/60 p-2.5 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>{inq.buyer_name || "Interested Buyer"}</span>
                    <span className="text-[10px] uppercase text-primary">{inq.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {inq.buyer_phone || inq.buyer_email || "No contact"}
                  </p>
                  {inq.message && (
                    <p className="text-xs text-foreground/80 line-clamp-2 mt-1">
                      {inq.message}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
