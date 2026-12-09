import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { VerificationStatus, PaymentStatus } from "@prisma/client";

export async function GET() {
  const [properties, deals, reports, requirements] = await Promise.all([
    prisma.property.findMany({
      include: { district: true, seller: { select: { fullName: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.commissionDeal.findMany({
      include: {
        property: { select: { listingCode: true, title: true } },
        enquiry: {
          include: {
            buyer: { select: { fullName: true, phone: true } },
            seller: { select: { fullName: true, phone: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.propertyReport.findMany({
      include: { property: { select: { listingCode: true, title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.buyerRequirement.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({
    properties: properties.map((p) => ({ ...p, priceInr: p.priceInr.toString() })),
    deals: deals.map((d) => ({
      ...d,
      finalDealAmountInr: d.finalDealAmountInr.toString(),
      commissionAmountInr: d.commissionAmountInr.toString(),
    })),
    reports,
    requirements: requirements.map((r) => ({
      ...r,
      maxBudgetInr: r.maxBudgetInr.toString(),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();

  if (body.action === "VERIFY_PROPERTY") {
    const updated = await prisma.property.update({
      where: { id: body.propertyId },
      data: { verificationStatus: body.status as VerificationStatus },
    });
    return NextResponse.json({ updated: { ...updated, priceInr: updated.priceInr.toString() } });
  }

  if (body.action === "UPDATE_COMMISSION_PAYMENT") {
    const updated = await prisma.commissionDeal.update({
      where: { id: body.dealId },
      data: { paymentStatus: body.paymentStatus as PaymentStatus },
    });
    return NextResponse.json({
      updated: {
        ...updated,
        finalDealAmountInr: updated.finalDealAmountInr.toString(),
        commissionAmountInr: updated.commissionAmountInr.toString(),
      },
    });
  }

  return NextResponse.json({ error: "Invalid admin action" }, { status: 400 });
}
