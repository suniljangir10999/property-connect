# SJ Properties Group — Next.js Real Estate Marketplace

Complete Real Estate Buying, Selling, Renting & Leasing Marketplace targeting **Nagaur, Jodhpur & Jaipur (Rajasthan)** and architected to scale across **Rajasthan & India**.

## Key Features Included
- **6 Main Property Categories & Subcategories**: Agricultural Land, Land & Plots, Residential Property, Commercial Property, Industrial Property, and Special Properties.
- **3 Transaction Modes**: For Sale, For Rent, and For Lease.
- **Indian Rupee (`₹`) & Regional Area Units**: Supports `Bigha`, `Acre`, `Hectare`, `Gaj`, and `Sq.ft.` with Lakh/Crore formatting.
- **Dynamic Listing Forms**: Category-specific fields (`Khasra`, `Jamabandi`, `Patta`, `Corner/Facing`, `BHK/Furnishing`, `Front Width`, `Electricity/NOCs`).
- **Post Your Requirement Board**: Buyers post requirements (e.g., *Nagaur, Agricultural Land, 20 Bigha, ₹50 Lakh*) for sellers to pitch via SJ Platform.
- **1% Commission & Anti-Bypass Protection**: Free property listings, platform-routed enquiries/WhatsApp leads, commission calculator, and deal tracking.
- **Role Dashboards & APIs**: Endpoints for Properties, Enquiries, Buyer Requirements, and Admin Moderation/Commission Ledger.

## Setup
```bash
npm install
cp .env.example .env
# Update DATABASE_URL in .env
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```
Open `/marketplace` (or `/` once routed) to explore the platform.
