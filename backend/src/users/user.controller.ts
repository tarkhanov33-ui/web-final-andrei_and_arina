import { Request, Response } from "express";
import { createUser, listRegistrations, deleteRegistration } from "./user.service";

export async function register(req: Request, res: Response) {
  const { firstName, lastName, mobilePhone, loraId, registrantType } = req.body ?? {};
  if (!firstName || !mobilePhone) {
    return res.status(400).json({ error: "firstName and mobilePhone are required." });
  }
  try {
    const user = await createUser({ firstName, lastName, mobilePhone, loraId, registrantType });
    return res.status(201).json({ user });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return res.status(500).json({ error: message });
  }
}

// ADMIN: list all registered volunteers for the registry-management screen.
export async function listUsers(_req: Request, res: Response) {
  const users = await listRegistrations();
  return res.json({ users });
}

// ADMIN: remove a registration from the registry.
export async function removeUser(req: Request, res: Response) {
  const { id } = req.params;
  try {
    await deleteRegistration(id);
    return res.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed.";
    return res.status(500).json({ error: message });
  }
}
