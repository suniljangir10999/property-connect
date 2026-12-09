"use client";

import React, { useEffect, useState } from "react";
import PostPropertyForm from "@/components/PostPropertyForm";
import { formatINR, formatAreaLabel, calculateCommission, AreaUnitType } from "@/lib/formatters";

interface PropertyItem {
  id: string;
  listingCode: string;
  title: string;
  mainCategory: string;
  subCategory: string;
  transactionType: string;
  postedByType: string;
  priceInr: string;
  areaValue: string;
  areaUnit: AreaUnitType;
  verificationStatus: string;
  listingStatus: string;
  district: { name: string };
  tehsil?: { name: string };
  seller: { id: string; fullName: string };
}

export default function SJMarketplacePage() {
  const [tab, setTab] = useState<"browse" | "post" | "requirements" | "admin">("browse");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [reqDistrict, setReqDistrict] = useState("Nagaur");
  const [reqCategory, setReqCategory] = useState("AGRICULTURAL");
  const [reqArea, setReqArea] = useState("20");
  const [reqUnit, setReqUnit] = useState<AreaUnitType>("BIGHA");
  const [reqBudget, setReqBudget] = useState("5000000");
  const [reqNotes, setReqNotes] = useState("");

  const [calcPrice, setCalcPrice] = useState(5000000);

  const loadProperties = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (category) params.set("category", category);
    if (transactionType) params.set("transactionType", transactionType);

    const res = await fetch(`/api/properties?${params.toString()}`);
    const data = await res.json();
    setProperties(data.properties || []);
    setLoading(false);
  };

  useEffect(() => {
    loadProperties();
  }, [district, category, transactionType]);

  const handleEnquire = async (prop: PropertyItem, channel: "PLATFORM" | "WHATSAPP") => {
    const confirmed = window.confirm(
      `SJ Properties Group 1% Commission Protection:\n\nAll enquiries are logged on SJ Platform. A 1% commission (${formatINR(
        calculateCommission(Number(prop.priceInr), 1)
      ).compact}) applies upon successful deal closure.\n\nProceed with ${channel} enquiry?`
    );
    if (!confirmed) return;

    await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: prop.id,
        sellerId: prop.seller.id,
        message: `Interested in ${prop.title} (${prop.listingCode})`,
        channel,
      }),
    });

    if (channel === "WHATSAPP") {
      const text = encodeURIComponent(
        `Hello SJ Properties Group, I am interested in ${prop.title} (${prop.listingCode}) in ${prop.district.name}.`
      );
      window.open(`https://wa.me/919829000001?text=${text}`, "_blank");
    } else {
      alert("Enquiry submitted! SJ Properties team & seller will contact you shortly.");
    }
  };

  const handlePostRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        districtName: reqDistrict,
        mainCategory: reqCategory,
        areaValue: Number(reqArea),
        areaUnit: reqUnit,
        maxBudgetInr: Number(reqBudget),
        notes: reqNotes,
      }),
    });
    alert("Your property requirement is live for verified sellers!");
    setReqNotes("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-emerald-900">
              SJ PROPERTIES GROUP
            </h1>
            <p className="text-xs text-slate-500">
              Nagaur • Jodhpur • Jaipur | Real Estate Marketplace (1% Deal Commission)
            </p>
          </div>

          <nav className="flex flex-wrap gap-2">
            {[
              { id: "browse", label: "Browse Properties" },
              { id: "post", label: "+ Post Free Property" },
              { id: "requirements", label: "Post Requirement" },
              { id: "admin", label: "1% Commission & Admin" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  tab === item.id
                    ? "bg-emerald-800 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {tab === "browse" && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Districts (Nagaur, Jodhpur, Jaipur)</option>
                <option value="Nagaur">Nagaur</option>
                <option value="Jodhpur">Jodhpur</option>
                <option value="Jaipur">Jaipur</option>
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All 6 Categories</option>
                <option value="AGRICULTURAL">Agricultural Land</option>
                <option value="LAND_PLOTS">Land & Plots</option>
                <option value="RESIDENTIAL">Residential Property</option>
                <option value="COMMERCIAL">Commercial Property</option>
                <option value="INDUSTRIAL">Industrial Property</option>
                <option value="SPECIAL">Special Properties</option>
              </select>

              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Sale / Rent / Lease</option>
                <option value="SALE">For Sale</option>
                <option value="RENT">For Rent</option>
                <option value="LEASE">For Lease</option>
              </select>

              <button
                onClick={() => {
                  setDistrict("");
                  setCategory("");
                  setTransactionType("");
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading Rajasthan properties...</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {properties.map((prop) => {
                  const price = formatINR(prop.priceInr);
                  return (
                    <div
                      key={prop.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
                            FOR {prop.transactionType}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            {prop.subCategory}
                          </span>
                          {prop.verificationStatus === "VERIFIED" && (
                            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                              ✓ Verified
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900">{prop.title}</h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {prop.tehsil?.name ? `${prop.tehsil.name}, ` : ""}
                          {prop.district.name}, Rajasthan • {prop.listingCode}
                        </p>

                        <div className="mt-4 flex items-baseline justify-between border-y border-slate-100 py-3">
                          <div>
                            <p className="text-lg font-extrabold text-emerald-900">
                              {price.compact}
                            </p>
                            <p className="text-[11px] text-slate-400">{price.exact}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-800">
                              {formatAreaLabel(prop.areaValue, prop.areaUnit)}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              By {prop.postedByType}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleEnquire(prop, "PLATFORM")}
                          className="rounded-lg bg-emerald-800 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                        >
                          Send Enquiry
                        </button>
                        <button
                          onClick={() => handleEnquire(prop, "WHATSAPP")}
                          className="rounded-lg border border-emerald-700 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                        >
                          WhatsApp Lead
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "post" && <PostPropertyForm />}

        {tab === "requirements" && (
          <form
            onSubmit={handlePostRequirement}
            className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Post Your Property Requirement
            </h2>
            <p className="text-xs text-slate-500">
              Example: Nagaur • Agricultural Land • 20 Bigha • Budget ₹50 Lakh
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={reqDistrict}
                onChange={(e) => setReqDistrict(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Nagaur">Nagaur</option>
                <option value="Jodhpur">Jodhpur</option>
                <option value="Jaipur">Jaipur</option>
              </select>

              <select
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="AGRICULTURAL">Agricultural Land</option>
                <option value="LAND_PLOTS">Land & Plots</option>
                <option value="RESIDENTIAL">Residential Property</option>
                <option value="COMMERCIAL">Commercial Property</option>
                <option value="INDUSTRIAL">Industrial Property</option>
                <option value="SPECIAL">Special Properties</option>
              </select>

              <input
                type="number"
                value={reqArea}
                onChange={(e) => setReqArea(e.target.value)}
                placeholder="Required Area (e.g., 20)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />

              <select
                value={reqUnit}
                onChange={(e) => setReqUnit(e.target.value as AreaUnitType)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="BIGHA">Bigha</option>
                <option value="ACRE">Acre</option>
                <option value="HECTARE">Hectare</option>
                <option value="GAJ">Gaj</option>
                <option value="SQFT">Sq.ft.</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Maximum Budget (₹ INR) — {formatINR(reqBudget).compact}
              </label>
              <input
                type="number"
                value={reqBudget}
                onChange={(e) => setReqBudget(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <textarea
              rows={3}
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="Specific location, road width, irrigation, or Patta preference..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-800 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
            >
              Submit Buyer Requirement
            </button>
          </form>
        )}

        {tab === "admin" && (
          <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              SJ Properties Group — 1% Commission Calculator & Policy
            </h2>
            <p className="text-sm text-slate-600">
              Property listing is 100% free. Only a <strong>1% commission</strong> is charged upon
              successful deal closure under the Commission Protection Policy.
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Enter Final Deal Value (₹ INR)
              </label>
              <input
                type="number"
                value={calcPrice}
                onChange={(e) => setCalcPrice(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-emerald-50 p-4">
              <div>
                <p className="text-xs text-slate-500">Deal Value</p>
                <p className="text-lg font-extrabold text-slate-900">
                  {formatINR(calcPrice).compact}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">SJ Platform Commission (1%)</p>
                <p className="text-lg font-extrabold text-emerald-800">
                  {formatINR(calculateCommission(calcPrice, 1)).compact}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
