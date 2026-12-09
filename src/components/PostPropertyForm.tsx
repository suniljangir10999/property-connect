"use client";

import React, { useState } from "react";
import { formatINR, AreaUnitType } from "@/lib/formatters";

type CategoryKey =
  | "AGRICULTURAL"
  | "LAND_PLOTS"
  | "RESIDENTIAL"
  | "COMMERCIAL"
  | "INDUSTRIAL"
  | "SPECIAL";

const CATEGORY_MAP: Record<
  CategoryKey,
  { label: string; defaultUnit: AreaUnitType; subcategories: string[] }
> = {
  AGRICULTURAL: {
    label: "Agricultural Land (कृषि भूमि)",
    defaultUnit: "BIGHA",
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
  LAND_PLOTS: {
    label: "Land & Plots (जमीन और प्लॉट)",
    defaultUnit: "GAJ",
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
  RESIDENTIAL: {
    label: "Residential Property (रहन के लिए प्रॉपर्टी)",
    defaultUnit: "SQFT",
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
  COMMERCIAL: {
    label: "Commercial Property (व्यावसायिक प्रॉपर्टी)",
    defaultUnit: "SQFT",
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
  INDUSTRIAL: {
    label: "Industrial Property (औद्योगिक प्रॉपर्टी)",
    defaultUnit: "SQFT",
    subcategories: [
      "Factory",
      "Warehouse / Godown",
      "Industrial Land",
      "Industrial Shed",
      "Manufacturing Unit",
      "Workshop",
    ],
  },
  SPECIAL: {
    label: "Special Properties (विशेष प्रॉपर्टी)",
    defaultUnit: "SQFT",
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
};

export default function PostPropertyForm({
  onSubmitAction,
}: {
  onSubmitAction?: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [category, setCategory] = useState<CategoryKey>("AGRICULTURAL");
  const [subCategory, setSubCategory] = useState(
    CATEGORY_MAP.AGRICULTURAL.subcategories[0]
  );
  const [transactionType, setTransactionType] = useState<"SALE" | "RENT" | "LEASE">("SALE");
  const [postedBy, setPostedBy] = useState<"OWNER" | "DEALER" | "BUILDER">("OWNER");
  const [district, setDistrict] = useState("Nagaur");
  const [tehsil, setTehsil] = useState("");
  const [locality, setLocality] = useState("");
  const [title, setTitle] = useState("");
  const [priceInr, setPriceInr] = useState("");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState<AreaUnitType>("BIGHA");
  const [specificFields, setSpecificFields] = useState<Record<string, string | boolean>>({});
  const [commissionAgreed, setCommissionAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCategoryChange = (nextCat: CategoryKey) => {
    setCategory(nextCat);
    setSubCategory(CATEGORY_MAP[nextCat].subcategories[0]);
    setAreaUnit(CATEGORY_MAP[nextCat].defaultUnit);
    setSpecificFields({});
  };

  const updateField = (key: string, val: string | boolean) => {
    setSpecificFields((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commissionAgreed) {
      alert("Please accept the SJ Properties Group 1% Commission & Protection Policy.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        category,
        subCategory,
        transactionType,
        postedBy,
        state: "Rajasthan",
        district,
        tehsil,
        locality,
        title,
        priceInr: Number(priceInr),
        areaValue: Number(areaValue),
        areaUnit,
        specificFields,
        commissionAgreed,
      };
      if (onSubmitAction) {
        await onSubmitAction(payload);
      } else {
        await fetch("/api/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      alert("Property submitted for SJ Properties verification!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
    >
      <div className="border-b border-slate-100 pb-4">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          100% Free Property Listing • Only 1% Commission on Successful Deal
        </span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Post Your Property on SJ Properties Group
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Transaction Option
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["SALE", "RENT", "LEASE"] as const).map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setTransactionType(t)}
                className={`rounded-lg border py-2 text-sm font-semibold transition ${
                  transactionType === t
                    ? "border-emerald-800 bg-emerald-800 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                For {t.charAt(0) + t.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Listed By
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["OWNER", "DEALER", "BUILDER"] as const).map((role) => (
              <button
                type="button"
                key={role}
                onClick={() => setPostedBy(role)}
                className={`rounded-lg border py-2 text-sm font-semibold transition ${
                  postedBy === role
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {role.charAt(0) + role.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Main Property Category
          </label>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as CategoryKey)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
          >
            {(Object.keys(CATEGORY_MAP) as CategoryKey[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_MAP[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Subcategory
          </label>
          <select
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
          >
            {CATEGORY_MAP[category].subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            District (Rajasthan)
          </label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="Nagaur">Nagaur</option>
            <option value="Jodhpur">Jodhpur</option>
            <option value="Jaipur">Jaipur</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Tehsil
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Merta, Osian, Sanganer"
            value={tehsil}
            onChange={(e) => setTehsil(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Village / City / Area
          </label>
          <input
            type="text"
            required
            placeholder="Colony, Village or Landmark"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-3">
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Property Headline
          </label>
          <input
            type="text"
            required
            placeholder="e.g., 20 Bigha Irrigated Land on Nagaur-Jodhpur Highway"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Expected Price (₹ INR)
          </label>
          <input
            type="number"
            required
            min={1000}
            placeholder="e.g., 5000000"
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
          {Number(priceInr) > 0 && (
            <p className="mt-1 text-xs font-medium text-emerald-700">
              Display: {formatINR(priceInr).compact} ({formatINR(priceInr).exact})
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Total Area
          </label>
          <input
            type="number"
            step="0.01"
            required
            placeholder="e.g., 20"
            value={areaValue}
            onChange={(e) => setAreaValue(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Area Unit
          </label>
          <select
            value={areaUnit}
            onChange={(e) => setAreaUnit(e.target.value as AreaUnitType)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="BIGHA">Bigha</option>
            <option value="ACRE">Acre</option>
            <option value="HECTARE">Hectare</option>
            <option value="GAJ">Gaj</option>
            <option value="SQFT">Sq.ft.</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-800">
          {CATEGORY_MAP[category].label} — Specific Details
        </h3>

        {category === "AGRICULTURAL" && (
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="text"
              placeholder="Khasra Number (e.g., 112/4)"
              onChange={(e) => updateField("khasraNumber", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              onChange={(e) => updateField("irrigationFacility", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Yes">Irrigation Facility: Available</option>
              <option value="No">Irrigation Facility: Rainfed / Non-Irrigated</option>
            </select>
            <input
              type="text"
              placeholder="Borewell / Well Details"
              onChange={(e) => updateField("waterSource", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Road Connectivity (NH / Damar / Kachha)"
              onChange={(e) => updateField("roadConnectivity", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Land / Soil Type"
              onChange={(e) => updateField("landType", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Jamabandi / Ownership Status"
              onChange={(e) => updateField("jamabandiStatus", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}

        {category === "LAND_PLOTS" && (
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="number"
              placeholder="Length (ft)"
              onChange={(e) => updateField("lengthFt", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Width (ft)"
              onChange={(e) => updateField("widthFt", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Front Road Width (ft)"
              onChange={(e) => updateField("roadWidthFt", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              onChange={(e) => updateField("isCorner", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Normal">Normal Plot</option>
              <option value="Corner">Corner Plot</option>
            </select>
            <select
              onChange={(e) => updateField("facingDirection", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="East">East Facing</option>
              <option value="North">North Facing</option>
              <option value="West">West Facing</option>
              <option value="South">South Facing</option>
              <option value="North-East">North-East Facing</option>
            </select>
            <input
              type="text"
              placeholder="Patta / Registry Details (JDA/UIT/Panchayat)"
              onChange={(e) => updateField("pattaDetails", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}

        {category === "RESIDENTIAL" && (
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="text"
              placeholder="BHK (e.g., 3 BHK)"
              onChange={(e) => updateField("bhk", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Bedrooms"
              onChange={(e) => updateField("bedrooms", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Bathrooms"
              onChange={(e) => updateField("bathrooms", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Total Floors"
              onChange={(e) => updateField("floors", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Built-up Area (Sq.ft.)"
              onChange={(e) => updateField("builtUpAreaSqft", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              onChange={(e) => updateField("furnishing", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Fully Furnished">Fully Furnished</option>
            </select>
          </div>
        )}

        {category === "COMMERCIAL" && (
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="number"
              placeholder="Front Width (ft)"
              onChange={(e) => updateField("frontWidthFt", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Road Width (ft)"
              onChange={(e) => updateField("roadWidthFt", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Floor (Ground / 1st / Basement)"
              onChange={(e) => updateField("floorNumber", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              onChange={(e) => updateField("parkingAvailable", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Yes">Dedicated Parking Available</option>
              <option value="No">Street Parking Only</option>
            </select>
            <input
              type="text"
              placeholder="Commercial Market / Hub Name"
              onChange={(e) => updateField("commercialHub", e.target.value)}
              className="md:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}

        {(category === "INDUSTRIAL" || category === "SPECIAL") && (
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="number"
              placeholder="Construction / Shed Area (Sq.ft.)"
              onChange={(e) => updateField("constructionAreaSqft", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Electricity Load (e.g., 100 KVA 3-Phase)"
              onChange={(e) => updateField("electricityInfo", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Heavy Vehicle Road Connectivity"
              onChange={(e) => updateField("roadConnectivity", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="RIICO / Fire / Pollution NOC Documents"
              onChange={(e) => updateField("documentsInfo", e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Other Facilities (Boundary, Weighbridge, Rooms)"
              onChange={(e) => updateField("otherFacilities", e.target.value)}
              className="md:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-slate-800">
        <input
          type="checkbox"
          checked={commissionAgreed}
          onChange={(e) => setCommissionAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800"
        />
        <span>
          <strong>SJ Properties Group 1% Commission & Anti-Bypass Agreement:</strong>{" "}
          Listing on SJ Properties Group is completely free. Upon a successful sale, rent, or
          lease deal facilitated through SJ Properties leads, I agree to pay{" "}
          <strong>1% commission</strong> and abide by the Platform Commission Protection Policy.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-emerald-800 py-3 text-sm font-bold text-white transition hover:bg-emerald-900 disabled:opacity-50"
      >
        {submitting ? "Submitting Property..." : "Submit Free Property Listing"}
      </button>
    </form>
  );
}
