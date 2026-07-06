// ============================================================================
// MongoDB model (the DOCUMENT / GEOSPATIAL half of the polyglot design).
//
// WHY MONGO FOR THIS DATA: telemetry is high-churn (position + battery update
// frequently) and the core query is geospatial — "find every device within
// 500m of this incident". MongoDB's 2dsphere index answers that natively and
// cheaply. Modelling this in Postgres would mean either PostGIS (heavier
// setup) or slow full-table haversine scans.
//
// NOTE: GeoJSON stores coordinates as [longitude, latitude] — lng FIRST. This
// is the single most common bug source in geo code; the seed script and the
// simulator both honour this ordering deliberately.
// ============================================================================
import mongoose, { Schema, InferSchemaType } from "mongoose";

const deviceTelemetrySchema = new Schema({
  // Application-level join key back to Postgres Device.loraId.
  loraId: { type: String, required: true, unique: true, index: true },
  deviceType: { type: String, default: "defibrillator" },
  location: {
    type: { type: String, enum: ["Point"], default: "Point", required: true },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  batteryLevel: { type: Number, required: true, min: 0, max: 100 },
  lastSeenAt: { type: Date, default: () => new Date() },
});

// The index that makes the whole simulator fast.
deviceTelemetrySchema.index({ location: "2dsphere" });

export type DeviceTelemetry = InferSchemaType<typeof deviceTelemetrySchema>;

export const DeviceTelemetryModel = mongoose.model(
  "DeviceTelemetry",
  deviceTelemetrySchema
);
