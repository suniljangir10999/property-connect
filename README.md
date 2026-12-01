# PropertyConnect

A modern, privacy-first Real Estate Marketplace built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (Auth + PostgreSQL + RLS)**, and **Cloudinary**.

## Key Features
- **Public Search & Listings (Zero Seller PII):** Anyone can browse and filter properties by keyword, city, type, bedrooms, and price range. Public pages query `public_properties` and never expose seller name, phone, email, or documents.
- **Agent-First Inquiry System:** Clicking *"I'm Interested / Contact Agent"* routes inquiries to the assigned Agent first—never directly to the seller.
- **Seller Flow:** Sellers must complete their Seller Profile before they can publish properties with multiple Cloudinary images.
- **Role-Based Dashboards:** Dedicated portals for **Sellers**, **Agents**, and **Admins**.

## Setup Instructions

### 1. Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

### 2. Database Setup (Supabase)
1. Open your Supabase project's **SQL Editor**.
2. Run `supabase/migrations/0001_initial_schema.sql` to create all tables, the `public_properties` view, signup triggers, and Row Level Security (RLS) policies.

### 3. Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Deploy to Vercel
1. Push this repository to GitHub.
2. Import the project in [vercel.com](https://vercel.com).
3. Add the 4 environment variables from `.env.local` in Vercel's Project Settings.
4. Click **Deploy**.
