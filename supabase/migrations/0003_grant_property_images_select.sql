-- Allow public/anon and authenticated users to read property images
-- (RLS on property_images checks public.properties, so SELECT on properties is also required)
GRANT SELECT ON public.property_images TO anon, authenticated;
GRANT SELECT ON public.properties TO anon, authenticated;
