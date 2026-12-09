import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createPropertySlug } from "@/lib/formatters";
import {
  MainCategory,
  TransactionType,
  AreaUnit,
  PostedByType,
  VerificationStatus,
} from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const district = searchParams.get("district");
    const tehsil = searchParams.get("tehsil");
    const category = searchParams.get("category") as MainCategory | null;
    const subCategory = searchParams.get("subCategory");
    const transactionType = searchParams.get("transactionType") as TransactionType | null;
    const postedBy = searchParams.get("postedBy") as PostedByType | null;
    const verifiedOnly = searchParams.get("verified") === "true";
    const minBudget = searchParams.get("minBudget");
    const maxBudget = searchParams.get("maxBudget");
    const minArea = searchParams.get("minArea");
    const maxArea = searchParams.get("maxArea");
    const q = searchParams.get("q");

    const properties = await prisma.property.findMany({
      where: {
        listingStatus: "ACTIVE",
        ...(verifiedOnly ? { verificationStatus: VerificationStatus.VERIFIED } : {}),
        ...(district ? { district: { name: { equals: district, mode: "insensitive" } } } : {}),
        ...(tehsil ? { tehsil: { name: { contains: tehsil, mode: "insensitive" } } } : {}),
        ...(category ? { mainCategory: category } : {}),
        ...(subCategory ? { subCategory: { equals: subCategory, mode: "insensitive" } } : {}),
        ...(transactionType ? { transactionType } : {}),
        ...(postedBy ? { postedByType: postedBy } : {}),
        ...(minBudget || maxBudget
          ? {
              priceInr: {
                ...(minBudget ? { gte: BigInt(minBudget) } : {}),
                ...(maxBudget ? { lte: BigInt(maxBudget) } : {}),
              },
            }
          : {}),
        ...(minArea || maxArea
          ? {
              areaValue: {
                ...(minArea ? { gte: Number(minArea) } : {}),
                ...(maxArea ? { lte: Number(maxArea) } : {}),
              },
            }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { fullAddress: { contains: q, mode: "insensitive" } },
                { listingCode: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        district: true,
        tehsil: true,
        locality: true,
        seller: { select: { id: true, fullName: true, kycStatus: true, role: true } },
        media: true,
        agriDetails: true,
        plotDetails: true,
        houseDetails: true,
        commercialDetails: true,
        industrialSpecial: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const serialized = properties.map((p) => ({
      ...p,
      priceInr: p.priceInr.toString(),
    }));

    return NextResponse.json({ properties: serialized });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sellerId,
      category,
      subCategory,
      transactionType,
      postedBy,
      state = "Rajasthan",
      district,
      tehsil,
      locality,
      title,
      description = "",
      priceInr,
      areaValue,
      areaUnit,
      specificFields = {},
    } = body;

    const stateRecord = await prisma.state.upsert({
      where: { name: state },
      update: {},
      create: { name: state, isActive: true },
    });

    const districtRecord = await prisma.district.upsert({
      where: { stateId_name: { stateId: stateRecord.id, name: district } },
      update: {},
      create: { stateId: stateRecord.id, name: district, isActive: true },
    });

    let tehsilId: string | undefined;
    if (tehsil) {
      const existingTehsil = await prisma.tehsil.findFirst({
        where: { districtId: districtRecord.id, name: { equals: tehsil, mode: "insensitive" } },
      });
      const tehsilRecord =
        existingTehsil ??
        (await prisma.tehsil.create({ data: { districtId: districtRecord.id, name: tehsil } }));
      tehsilId = tehsilRecord.id;
    }

    let resolvedSellerId = sellerId;
    if (!resolvedSellerId) {
      const defaultSeller = await prisma.user.findFirst();
      if (!defaultSeller) {
        return NextResponse.json({ error: "No user found. Run prisma seed first." }, { status: 400 });
      }
      resolvedSellerId = defaultSeller.id;
    }

    const codePrefix = district.slice(0, 3).toUpperCase();
    const listingCode = `SJP-${codePrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const slug = createPropertySlug(title, district, listingCode);

    const created = await prisma.property.create({
      data: {
        listingCode,
        sellerId: resolvedSellerId,
        title,
        slug,
        description,
        mainCategory: category as MainCategory,
        subCategory,
        transactionType: transactionType as TransactionType,
        postedByType: postedBy as PostedByType,
        priceInr: BigInt(priceInr),
        areaValue: Number(areaValue),
        areaUnit: areaUnit as AreaUnit,
        stateId: stateRecord.id,
        districtId: districtRecord.id,
        tehsilId,
        fullAddress: [locality, tehsil, district, state].filter(Boolean).join(", "),
        ...(category === "AGRICULTURAL"
          ? {
              agriDetails: {
                create: {
                  khasraNumber: specificFields.khasraNumber || null,
                  irrigationFacility: specificFields.irrigationFacility === "Yes",
                  waterSource: specificFields.waterSource || null,
                  roadConnectivity: specificFields.roadConnectivity || null,
                  landType: specificFields.landType || null,
                },
              },
            }
          : {}),
        ...(category === "LAND_PLOTS"
          ? {
              plotDetails: {
                create: {
                  lengthFt: specificFields.lengthFt ? Number(specificFields.lengthFt) : null,
                  widthFt: specificFields.widthFt ? Number(specificFields.widthFt) : null,
                  roadWidthFt: specificFields.roadWidthFt ? Number(specificFields.roadWidthFt) : null,
                  isCorner: specificFields.isCorner === "Corner",
                  facingDirection: specificFields.facingDirection || null,
                  pattaDetails: specificFields.pattaDetails || null,
                },
              },
            }
          : {}),
        ...(category === "RESIDENTIAL"
          ? {
              houseDetails: {
                create: {
                  bhk: specificFields.bhk || null,
                  bedrooms: specificFields.bedrooms ? Number(specificFields.bedrooms) : null,
                  bathrooms: specificFields.bathrooms ? Number(specificFields.bathrooms) : null,
                  floors: specificFields.floors ? Number(specificFields.floors) : null,
                  builtUpAreaSqft: specificFields.builtUpAreaSqft
                    ? Number(specificFields.builtUpAreaSqft)
                    : null,
                  furnishing: specificFields.furnishing || null,
                },
              },
            }
          : {}),
        ...(category === "COMMERCIAL"
          ? {
              commercialDetails: {
                create: {
                  shopArea: Number(areaValue),
                  frontWidthFt: specificFields.frontWidthFt
                    ? Number(specificFields.frontWidthFt)
                    : null,
                  roadWidthFt: specificFields.roadWidthFt ? Number(specificFields.roadWidthFt) : null,
                  floorNumber: specificFields.floorNumber || null,
                  parkingAvailable: specificFields.parkingAvailable === "Yes",
                  commercialHub: specificFields.commercialHub || null,
                },
              },
            }
          : {}),
        ...(category === "INDUSTRIAL" || category === "SPECIAL"
          ? {
              industrialSpecial: {
                create: {
                  totalArea: Number(areaValue),
                  constructionAreaSqft: specificFields.constructionAreaSqft
                    ? Number(specificFields.constructionAreaSqft)
                    : null,
                  electricityInfo: specificFields.electricityInfo || null,
                  roadConnectivity: specificFields.roadConnectivity || null,
                  documentsInfo: specificFields.documentsInfo || null,
                  otherFacilities: specificFields.otherFacilities || null,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json(
      { property: { ...created, priceInr: created.priceInr.toString() } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/properties error:", error);
    return NextResponse.json({ error: "Failed to create property listing" }, { status: 500 });
  }
}
