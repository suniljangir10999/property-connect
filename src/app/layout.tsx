import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SJ Properties Group | Nagaur, Jodhpur & Jaipur Real Estate Marketplace",
  description:
    "Free property listing & buying/selling/renting/leasing marketplace for Agricultural Land, Plots, Residential, Commercial, Industrial & Special Properties.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
