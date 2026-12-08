-- Phase 1: SJ Properties Group Complete Marketplace Schema

-- 1. Extend profiles with role & verification
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS verification_docs JSONB DEFAULT '{}'::jsonb;

-- 2. Locations table (Nagaur, Jodhpur, Jaipur -> scalable to Rajasthan & India)
CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state TEXT NOT NULL DEFAULT 'Rajasthan',
  district TEXT NOT NULL,
  tehsil TEXT,
  locality TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read locations" ON public.locations FOR SELECT USING (true);
GRANT SELECT ON public.locations TO anon, authenticated;

-- Seed initial target districts
INSERT INTO public.locations (state, district, tehsil, locality)
VALUES
  ('Rajasthan', 'Nagaur', 'Nagaur', 'Nagaur City'),
  ('Rajasthan', 'Nagaur', 'Merta', 'Merta City'),
  ('Rajasthan', 'Nagaur', 'Makrana', 'Makrana'),
  ('Rajasthan', 'Jodhpur', 'Jodhpur', 'Jodhpur City'),
  ('Rajasthan', 'Jodhpur', 'Phalodi', 'Phalodi'),
  ('Rajasthan', 'Jaipur', 'Jaipur', 'Jaipur City'),
  ('Rajasthan', 'Jaipur', 'Sanganer', 'Sanganer')
ON CONFLICT DO NOTHING;

-- 3. Extend properties table for all 6 categories, units, and JSONB details
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS subcategory TEXT,
  ADD COLUMN IF NOT EXISTS transaction_type TEXT DEFAULT 'sale',
  ADD COLUMN IF NOT EXISTS area_value NUMERIC,
  ADD COLUMN IF NOT EXISTS area_unit TEXT DEFAULT 'sqft',
  ADD COLUMN IF NOT EXISTS state TEXT DEFAULT 'Rajasthan',
  ADD COLUMN IF NOT EXISTS district TEXT,
  ADD COLUMN IF NOT EXISTS tehsil TEXT,
  ADD COLUMN IF NOT EXISTS locality TEXT,
  ADD COLUMN IF NOT EXISTS posted_by TEXT DEFAULT 'owner',
  ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS video_url TEXT,
  ADD COLUMN IF NOT EXISTS details JSONB DEFAULT '{}'::jsonb;

-- 4. Buyer Requirements ("Post Your Requirement")
CREATE TABLE IF NOT EXISTS public.buyer_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT,
  buyer_phone TEXT,
  state TEXT NOT NULL DEFAULT 'Rajasthan',
  district TEXT NOT NULL,
  tehsil TEXT,
  locality TEXT,
  category TEXT NOT NULL,
  subcategory TEXT,
  area_value NUMERIC,
  area_unit TEXT DEFAULT 'bigha',
  budget_inr NUMERIC,
  notes TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.buyer_requirements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read open requirements" ON public.buyer_requirements FOR SELECT USING (true);
CREATE POLICY "Authenticated insert requirements" ON public.buyer_requirements FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Owners update own requirements" ON public.buyer_requirements FOR UPDATE TO authenticated USING (auth.uid() = buyer_id);
GRANT SELECT ON public.buyer_requirements TO anon, authenticated;
GRANT INSERT, UPDATE ON public.buyer_requirements TO authenticated;

-- 5. Deals & 1% Commission Tracking
CREATE TABLE IF NOT EXISTS public.deals_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  seller_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deal_amount_inr NUMERIC NOT NULL,
  commission_rate NUMERIC NOT NULL DEFAULT 1.0,
  commission_amount_inr NUMERIC GENERATED ALWAYS AS (deal_amount_inr * commission_rate / 100.0) STORED,
  buyer_agreement_accepted BOOLEAN DEFAULT false,
  seller_agreement_accepted BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'negotiation',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.deals_commissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants view own deals" ON public.deals_commissions FOR SELECT TO authenticated
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
GRANT SELECT, INSERT, UPDATE ON public.deals_commissions TO authenticated;

-- 6. Saved Searches & Reports (Report Fake Listing)
CREATE TABLE IF NOT EXISTS public.saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own saved searches" ON public.saved_searches FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
GRANT ALL ON public.saved_searches TO authenticated;

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users create reports" ON public.reports FOR INSERT TO authenticated WITH CHECK (true);
GRANT INSERT, SELECT ON public.reports TO authenticated;
