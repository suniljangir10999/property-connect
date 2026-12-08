export type PropertyCategoryId =
  | "agricultural"
  | "land_plot"
  | "residential"
  | "commercial"
  | "industrial"
  | "special";

export type TransactionType = "sale" | "rent" | "lease";
export type AreaUnit = "bigha" | "acre" | "hectare" | "gaj" | "sqft";

export interface CategoryConfig {
  id: PropertyCategoryId;
  label: string;
  hindiLabel: string;
  subcategories: string[];
  defaultAreaUnit: AreaUnit;
}

export const PROPERTY_CATEGORIES: CategoryConfig[] = [
  {
    id: "agricultural",
    label: "Agricultural Land",
    hindiLabel: "कृषि भूमि",
    defaultAreaUnit: "bigha",
    subcategories: [
      "Agricultural Land",
      "Irrigated Land",
      "Non-Irrigated Land",
      "Barren Land",
      "Farmhouse Land",
      "Orchard / Garden Land",
      "Dairy Farm Land",
    ],
  },
  {
    id: "land_plot",
    label: "Land & Plots",
    hindiLabel: "जमीन और प्लॉट",
    defaultAreaUnit: "gaj",
    subcategories: [
      "Residential Plot",
      "Commercial Plot",
      "Industrial Plot",
      "Corner Plot",
      "Township Plot",
      "Institutional Land",
      "Open Land",
    ],
  },
  {
    id: "residential",
    label: "Residential Property",
    hindiLabel: "रहन के लिए प्रॉपर्टी",
    defaultAreaUnit: "sqft",
    subcategories: [
      "Independent House",
      "Villa / Bungalow",
      "Duplex House",
      "Flat / Apartment",
      "Builder Floor",
      "Row House",
      "Kothi",
      "Old House",
    ],
  },
  {
    id: "commercial",
    label: "Commercial Property",
    hindiLabel: "व्यावसायिक प्रॉपर्टी",
    defaultAreaUnit: "sqft",
    subcategories: [
      "Shop",
      "Showroom",
      "Office Space",
      "Commercial Building",
      "Shopping Complex",
      "Shopping Mall",
      "Commercial Hall",
      "Business Space",
    ],
  },
  {
    id: "industrial",
    label: "Industrial Property",
    hindiLabel: "औद्योगिक प्रॉपर्टी",
    defaultAreaUnit: "sqft",
    subcategories: [
      "Factory",
      "Warehouse / Godown",
      "Industrial Land",
      "Industrial Shed",
      "Manufacturing Unit",
      "Workshop",
    ],
  },
  {
    id: "special",
    label: "Special Properties",
    hindiLabel: "विशेष प्रॉपर्टी",
    defaultAreaUnit: "sqft",
    subcategories: [
      "Hotel",
      "Resort",
      "Restaurant",
      "Marriage Garden",
      "Banquet Hall",
      "Hospital Building",
      "School / College Building",
      "Petrol Pump Property",
    ],
  },
];

export const TRANSACTION_TYPES: { id: TransactionType; label: string }[] = [
  { id: "sale", label: "For Sale" },
  { id: "rent", label: "For Rent" },
  { id: "lease", label: "For Lease" },
];

export const AREA_UNITS: { id: AreaUnit; label: string }[] = [
  { id: "bigha", label: "Bigha" },
  { id: "acre", label: "Acre" },
  { id: "hectare", label: "Hectare" },
  { id: "gaj", label: "Gaj" },
  { id: "sqft", label: "Sq.ft." },
];

export const TARGET_DISTRICTS = ["Nagaur", "Jodhpur", "Jaipur"] as const;
