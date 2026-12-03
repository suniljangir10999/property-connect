"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const TABS = [
  { id: "buy", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "pg", label: "PG / Co-living" },
  { id: "commercial", label: "Commercial" },
] as const;

export function HeroSearchBar() {
  const router = useRouter();
  const [listingType, setListingType] = useState<string>("buy");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.set("listing_type", listingType);
    if (city.trim()) params.set("city", city.trim());
    if (propertyType) params.set("property_type", propertyType);
    if (maxPrice) params.set("max_price", maxPrice);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="mx-auto w-full max-w-4xl rounded-2xl bg-card shadow-xl border border-border overflow-hidden">
      {/* 99acres-style top tabs */}
      <div className="flex border-b border-border bg-muted/40 overflow-x-auto">
        {TABS.map((tab) => {
          const active = listingType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setListingType(tab.id)}
              className={`px-6 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors border-b-2 ${
                active
                  ? "border-primary text-primary bg-card"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search inputs */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-4"
      >
        <div className="flex-1 flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5">
          <MapPin className="h-4 w-4 text-primary shrink-0" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter City, Locality or Project (e.g. Mumbai, Whitefield)"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none"
        >
          <option value="">All Property Types</option>
          <option value="Apartment">Apartment / Flat</option>
          <option value="House">Independent House</option>
          <option value="Villa">Villa</option>
          <option value="Plot">Plot / Land</option>
          <option value="Commercial">Commercial</option>
        </select>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none"
        >
          <option value="">Any Budget</option>
          <option value="5000000">Up to ₹50 Lac</option>
          <option value="10000000">Up to ₹1 Cr</option>
          <option value="25000000">Up to ₹2.5 Cr</option>
          <option value="50000000">Up to ₹5 Cr</option>
        </select>

        <Button type="submit" size="lg" className="gap-2 px-6 shrink-0">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>
    </div>
  );
}
