export type AreaUnitType = "BIGHA" | "ACRE" | "HECTARE" | "GAJ" | "SQFT";

export function formatINR(amount: number | bigint | string): {
  compact: string;
  exact: string;
} {
  const num = typeof amount === "bigint" ? Number(amount) : Number(amount || 0);
  const exact = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);

  if (num >= 10_000_000) {
    const cr = (num / 10_000_000).toFixed(2).replace(/\.00$/, "");
    return { compact: `₹${cr} Cr`, exact };
  }
  if (num >= 100_000) {
    const lakh = (num / 100_000).toFixed(2).replace(/\.00$/, "");
    return { compact: `₹${lakh} Lakh`, exact };
  }
  if (num >= 1_000) {
    const k = (num / 1_000).toFixed(1).replace(/\.0$/, "");
    return { compact: `₹${k}K`, exact };
  }
  return { compact: exact, exact };
}

const TO_SQFT: Record<AreaUnitType, number> = {
  SQFT: 1,
  GAJ: 9,
  BIGHA: 27225,
  ACRE: 43560,
  HECTARE: 107639,
};

export function convertArea(
  value: number,
  from: AreaUnitType,
  to: AreaUnitType
): number {
  if (!value || from === to) return value;
  const sqft = value * TO_SQFT[from];
  return Number((sqft / TO_SQFT[to]).toFixed(2));
}

export function formatAreaLabel(value: number | string, unit: AreaUnitType): string {
  const labels: Record<AreaUnitType, string> = {
    BIGHA: "Bigha",
    ACRE: "Acre",
    HECTARE: "Hectare",
    GAJ: "Gaj",
    SQFT: "Sq.ft.",
  };
  return `${Number(value).toLocaleString("en-IN")} ${labels[unit]}`;
}

export function calculateCommission(dealAmountInr: number, ratePercent = 1): number {
  return Math.round((dealAmountInr * ratePercent) / 100);
}

export function createPropertySlug(title: string, district: string, code: string): string {
  return `${title}-${district}-${code}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
