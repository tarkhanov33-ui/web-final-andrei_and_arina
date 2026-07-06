import { Request, Response } from "express";
import { SiteContentModel } from "../models/SiteContent";
import { DEFAULT_CONTENT } from "./content.defaults";

// PUBLIC: return the full content map (DB values overlaid on defaults), so the
// landing page always has text even for keys the admin never touched.
export async function getContent(_req: Request, res: Response) {
  const docs = await SiteContentModel.find().lean();
  const map: Record<string, string> = { ...DEFAULT_CONTENT };
  for (const doc of docs) {
    map[doc.key] = doc.value;
  }
  return res.json({ content: map });
}

// ADMIN: upsert one or many content keys. Body: { content: { key: value, ... } }.
export async function updateContent(req: Request, res: Response) {
  const incoming = req.body?.content;
  if (!incoming || typeof incoming !== "object") {
    return res.status(400).json({ error: "Body must be { content: { key: value } }." });
  }
  const entries = Object.entries(incoming as Record<string, string>);
  await Promise.all(
    entries.map(([key, value]) =>
      SiteContentModel.updateOne(
        { key },
        { $set: { value: String(value), updatedAt: new Date() } },
        { upsert: true }
      )
    )
  );
  return res.json({ ok: true, updated: entries.length });
}
