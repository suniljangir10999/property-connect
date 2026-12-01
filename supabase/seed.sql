-- Optional Seed Data for PropertyConnect
-- Run this in Supabase SQL Editor after 0001_initial_schema.sql

DO $$
DECLARE
  sample_seller_id UUID := gen_random_uuid();
  sample_agent_id UUID := gen_random_uuid();
  prop1_id UUID := gen_random_uuid();
  prop2_id UUID := gen_random_uuid();
  prop3_id UUID := gen_random_uuid();
  prop4_id UUID := gen_random_uuid();
BEGIN
  -- 1. Create sample auth users (password: Password123!)
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
  VALUES
    (sample_seller_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'seller@propertyconnect.demo', crypt('Password123!', gen_salt('bf')), NOW(), '{"full_name":"Demo Seller","role":"seller"}', NOW(), NOW()),
    (sample_agent_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'agent@propertyconnect.demo', crypt('Password123!', gen_salt('bf')), NOW(), '{"full_name":"Demo Agent","role":"agent"}', NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;

  -- Mark seller profile as complete
  UPDATE public.profiles
  SET phone = '+1 555-0100', is_profile_complete = TRUE
  WHERE id = sample_seller_id;

  -- 2. Insert sample properties
  INSERT INTO public.properties (id, seller_id, agent_id, title, description, price, property_type, city, area, bedrooms, bathrooms, size_sqft, amenities, status)
  VALUES
    (prop1_id, sample_seller_id, sample_agent_id, 'Modern Downtown Sky Loft', 'Bright corner apartment with floor-to-ceiling windows, quartz countertops, and skyline views.', 485000, 'Apartment', 'Austin', 'Downtown', 2, 2, 1350, ARRAY['Parking', 'Gym', 'Concierge', 'Balcony'], 'active'),
    (prop2_id, sample_seller_id, sample_agent_id, 'Sunlit Suburban Family Home', 'Spacious 4-bedroom home with a landscaped backyard, two-car garage, and renovated kitchen.', 720000, 'House', 'Austin', 'Zilker', 4, 3, 2600, ARRAY['Garden', 'Garage', 'Fireplace', 'Smart Home'], 'active'),
    (prop3_id, sample_seller_id, sample_agent_id, 'Luxury Waterfront Villa', 'Private villa featuring an infinity pool, outdoor kitchen, and direct lake access.', 1450000, 'Villa', 'Miami', 'Coconut Grove', 5, 4, 4200, ARRAY['Pool', 'Waterfront', 'Security', 'Patio'], 'active'),
    (prop4_id, sample_seller_id, sample_agent_id, 'Prime Commercial Retail Space', 'High-foot-traffic corner commercial unit ideal for boutique retail or cafe.', 610000, 'Commercial', 'Seattle', 'Capitol Hill', 0, 2, 1800, ARRAY['High Visibility', 'Loading Dock', 'HVAC'], 'active');

  -- 3. Insert sample property images
  INSERT INTO public.property_images (property_id, url, is_primary, display_order)
  VALUES
    (prop1_id, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80', TRUE, 0),
    (prop2_id, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1000&q=80', TRUE, 0),
    (prop3_id, 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80', TRUE, 0),
    (prop4_id, 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80', TRUE, 0);
END $$;
