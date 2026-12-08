"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LOOKING_TO = [
  { id: "buy", label: "Sell" },
  { id: "rent", label: "Rent / Lease" },
  { id: "pg", label: "PG" },
] as const;

const RESIDENTIAL_TYPES = [
  "Flat/Apartment",
  "Independent House / Villa",
  "Builder Floor",
  "Plot / Land",
];

const COMMERCIAL_TYPES = ["Office Space", "Shop / Showroom", "Commercial Land", "Warehouse"];

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [lookingTo, setLookingTo] = useState<string>("buy");
  const [category, setCategory] = useState<"Residential" | "Commercial">("Residential");
  const [subType, setSubType] = useState<string>("Flat/Apartment");
  const [userType, setUserType] = useState<"Owner" | "Broker">("Owner");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subTypes = category === "Residential" ? RESIDENTIAL_TYPES : COMMERCIAL_TYPES;

  const handleStartNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    const formattedPhone = `+91${digits.slice(-10)}`;
    setLoading(true);

    if (!otpSent) {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });
      setLoading(false);
      if (otpError) {
        setError(otpError.message);
        return;
      }
      setOtpSent(true);
      setMessage(`OTP sent to ${formattedPhone}`);
      return;
    }

    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp.trim(),
      type: "sms",
    });
    setLoading(false);

    if (verifyError) {
      setError(verifyError.message);
      return;
    }

    const params = new URLSearchParams({
      listing_type: lookingTo,
      category,
      sub_type: subType,
      user_type: userType,
      phone: formattedPhone,
    });

    router.push(`/dashboard/seller/properties/new?${params.toString()}`);
    router.refresh();
  };

  const handleGoogleSignup = async () => {
    setError(null);
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard/seller/properties/new`,
      },
    });
    if (oauthError) {
      setLoading(false);
      setError(oauthError.message);
    }
  };

  return (
    <div className="min-h-[85vh] bg-gradient-to-b from-primary/5 via-background to-background py-10 px-4">
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left info */}
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
            100% Free Listing · No Paid Plans Required
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Sell or Rent your Property <span className="text-primary">Free</span>
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Post your residential or commercial property in 5 simple steps and connect with
            genuine buyers through our agent-mediated privacy network.
          </p>
          <ul className="space-y-2.5 text-sm text-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              Free property listing with photos &amp; amenities
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              Quick Mobile OTP &amp; Google Mail login
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              Your personal number stays protected
            </li>
          </ul>
        </div>

        {/* Right 99acres-style card */}
        <div className="lg:col-span-6">
          <Card className="shadow-xl border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-bold">
                Start posting your property, it&apos;s free
              </CardTitle>
              <p className="text-xs text-muted-foreground font-medium">Add Basic Details</p>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleStartNow} className="space-y-5">
                {error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {error}
                  </div>
                )}

                {/* Looking to */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold">You&apos;re looking to ...</p>
                  <div className="flex flex-wrap gap-2">
                    {LOOKING_TO.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLookingTo(item.id)}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors ${
                          lookingTo === item.id
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Residential / Commercial */}
                <div className="space-y-2.5">
                  <p className="text-sm font-semibold">And it&apos;s a ...</p>
                  <div className="flex items-center gap-5 text-sm">
                    {(["Residential", "Commercial"] as const).map((cat) => (
                      <label key={cat} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="category"
                          checked={category === cat}
                          onChange={() => {
                            setCategory(cat);
                            setSubType(
                              cat === "Residential" ? RESIDENTIAL_TYPES[0] : COMMERCIAL_TYPES[0]
                            );
                          }}
                          className="accent-primary"
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {subTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSubType(type)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                          subType === type
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Owner / Broker */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold">You are</p>
                  <div className="flex gap-2">
                    {(["Owner", "Broker"] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setUserType(role)}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors ${
                          userType === role
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold">
                    Your contact details for the buyer to reach you
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-border bg-muted px-3 py-2 text-sm font-medium shrink-0">
                      +91 IND
                    </span>
                      <Input
                      type="tel"
                      placeholder="Mobile Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={otpSent}
                      required
                    />
                  </div>
                  {message && (
                    <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                      {message}
                    </p>
                  )}
                  {otpSent && (
                    <div className="space-y-1.5 pt-1">
                      <label className="text-sm font-medium">Enter 6-digit OTP</label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                      />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Are you a registered user?{" "}
                    <Link href="/login" className="text-primary font-medium hover:underline">
                      Login
                    </Link>
                  </p>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading
                    ? otpSent
                      ? "Verifying..."
                      : "Sending OTP..."
                    : otpSent
                    ? "Verify & Login"
                    : "Start now"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleGoogleSignup}
                  disabled={loading}
                >
                  <Mail className="h-4 w-4 text-primary" />
                  Continue with Google
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
