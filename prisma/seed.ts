import {
  PrismaClient,
  MainCategory,
  TransactionType,
  AreaUnit,
  PostedByType,
  VerificationStatus,
  UserRole,
  KycStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const rajasthan = await prisma.state.upsert({
    where: { name: "Rajasthan" },
    update: {},
    create: { name: "Rajasthan", code: "RJ", isActive: true },
  });

  const districtsData = [
    {
      name: "Nagaur",
      tehsils: ["Nagaur", "Merta", "Makrana", "Didwana", "Kuchaman City", "Degana", "Jayal"],
    },
    {
      name: "Jodhpur",
      tehsils: ["Jodhpur", "Osian", "Bilara", "Phalodi", "Shergarh", "Bhopalgarh", "Luni"],
    },
    {
      name: "Jaipur",
      tehsils: ["Jaipur", "Sanganer", "Amer", "Chomu", "Kotputli", "Phulera", "Bassi"],
    },
  ];

  const districtMap: Record<string, string> = {};
  const tehsilMap: Record<string, string> = {};

  for (const d of districtsData) {
    const dist = await prisma.district.upsert({
      where: { stateId_name: { stateId: rajasthan.id, name: d.name } },
      update: {},
      create: { stateId: rajasthan.id, name: d.name, isActive: true },
    });
    districtMap[d.name] = dist.id;

    for (const tName of d.tehsils) {
      const existingTehsil = await prisma.tehsil.findFirst({
        where: { districtId: dist.id, name: tName },
      });
      const tehsil =
        existingTehsil ??
        (await prisma.tehsil.create({
          data: { districtId: dist.id, name: tName },
        }));
      tehsilMap[`${d.name}:${tName}`] = tehsil.id;
    }
  }

  const seller = await prisma.user.upsert({
    where: { phone: "9829000001" },
    update: {},
    create: {
      fullName: "Rajendra Singh Rathore",
      phone: "9829000001",
      email: "seller@sjproperties.in",
      passwordHash: "hashed_demo_password",
      role: UserRole.SELLER,
      kycStatus: KycStatus.VERIFIED,
    },
  });

  const buyer = await prisma.user.upsert({
    where: { phone: "9829000002" },
    update: {},
    create: {
      fullName: "Mahesh Sharma",
      phone: "9829000002",
      email: "buyer@sjproperties.in",
      passwordHash: "hashed_demo_password",
      role: UserRole.BUYER,
      kycStatus: KycStatus.VERIFIED,
    },
  });

  await prisma.property.upsert({
    where: { listingCode: "SJP-NAG-101" },
    update: {},
    create: {
      listingCode: "SJP-NAG-101",
      sellerId: seller.id,
      title: "25 Bigha Fertile Irrigated Agricultural Land near Merta Road",
      slug: "25-bigha-irrigated-agricultural-land-merta-nagaur-sjp-nag-101",
      description:
        "Clear Jamabandi title agricultural land with 2 active tube wells, sweet water, and direct 60 ft damar road touch near Merta Road.",
      mainCategory: MainCategory.AGRICULTURAL,
      subCategory: "Irrigated Land",
      transactionType: TransactionType.SALE,
      postedByType: PostedByType.OWNER,
      priceInr: BigInt(6250000),
      areaValue: 25,
      areaUnit: AreaUnit.BIGHA,
      stateId: rajasthan.id,
      districtId: districtMap["Nagaur"],
      tehsilId: tehsilMap["Nagaur:Merta"],
      fullAddress: "Merta Road Highway Bypass, Tehsil Merta, Nagaur",
      verificationStatus: VerificationStatus.VERIFIED,
      agriDetails: {
        create: {
          khasraNumber: "142/3, 143/1",
          irrigationFacility: true,
          waterSource: "2 Borewells (Sweet Water)",
          roadConnectivity: "60 ft State Highway Touch",
          landType: "Alluvial Loam",
        },
      },
    },
  });

  await prisma.property.upsert({
    where: { listingCode: "SJP-JOD-202" },
    update: {},
    create: {
      listingCode: "SJP-JOD-202",
      sellerId: seller.id,
      title: "300 Gaj East-Facing JDA Approved Corner Residential Plot",
      slug: "300-gaj-east-facing-corner-residential-plot-jodhpur-sjp-jod-202",
      description:
        "Prime corner plot in Pal Road extension with JDA Patta, 40 ft & 30 ft wide roads, ready for immediate registry.",
      mainCategory: MainCategory.LAND_PLOTS,
      subCategory: "Corner Plot",
      transactionType: TransactionType.SALE,
      postedByType: PostedByType.DEALER,
      priceInr: BigInt(9500000),
      areaValue: 300,
      areaUnit: AreaUnit.GAJ,
      stateId: rajasthan.id,
      districtId: districtMap["Jodhpur"],
      tehsilId: tehsilMap["Jodhpur:Jodhpur"],
      fullAddress: "Pal Road Extension, Jodhpur",
      verificationStatus: VerificationStatus.VERIFIED,
      plotDetails: {
        create: {
          lengthFt: 60,
          widthFt: 45,
          roadWidthFt: 40,
          isCorner: true,
          facingDirection: "East",
          pattaDetails: "JDA Approved Patta & Registry",
        },
      },
    },
  });

  await prisma.property.upsert({
    where: { listingCode: "SJP-JAI-303" },
    update: {},
    create: {
      listingCode: "SJP-JAI-303",
      sellerId: seller.id,
      title: "Main Tonk Road Commercial Showroom Space for Lease",
      slug: "main-tonk-road-commercial-showroom-sanganer-jaipur-sjp-jai-303",
      description:
        "High-visibility ground floor glass-front showroom on Main Tonk Road, Sanganer, ideal for banks, retail brands, or clinics.",
      mainCategory: MainCategory.COMMERCIAL,
      subCategory: "Showroom",
      transactionType: TransactionType.LEASE,
      postedByType: PostedByType.BUILDER,
      priceInr: BigInt(185000),
      areaValue: 2400,
      areaUnit: AreaUnit.SQFT,
      stateId: rajasthan.id,
      districtId: districtMap["Jaipur"],
      tehsilId: tehsilMap["Jaipur:Sanganer"],
      fullAddress: "Main Tonk Road, Sanganer, Jaipur",
      verificationStatus: VerificationStatus.VERIFIED,
      commercialDetails: {
        create: {
          shopArea: 2400,
          frontWidthFt: 40,
          roadWidthFt: 100,
          floorNumber: "Ground Floor",
          parkingAvailable: true,
          commercialHub: "Tonk Road Commercial Corridor",
        },
      },
    },
  });

  await prisma.buyerRequirement.create({
    data: {
      buyerId: buyer.id,
      districtName: "Nagaur",
      tehsilName: "Nagaur",
      mainCategory: MainCategory.AGRICULTURAL,
      subCategory: "Agricultural Land",
      transactionType: TransactionType.SALE,
      areaValue: 20,
      areaUnit: AreaUnit.BIGHA,
      maxBudgetInr: BigInt(5000000),
      notes: "Looking for clear title road-touch agricultural land near Nagaur or Mundwa.",
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
