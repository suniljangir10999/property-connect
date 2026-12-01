"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { PropertyType } from "@/types/database";

interface UploadedImage {
  url: string;
  public_id: string;
}

export function PropertyForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType>("Apartment");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
  const [sizeSqft, setSizeSqft] = useState("");
  const [amenitiesText, setAmenitiesText] = useState("Parking, Security, Balcony");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    try {
      const uploaded: UploadedImage[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", preset!);

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: formData }
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error?.message || "Image upload failed");
        }
        uploaded.push({ url: data.secure_url, public_id: data.public_id });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload images");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const amenities = amenitiesText
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);

    const { data: property, error: propError } = await supabase
      .from("properties")
      .insert({
        seller_id: user.id,
        title,
        price: Number(price),
        property_type: propertyType,
        city,
        area,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        size_sqft: Number(sizeSqft),
        amenities,
        description,
        status: "active",
      })
      .select("id")
      .single();

    if (propError || !property) {
      setError(propError?.message || "Failed to create property");
      setSubmitting(false);
      return;
    }

    if (images.length > 0) {
      await supabase.from("property_images").insert(
        images.map((img, idx) => ({
          property_id: property.id,
          url: img.url,
          public_id: img.public_id,
          is_primary: idx === 0,
          display_order: idx,
        }))
      );
    }

    router.push("/dashboard/seller");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Property Title *</Label>
          <Input
            id="title"
            placeholder="Modern 3BR Apartment in Downtown"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="price">Price (USD) *</Label>
          <Input
            id="price"
            type="number"
            min={0}
            placeholder="350000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="type">Property Type *</Label>
          <Select
            id="type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType)}
          >
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Villa">Villa</option>
            <option value="Plot">Plot</option>
            <option value="Commercial">Commercial</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="city">City *</Label>
          <Input
            id="city"
            placeholder="Austin"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="area">Area / Neighborhood *</Label>
          <Input
            id="area"
            placeholder="Downtown"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bedrooms">Bedrooms</Label>
          <Input
            id="bedrooms"
            type="number"
            min={0}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bathrooms">Bathrooms</Label>
          <Input
            id="bathrooms"
            type="number"
            min={0}
            value={bathrooms}
            onChange={(e) => setBathrooms(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sizeSqft">Size (sqft) *</Label>
          <Input
            id="sizeSqft"
            type="number"
            min={1}
            placeholder="1450"
            value={sizeSqft}
            onChange={(e) => setSizeSqft(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="amenities">Amenities (comma-separated)</Label>
          <Input
            id="amenities"
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            rows={4}
            placeholder="Describe the property, highlights, and surroundings..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Cloudinary Multiple Image Upload */}
      <div className="space-y-3">
        <Label>Property Images</Label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 hover:border-primary/50 transition-colors">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : (
            <ImagePlus className="h-8 w-8 text-muted-foreground" />
          )}
          <span className="mt-2 text-sm font-medium">
            {uploading ? "Uploading to Cloudinary..." : "Click to upload multiple images"}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleImageUpload}
            disabled={uploading}
          />
        </label>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((img, idx) => (
              <div key={img.public_id} className="relative group rounded-lg overflow-hidden border">
                <img src={img.url} alt={`Upload ${idx + 1}`} className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button type="submit" size="lg" disabled={submitting || uploading}>
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Publish Property
      </Button>
    </form>
  );
}
