import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MainCategory, TransactionType, AreaUnit } from "@prisma/client";

export async function GET() {
  const requirements = await prisma.buyerRequirement.findMany({
    where: { isActive: true },
    include: { buyer: { select: { fullName: true, kycStatus: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    requirements: requirements.map((r) => ({
      ...r,
      maxBudgetInr: r.maxBudgetInr.toString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fallbackBuyer = await prisma.user.findFirst();
    if (!fallbackBuyer) {
      return NextResponse.json({ error: "No user found" }, { status: 400 });
    }

    const created = await prisma.buyerRequirement.create({
      data: {
        buyerId: body.buyerId || fallbackBuyer.id,
        districtName: body.districtName,
        tehsilName: body.tehsilName || null,
        areaLocality: body.areaLocality || null,
        mainCategory: body.mainCategory as MainCategory,
        subCategory: body.subCategory || null,
        transactionType: (body.transactionType as TransactionType) || "SALE",
        areaValue: body.areaValue ? Number(body.areaValue) : null,
        areaUnit: (body.areaUnit as AreaUnit) || null,
        maxBudgetInr: BigInt(body.maxBudgetInr),
        notes: body.notes || null,
      },
    });

    return NextResponse.json(
      { requirement: { ...created, maxBudgetInr: created.maxBudgetInr.toString() } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/requirements error:", error);
    return NextResponse.json({ error: "Failed to post buyer requirement" }, { status: 500 });
  }
}
