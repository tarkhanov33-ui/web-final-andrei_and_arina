// Seeds the RELATIONAL store: one admin operator + the owners/devices.
import bcrypt from "bcryptjs";
import { prisma, disconnectAll } from "../config/db";
import { buildMockDevices } from "./mockData";

async function main() {
  console.log("🌱 Seeding PostgreSQL...");

  // Clean slate so re-running the seed is idempotent.
  await prisma.device.deleteMany();
  await prisma.user.deleteMany();

  // The admin operator used to log into the dashboard: micha / 1234.
  const passwordHash = await bcrypt.hash("1234", 10);
  await prisma.user.create({
    data: {
      firstName: "Micha",
      lastName: "Operator",
      mobilePhone: "050-0000000",
      username: "micha",
      passwordHash,
      isAdmin: true,
    },
  });

  // Volunteers + their devices. Non-LoRa registrants get NO Device row (they
  // have no radio to register), which is exactly the "defibrillator without
  // LoRa" case from the spec.
  const mock = buildMockDevices();
  let loraCount = 0;
  for (const d of mock) {
    const owner = await prisma.user.create({
      data: {
        firstName: d.ownerFirstName,
        mobilePhone: d.ownerMobile,
        registrantType: d.registrantType,
      },
    });
    if (d.hasLora && d.loraId) {
      await prisma.device.create({
        data: { loraId: d.loraId, deviceType: d.deviceType, ownerId: owner.id },
      });
      loraCount++;
    }
  }

  console.log(
    `✅ Seeded 1 admin + ${mock.length} registrants (${loraCount} with LoRa, ${
      mock.length - loraCount
    } without) into Postgres.`
  );
}

main()
  .catch((err) => {
    console.error("SQL seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectAll();
  });
