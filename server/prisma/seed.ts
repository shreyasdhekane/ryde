import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.vehicle.upsert({
    where: { type: "STANDARD" },
    update: {},
    create: { type: "STANDARD", label: "Standard", baseFare: 2.5, perKmRate: 1.1, capacity: 4 },
  });
  await prisma.vehicle.upsert({
    where: { type: "PREMIUM" },
    update: {},
    create: { type: "PREMIUM", label: "Premium", baseFare: 4.0, perKmRate: 1.8, capacity: 4 },
  });
  await prisma.vehicle.upsert({
    where: { type: "ACCESSIBLE" },
    update: {},
    create: { type: "ACCESSIBLE", label: "Accessible", baseFare: 2.5, perKmRate: 1.1, capacity: 4 },
  });

  await prisma.promoCode.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      discountType: "PERCENT",
      value: 20,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
    },
  });

  const drivers = [
    { name: "Daniel Austin", photoUrl: "https://i.pravatar.cc/150?img=12", rating: 4.9, car: "Toyota Camry · Silver", plate: "RYD-1042" },
    { name: "Maria Chen", photoUrl: "https://i.pravatar.cc/150?img=32", rating: 4.8, car: "Honda Civic · Black", plate: "RYD-2231" },
    { name: "Josh Kade", photoUrl: "https://i.pravatar.cc/150?img=51", rating: 4.7, car: "Hyundai Elantra · White", plate: "RYD-0987" },
  ];

  for (const driver of drivers) {
    const existing = await prisma.simulatedDriver.findFirst({ where: { plate: driver.plate } });
    if (!existing) await prisma.simulatedDriver.create({ data: driver });
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
