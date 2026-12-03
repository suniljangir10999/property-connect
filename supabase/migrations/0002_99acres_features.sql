-- 0002_99acres_features.sql
-- Adds 99acres-style listing fields, indexes, updated_at triggers, and RLS fixes

-- 1. Add 99acres-style columns to properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS listing_type TEXT NOT NULL DEFAULT 'buy'
    CHECK (listing_type IN ('buy', 'rent', 'pg', 'commercial')),
  ADD COLUMN IF NOT EXISTS furnishing TEXT NOT NULL DEFAULT 'unfurnished'
    CHECK (furnishing IN ('unfurnished', 'semi_furnished', 'furnished')),
  ADD COLUMN IF NOT EXISTS possession_status TEXT NOT NULL DEFAULT 'ready_to_move'
    CHECK (possession_status IN ('ready_to_move', 'under_construction')),
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Recreate public_properties view with new fields (still hiding seller_id & agent_id)
DROP VIEW IF EXISTS public.public_properties;
CREATE VIEW public.public_properties AS
SELECT
  id,
  title,
  description,
  price,
  listing_type,
  property_type,
  city,
  area,
  bedrooms,
  bathrooms,
  size_sqft,
  furnishing,
  possession_status,
  is_verified,
  amenities,
  status,
  created_at
FROM public.properties
WHERE status = 'active';

GRANT SELECT ON public.public_properties TO anon, authenticated;

-- 3. Fix property_images RLS for anonymous/public users
CREATE OR REPLACE FUNCTION public.is_property_active(prop_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.properties WHERE id = prop_id AND status = 'active'
  );
$$;

DROP POLICY IF EXISTS "Public can view images of active properties" ON public.property_images;
CREATE POLICY "Public can view images of active properties"
  ON public.property_images FOR SELECT
  USING (public.is_property_active(property_id));

-- 4. Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_inquiries_updated_at ON public.inquiries;
CREATE TRIGGER trg_inquiries_updated_at
  BEFORE UPDATE ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Indexes for 99acres-style search & foreign keys
CREATE INDEX IF NOT EXISTS idx_properties_search
  ON public.properties (status, listing_type, city, property_type, price);
CREATE INDEX IF NOT EXISTS idx_properties_seller_id ON public.properties (seller_id);
CREATE INDEX IF NOT EXISTS idx_properties_agent_id ON public.properties (agent_id);
CREATE INDEX IF NOT EXISTS idx_property_images_property_id ON public.property_images (property_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_property_images_single_primary
  ON public.property_images (property_id) WHERE is_primary = TRUE;
CREATE INDEX IF NOT EXISTS idx_inquiries_property_id ON public.inquiries (property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_agent_id ON public.inquiries (agent_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_buyer_id ON public.inquiries (buyer_id);