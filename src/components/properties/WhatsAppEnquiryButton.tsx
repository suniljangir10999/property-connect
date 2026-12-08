"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatsAppEnquiryButtonProps {
  propertyTitle: string;
  propertyId: string;
  phone?: string;
}

export function WhatsAppEnquiryButton({
  propertyTitle,
  propertyId,
  phone = "919672345838",
}: WhatsAppEnquiryButtonProps) {
  const message = encodeURIComponent(
    `Hello SJ Properties Group, I am interested in "${propertyTitle}" (ID: ${propertyId}). Please share more details.`
  );
  const href = `https://wa.me/${phone}?text=${message}`;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block w-full">
      <Button
        type="button"
        variant="outline"
        className="w-full gap-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp Enquiry
      </Button>
    </a>
  );
}
