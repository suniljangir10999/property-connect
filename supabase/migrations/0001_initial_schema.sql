-- PropertyConnect Initial Schema & RLS Policies
-- Run this in Supabase SQL Editor

-- 1. Profiles Table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'agent', 'admin')),
  full_name TEXT,
  phone TEXT,
  email TEXT,
  documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_profile_complete BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Properties Table
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  property_type TEXT NOT NULL CHECK (property_type IN ('Apartment', 'House', 'Villa', 'Plot', 'Commercial')),
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  bedrooms INTEGER NOT NULL DEFAULT 0 CHECK (bedrooms >= 0),
  bathrooms INTEGER NOT NULL DEFAULT 0 CHECK (bathrooms >= 0),
  size_sqft INTEGER NOT NULL CHECK (size_sqft > 0),
  amenities TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'sold', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Property Images Table
CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  public_id TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Inquiries Table (Agent-First Routing)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  agent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'connected_to_seller', 'closed')),
  agent_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Public Properties View (Strictly hides seller_id, agent_id, and all seller PII)
CREATE OR REPLACE VIEW public.public_properties AS
SELECT
  id,
  title,
  description,
  price,
  property_type,
  city,
  area,
  bedrooms,
  bathrooms,
  size_sqft,
  amenities,
  status,
  created_at
FROM public.properties
WHERE status = 'active';

GRANT SELECT ON public.public_properties TO anon, authenticated;

-- 6. Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'buyer')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Helper function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;

-- 8. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.get_user_role(auth.uid()) = 'admin');

-- PROPERTIES POLICIES
CREATE POLICY "Sellers can view own properties"
  ON public.properties FOR SELECT
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers with complete profile can insert properties"
  ON public.properties FOR INSERT
  WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'seller' AND is_profile_complete = TRUE
    )
  );

CREATE POLICY "Sellers can update own properties"
  ON public.properties FOR UPDATE
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete own properties"
  ON public.properties FOR DELETE
  USING (auth.uid() = seller_id);

CREATE POLICY "Agents can view assigned properties"
  ON public.properties FOR SELECT
  USING (auth.uid() = agent_id);

CREATE POLICY "Admins can manage all properties"
  ON public.properties FOR ALL
  USING (public.get_user_role(auth.uid()) = 'admin');

-- PROPERTY IMAGES POLICIES
CREATE POLICY "Public can view images of active properties"
  ON public.property_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE id = property_id AND status = 'active'
    )
  );

CREATE POLICY "Sellers can manage images of own properties"
  ON public.property_images FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE id = property_id AND seller_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all property images"
  ON public.property_images FOR ALL
  USING (public.get_user_role(auth.uid()) = 'admin');

-- INQUIRIES POLICIES (Agent-First: sellers cannot view raw inquiries)
CREATE POLICY "Anyone can submit an inquiry"
  ON public.inquiries FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Buyers can view own inquiries"
  ON public.inquiries FOR SELECT
  USING (auth.uid() = buyer_id);

CREATE POLICY "Agents can view assigned inquiries"
  ON public.inquiries FOR SELECT
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can update assigned inquiries"
  ON public.inquiries FOR UPDATE
  USING (auth.uid() = agent_id);

CREATE POLICY "Admins can manage all inquiries"
  ON public.inquiries FOR ALL
  USING (public.get_user_role(auth.uid()) = 'admin');
