import { Request, Response } from "express";
import { runSosSimulation } from "./simulator.service";

export async function triggerSos(req: Request, res: Response) {
  const { lat, lng } = req.body ?? {};
  if (typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ error: "lat and lng (numbers) are required." });
  }
  try {
    const result = await runSosSimulation({ lat, lng });
    return res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Simulation failed.";
    return res.status(500).json({ error: message });
  }
}
