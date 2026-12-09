import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateCommission } from "@/lib/formatters";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { propertyId, requirementId, buyerId, sellerId, message, channel = "PLATFORM" } = body;

    const fallbackUser = await prisma.user.findFirst();
    const resolvedBuyerId = buyerId || fallbackUser?.id;
    const resolvedSellerId = sellerId || fallbackUser?.id;

    if (!resolvedBuyerId || !resolvedSellerId) {
      return NextResponse.json({ error: "Missing buyer or seller user" }, { status: 400 });
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        propertyId: propertyId || null,
        requirementId: requirementId || null,
        buyerId: resolvedBuyerId,
        sellerId: resolvedSellerId,
        message,
        channel,
      },
      include: { property: true },
    });

    if (enquiry.property) {
      const dealAmount = Number(enquiry.property.priceInr);
      await prisma.commissionDeal.create({
        data: {
          enquiryId: enquiry.id,
          propertyId: enquiry.property.id,
          finalDealAmountInr: enquiry.property.priceInr,
          commissionRatePercent: 1.0,
          commissionAmountInr: calculateCommission(dealAmount, 1),
          agreementAccepted: true,
          protectionNote: "Protected under SJ Properties Group 1% Commission Policy",
        },
      });
    }

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
