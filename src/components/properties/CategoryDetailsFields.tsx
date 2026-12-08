"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PropertyCategoryId } from "@/lib/categories";

interface CategoryDetailsFieldsProps {
  category: PropertyCategoryId;
  details: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const FIELDS_BY_CATEGORY: Record<
  PropertyCategoryId,
  { key: string; label: string; placeholder: string }[]
> = {
  agricultural: [
    { key: "khasra_number", label: "Khasra Number", placeholder: "e.g. 142/3" },
    { key: "irrigation", label: "Irrigation Facility", placeholder: "e.g. Canal / Drip / Rain-fed" },
    { key: "borewell", label: "Borewell / Well", placeholder: "e.g. 2 Borewells available" },
    { key: "road_connectivity", label: "Road Connectivity", placeholder: "e.g. Tar Road / Kachha Road" },
    { key: "land_type", label: "Land Type", placeholder: "e.g. Irrigated / Non-Irrigated" },
    { key: "jamabandi", label: "Jamabandi / Ownership Docs", placeholder: "e.g. Clear Jamabandi & Khatauni" },
  ],
  land_plot: [
    { key: "dimensions", label: "Length & Width", placeholder: "e.g. 30 x 60 ft" },
    { key: "road_width", label: "Road Width", placeholder: "e.g. 40 ft" },
    { key: "plot_position", label: "Corner / Normal Plot", placeholder: "e.g. Corner Plot" },
    { key: "facing", label: "Facing Direction", placeholder: "e.g. East / North" },
    { key: "patta_registry", label: "Patta / Registry Details", placeholder: "e.g. JDA / Nagar Parishad Patta" },
  ],
  residential: [
    { key: "bhk", label: "BHK", placeholder: "e.g. 3 BHK" },
    { key: "floors", label: "Total Floors", placeholder: "e.g. 2 Floors" },
    { key: "parking", label: "Parking", placeholder: "e.g. 2 Car Parking" },
    { key: "built_up_area", label: "Built-up Area", placeholder: "e.g. 1800 Sq.ft." },
    { key: "plot_area", label: "Plot Area", placeholder: "e.g. 200 Gaj" },
    { key: "furnishing", label: "Furnishing Status", placeholder: "e.g. Semi-Furnished / Furnished" },
  ],
  commercial: [
    { key: "front_width", label: "Front Width", placeholder: "e.g. 20 ft" },
    { key: "road_width", label: "Road Width", placeholder: "e.g. 60 ft Main Road" },
    { key: "floor", label: "Floor", placeholder: "e.g. Ground Floor" },
    { key: "parking", label: "Parking", placeholder: "e.g. Open Customer Parking" },
    { key: "commercial_location", label: "Commercial Location", placeholder: "e.g. Main Market / Highway" },
  ],
  industrial: [
    { key: "construction_area", label: "Construction Area", placeholder: "e.g. 5000 Sq.ft. Shed" },
    { key: "electricity", label: "Electricity Availability", placeholder: "e.g. 3-Phase Industrial Connection" },
    { key: "road_connectivity", label: "Road Connectivity", placeholder: "e.g. 80 ft Truck-accessible Road" },
    { key: "property_documents", label: "Property Documents", placeholder: "e.g. RIICO Approved / Registry" },
    { key: "other_facilities", label: "Other Facilities", placeholder: "e.g. Water, Security Cabin" },
  ],
  special: [
    { key: "construction_area", label: "Construction Area", placeholder: "e.g. 12,000 Sq.ft." },
    { key: "electricity", label: "Electricity Availability", placeholder: "e.g. Commercial 3-Phase + DG" },
    { key: "road_connectivity", label: "Road Connectivity", placeholder: "e.g. NH-62 Highway Touch" },
    { key: "property_documents", label: "Property Documents", placeholder: "e.g. Commercial Conversion & NOC" },
    { key: "other_facilities", label: "Other Facilities", placeholder: "e.g. Lawn, Parking for 100+ Cars" },
  ],
};

export function CategoryDetailsFields({
  category,
  details,
  onChange,
}: CategoryDetailsFieldsProps) {
  const fields = FIELDS_BY_CATEGORY[category] || [];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border bg-muted/20 p-4">
      {fields.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <Label htmlFor={`detail-${field.key}`}>{field.label}</Label>
          <Input
            id={`detail-${field.key}`}
            placeholder={field.placeholder}
            value={details[field.key] || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}
