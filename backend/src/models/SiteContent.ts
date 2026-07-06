// ============================================================================
// Editable marketing content (spec req #12: the admin edits the site's
// marketing pages — call-to-participate, buy, maintenance, registration).
//
// WHY MONGO (not Postgres) FOR THIS: it's a tiny, schemaless key/value bag of
// text blocks that changes rarely and has no relational structure. A single
// document per content key keyed by a string is the simplest possible model,
// and it keeps editable copy out of the relational system of record.
// ============================================================================
import mongoose, { Schema, InferSchemaType } from "mongoose";

const siteContentSchema = new Schema({
  // Stable identifier the frontend looks up, e.g. "callToParticipate_title".
  key: { type: String, required: true, unique: true, index: true },
  value: { type: String, required: true },
  updatedAt: { type: Date, default: () => new Date() },
});

export type SiteContent = InferSchemaType<typeof siteContentSchema>;

export const SiteContentModel = mongoose.model("SiteContent", siteContentSchema);
