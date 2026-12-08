"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, MapPin, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AREA_UNITS,
  PROPERTY_CATEGORIES,
  TARGET_DISTRICTS,
  type AreaUnit,
  type PropertyCategoryId,
} from "@/lib/categories";
import { formatArea, formatPrice } from "@/lib/utils";

interface RequirementRow {
  id: string;
  district: string;
  tehsil: string | null;
  locality: string | null;
  category: string;
  subcategory: string | null;
  area_value: number | null;
  area_unit: string | null;
  budget_inr: number | null;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function RequirementsPage() {
  const supabase = createClient();

  const [requirements, setRequirements] = useState<RequirementRow[]>([]);
  const [district, setDistrict] = useState<string>("Nagaur");
  const [tehsil, setTehsil] = useState("");
  const [locality, setLocality] = useState("");
  const [category, setCategory] = useState<PropertyCategoryId>("agricultural");
  const [subcategory, setSubcategory] = useState("Agricultural Land");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("bigha");
  const [budgetInr, setBudgetInr] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRequirements = async () => {
    const { data } = await supabase
      .from("buyer_requirements")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setRequirements(data as RequirementRow[]);
  };

  useEffect(() => {
    loadRequirements();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setError("Please login first to post your property requirement.");
      return;
    }

    const { error: insertError } = await supabase.from("buyer_requirements").insert({
      buyer_id: user.id,
      buyer_name: buyerName.trim() || null,
      buyer_phone: buyerPhone.trim() || null,
      state: "Rajasthan",
      district,
      tehsil: tehsil.trim() || null,
      locality: locality.trim() || null,
      category,
      subcategory,
      area_value: areaValue ? Number(areaValue) : null,
      area_unit: areaUnit,
      budget_inr: budgetInr ? Number(budgetInr) : null,
      notes: notes.trim() || null,
      status: "open",
    });

    setLoading(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSubmitted(true);
    setAreaValue("");
    setBudgetInr("");
    setNotes("");
    loadRequirements();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Post Your Requirement</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tell us what property you need in Nagaur, Jodhpur, or Jaipur — matching sellers will connect through SJ Properties Group.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <PlusCircle className="h-5 w-5 text-primary" />
              Buyer Requirement Form
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </div>
              )}
              {submitted && (
                <div className="flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Requirement posted! Sellers can now see it.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="req-district">District *</Label>
                  <select
                    id="req-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {TARGET_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="req-tehsil">Tehsil / Area</Label>
                  <Input
                    id="req-tehsil"
                    placeholder="e.g. Merta / Sanganer"
                    value={tehsil}
                    onChange={(e) => setTehsil(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-category">Property Category *</Label>
                <select
                  id="req-category"
                  value={category}
                  onChange={(e) => {
                    const id = e.target.value as PropertyCategoryId;
                    setCategory(id);
                    const found = PROPERTY_CATEGORIES.find((c) => c.id === id);
                    if (found) {
                      setSubcategory(found.subcategories[0]);
                      setAreaUnit(found.defaultAreaUnit);
                    }
                  }}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {PROPERTY_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="req-area">Required Area</Label>
                  <div className="flex gap-1.5">
                    <Input
                      id="req-area"
                      type="number"
                      placeholder="e.g. 20"
                      value={areaValue}
                      onChange={(e) => setAreaValue(e.target.value)}
                    />
                    <select
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                      className="rounded-md border border-input bg-background px-2 py-2 text-xs"
                    >
                      {AREA_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="req-budget">Budget (₹)</Label>
                  <Input
                    id="req-budget"
                    type="number"
                    placeholder="e.g. 5000000"
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="req-name">Your Name</Label>
                  <Input
                    id="req-name"
                    placeholder="Optional"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="req-phone">Mobile Number</Label>
                  <Input
                    id="req-phone"
                    placeholder="+91..."
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="req-notes">Additional Details</Label>
                <Textarea
                  id="req-notes"
                  rows={3}
                  placeholder="Road touch, corner plot, irrigation needed, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Posting..." : "Post Requirement"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-xl font-semibold">Latest Buyer Requirements</h2>
          {requirements.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No open buyer requirements yet. Be the first to post one!
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {requirements.map((req) => (
                <Card key={req.id}>
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{req.subcategory || req.category}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {[req.locality, req.tehsil, req.district].filter(Boolean).join(", ")}
                        </span>
                      </div>
                      {req.notes && (
                        <p className="text-sm text-muted-foreground">{req.notes}</p>
                      )}
                    </div>
                    <div className="text-left sm:text-right shrink-0 space-y-0.5">
                      {req.budget_inr ? (
                        <p className="text-base font-bold text-primary">
                          Budget: {formatPrice(req.budget_inr)}
                        </p>
                      ) : null}
                      {req.area_value ? (
                        <p className="text-xs text-muted-foreground">
                          Area: {formatArea(req.area_value, req.area_unit)}
                        </p>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
