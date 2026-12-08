import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatArea(value?: number | null, unit?: string | null): string {
  if (!value) return "";
  const labels: Record<string, string> = {
    bigha: "Bigha",
    acre: "Acre",
    hectare: "Hectare",
    gaj: "Gaj",
    sqft: "Sq.ft.",
  };
  return `${value} ${labels[unit || "sqft"] || unit || "Sq.ft."}`;
}
