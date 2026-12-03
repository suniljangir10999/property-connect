export type UserRole = "buyer" | "seller" | "agent" | "admin";

export type ListingType = "buy" | "rent" | "pg" | "commercial";

export type FurnishingType = "unfurnished" | "semi_furnished" | "furnished";

export type PossessionStatus = "ready_to_move" | "under_construction";

export type PropertyType = "Apartment" | "House" | "Villa" | "Plot" | "Commercial";

export type PropertyStatus = "pending" | "active" | "sold" | "archived";

export type InquiryStatus = "new" | "in_review" | "connected_to_seller" | "closed";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  documents: { name: string; url: string }[];
  is_profile_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  public_id: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}

export interface PublicProperty {
  id: string;
  title: string;
  description: string;
  price: number;
  listing_type?: ListingType;
  property_type: PropertyType;
  city: string;
  area: string;
  bedrooms: number;
  bathrooms: number;
  size_sqft: number;
  furnishing?: FurnishingType;
  possession_status?: PossessionStatus;
  is_verified?: boolean;
  amenities: string[];
  status: PropertyStatus;
  created_at: string;
  property_images?: PropertyImage[];
}

export interface Property extends PublicProperty {
  seller_id: string;
  agent_id: string | null;
  updated_at: string;
}

export interface Inquiry {
  id: string;
  property_id: string;
  buyer_id: string | null;
  agent_id: string | null;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  message: string;
  status: InquiryStatus;
  agent_notes: string | null;
  created_at: string;
  updated_at: string;
  properties?: {
    id: string;
    title: string;
    city: string;
    area: string;
    price: number;
    seller_id: string;
  };
}
