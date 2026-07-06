// Seeds the TELEMETRY store: geospatial position + battery per LoRa device,
// keyed by the same loraIds seedSql used. Also seeds the default marketing
// content. Ensures the 2dsphere index exists.
import mongoose from "mongoose";
import { env } from "../config/env";
import { DeviceTelemetryModel } from "../models/DeviceTelemetry";
import { SiteContentModel } from "../models/SiteContent";
import { DEFAULT_CONTENT } from "../content/content.defaults";
import { buildMockDevices } from "./mockData";

async function main() {
  console.log("🌱 Seeding MongoDB...");
  await mongoose.connect(env.mongoUrl);

  // --- Telemetry (only LoRa-equipped devices transmit a position) -----------
  await DeviceTelemetryModel.deleteMany({});
  const mock = buildMockDevices().filter((d) => d.hasLora && d.loraId);
  await DeviceTelemetryModel.insertMany(
    mock.map((d) => ({
      loraId: d.loraId,
      deviceType: d.deviceType,
      // GeoJSON: [lng, lat] — longitude first. Matches the model + simulator.
      location: { type: "Point", coordinates: [d.lng, d.lat] },
      batteryLevel: d.batteryLevel,
      lastSeenAt: new Date(Date.now() - Math.random() * 30 * 60000), // within last 30 min
    }))
  );
  await DeviceTelemetryModel.syncIndexes();
  console.log(`✅ Seeded ${mock.length} LoRa telemetry documents into MongoDB.`);

  // --- Default marketing content (spec req #12) ------------------------------
  await SiteContentModel.deleteMany({});
  await SiteContentModel.insertMany(
    Object.entries(DEFAULT_CONTENT).map(([key, value]) => ({ key, value }))
  );
  console.log(`✅ Seeded ${Object.keys(DEFAULT_CONTENT).length} content blocks into MongoDB.`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Mongo seed failed:", err);
  process.exit(1);
});
