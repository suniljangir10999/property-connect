"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, ArrowLeft, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CategoryDetailsFields } from "@/components/properties/CategoryDetailsFields";
import {
  AREA_UNITS,
  PROPERTY_CATEGORIES,
  type AreaUnit,
  type PropertyCategoryId,
} from "@/lib/categories";
import type { FurnishingType, ListingType, PossessionStatus, PropertyType } from "@/types/database";

const STEPS = [
  { id: 1, title: "Basic Details" },
  { id: 2, title: "Location Details" },
  { id: 3, title: "Property Profile" },
  { id: 4, title: "Photos & Description" },
  { id: 5, title: "Amenities section" },
];

const AMENITY_OPTIONS = [
  "Gated Society",
  "24/7 Security",
  "Parking",
  "Lift",
  "Park",
  "Pool",
  "Club House",
  "Power Backup",
  "Corner Property",
  "Vaastu Compliant",
];

export default function NewPropertyWizardPage() {
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1
  const [listingType, setListingType] = useState<ListingType>("buy");
  const [propertyType, setPropertyType] = useState<PropertyType>("Apartment");
  const [category, setCategory] = useState<PropertyCategoryId>("residential");
  const [subcategory, setSubcategory] = useState("Flat / Apartment");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sqft");
  const [details, setDetails] = useState<Record<string, string>>({});

  // Step 2
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [society, setSociety] = useState("");

  // Step 3
  const [sizeSqft, setSizeSqft] = useState("");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
  const [furnishing, setFurnishing] = useState<FurnishingType>("semi_furnished");
  const [possession, setPossession] = useState<PossessionStatus>("ready_to_move");
  const [price, setPrice] = useState("");

  // Step 4
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setSelectedFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Step 5
  const [amenities, setAmenities] = useState<string[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  // Property Score (0 - 100%)
  const score = Math.min(
    100,
    Math.round(
      (step > 1 ? 20 : 10) +
        (city && area ? 20 : 0) +
        (sizeSqft && price ? 25 : 0) +
        (description.length >= 15 ? 15 : 0) +
        (selectedFiles.length > 0 ? 10 : 0) +
        (amenities.length > 0 ? 10 : 0)
    )
  );

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setError("Please login first to publish your free listing.");
      return;
    }

    const generatedTitle =
      title.trim() ||
      `${bedrooms} BHK ${propertyType} for ${listingType === "buy" ? "Sale" : listingType.toUpperCase()} in ${area || city}`;

    const { data: inserted, error: insertError } = await supabase
      .from("properties")
      .insert({
        seller_id: user.id,
        title: generatedTitle,
        description:
          description.trim() ||
          `${generatedTitle}${society ? ` at ${society}` : ""}.`,
        price: Number(price) || 0,
        listing_type: listingType,
        property_type: propertyType,
        city: city.trim(),
        area: area.trim(),
        category,
        subcategory,
        transaction_type: listingType === "buy" ? "sale" : listingType,
        area_value: Number(sizeSqft) || 0,
        area_unit: areaUnit,
        state: "Rajasthan",
        district: city.trim(),
        locality: area.trim(),
        details,
        bedrooms: Number(bedrooms) || 0,
        bathrooms: Number(bathrooms) || 0,
        size_sqft: Number(sizeSqft) || 1000,
        furnishing,
        possession_status: possession,
        amenities,
        status: "active",
      })
      .select("id")
      .single();

    if (insertError) {
      setLoading(false);
      setError(insertError.message);
      return;
    }

    if (selectedFiles.length > 0 && inserted?.id) {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${inserted.id}/${Date.now()}-${i}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(filePath, file);

        if (uploadError) {
          setError(`Photo upload failed (${file.name}): ${uploadError.message}`);
          setLoading(false);
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("property-images").getPublicUrl(filePath);

        const { error: imgInsertError } = await supabase.from("property_images").insert({
          property_id: inserted.id,
          url: publicUrl,
          is_primary: i === 0,
          display_order: i,
        });

        if (imgInsertError) {
          setError(`Failed to save photo record (${file.name}): ${imgInsertError.message}`);
          setLoading(false);
          return;
        }
      }
    }

    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl py-16 px-4 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-bold">Your free listing is live!</h1>
        <p className="text-sm text-muted-foreground">
          Your property has been published for free. No paid plan is required.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/properties">
            <Button>Browse Properties</Button>
          </Link>
          <Link href="/dashboard/seller">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Stepper + Property Score */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            {STEPS.map((s) => {
              const done = step > s.id;
              const active = step === s.id;
              return (
                <div key={s.id} className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold border ${
                      done
                        ? "bg-primary border-primary text-primary-foreground"
                        : active
                          ? "border-primary text-primary bg-primary/10"
                          : "border-border text-muted-foreground"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : s.id}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${active ? "text-foreground" : "text-muted-foreground"}`}>
                      {s.title}
                    </p>
                    <p className="text-xs text-muted-foreground">Step {s.id}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-border bg-card p-5 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500 text-sm font-bold text-emerald-700">
              {score}%
            </div>
            <div>
              <p className="text-sm font-bold">Property Score</p>
              <p className="text-xs text-muted-foreground">
                Better your property score, greater your visibility
              </p>
            </div>
          </div>
        </aside>

        {/* Main Form */}
        <div className="lg:col-span-8 rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h1 className="text-2xl font-bold">Fill out basic details</h1>
              <div className="space-y-2">
                <Label>Property Category</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id);
                        setSubcategory(cat.subcategories[0]);
                        setAreaUnit(cat.defaultAreaUnit);
                      }}
                      className={`rounded-lg px-3 py-2 text-left text-xs border ${
                        category === cat.id
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      <div>{cat.label}</div>
                      <div className="text-[10px] opacity-75">{cat.hindiLabel}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subcategory">Subcategory</Label>
                <select
                  id="subcategory"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {(
                    PROPERTY_CATEGORIES.find((c) => c.id === category)?.subcategories || []
                  ).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>I&apos;m looking to</Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "buy", label: "Sell" },
                      { id: "rent", label: "Rent / Lease" },
                      { id: "pg", label: "PG" },
                      { id: "commercial", label: "Commercial" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setListingType(item.id)}
                      className={`rounded-full px-4 py-1.5 text-sm border ${
                        listingType === item.id
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Property Type</Label>
                <div className="flex flex-wrap gap-2">
                  {(["Apartment", "House", "Villa", "Plot", "Commercial"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPropertyType(t)}
                      className={`rounded-full px-4 py-1.5 text-sm border ${
                        propertyType === t
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <Button onClick={() => setStep(2)}>Continue</Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Where is your property located?</h1>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  placeholder="e.g. Ajmer, Mumbai, Bangalore"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Locality *</Label>
                <Input
                  id="area"
                  placeholder="e.g. Jawahar Nagar, Whitefield"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="society">Apartment / Society (Optional)</Label>
                <Input
                  id="society"
                  placeholder="e.g. Prestige Lakeside"
                  value={society}
                  onChange={(e) => setSociety(e.target.value)}
                />
              </div>
              <Button
                onClick={() => {
                  if (!city.trim() || !area.trim()) {
                    setError("Please enter both City and Locality.");
                    return;
                  }
                  setError(null);
                  setStep(3);
                }}
              >
                Continue
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Tell us about your property</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="size">Area &amp; Unit *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="size"
                      type="number"
                      placeholder="e.g. 1250"
                      value={sizeSqft}
                      onChange={(e) => setSizeSqft(e.target.value)}
                    />
                    <select
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                      className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {AREA_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Expected Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="e.g. 4500000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2 space-y-2 pt-2">
                  <Label>Category-Specific Details</Label>
                  <CategoryDetailsFields
                    category={category}
                    details={details}
                    onChange={(k, v) => setDetails((prev) => ({ ...prev, [k]: v }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="beds">Bedrooms</Label>
                  <Input
                    id="beds"
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="baths">Bathrooms</Label>
                  <Input
                    id="baths"
                    type="number"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Furnishing</Label>
                  <select
                    value={furnishing}
                    onChange={(e) => setFurnishing(e.target.value as FurnishingType)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi_furnished">Semi-Furnished</option>
                    <option value="furnished">Furnished</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Possession Status</Label>
                  <select
                    value={possession}
                    onChange={(e) => setPossession(e.target.value as PossessionStatus)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="ready_to_move">Ready to Move</option>
                    <option value="under_construction">Under Construction</option>
                  </select>
                </div>
              </div>

              <Button
                onClick={() => {
                  if (!sizeSqft || !price) {
                    setError("Please enter Area and Expected Price.");
                    return;
                  }
                  setError(null);
                  setStep(4);
                }}
              >
                Post &amp; continue
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Add photos &amp; description</h1>
              <div className="space-y-2">
                <Label htmlFor="title">Listing Title (Optional)</Label>
                <Input
                  id="title"
                  placeholder="e.g. Spacious 2 BHK Apartment in Jawahar Nagar"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Add photos of your property (Optional)</Label>
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-6 cursor-pointer hover:bg-primary/10 transition-colors">
                  <Upload className="h-7 w-7 text-primary mb-2" />
                  <span className="text-sm font-semibold text-primary">Upload Photos Now</span>
                  <span className="text-xs text-muted-foreground mt-1">
                    Select photos from your device (PNG, JPG, WEBP)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {previews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
                    {previews.map((src, idx) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                        <img src={src} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="absolute top-1 right-1 rounded-full bg-background/80 p-1 text-foreground hover:bg-destructive hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">What makes your property unique</Label>
                <Textarea
                  id="desc"
                  rows={4}
                  placeholder="Share some details about your property like spacious rooms, well maintained facilities..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <Button onClick={() => setStep(5)}>
                {selectedFiles.length > 0 ? "Continue" : "Continue without Photos"}
              </Button>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <h1 className="text-2xl font-bold">Add amenities / unique features</h1>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((item) => {
                  const selected = amenities.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleAmenity(item)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {item}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-start gap-2.5 text-sm text-muted-foreground cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  I agree to the <span className="text-primary font-medium">Terms &amp; Conditions</span> and{" "}
                  <span className="text-primary font-medium">Privacy Policy</span>.
                </span>
              </label>

              <Button onClick={handleSubmit} disabled={loading || !agreedToTerms} size="lg">
                {loading ? "Submitting..." : "Save and Submit"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
