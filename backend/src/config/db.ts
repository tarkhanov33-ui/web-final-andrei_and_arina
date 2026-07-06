// Two database clients, one per store. Kept in a single module so startup can
// wire both up and so the rest of the app imports a single shared instance
// (avoids exhausting connection pools by re-instantiating PrismaClient).
import { PrismaClient } from "@prisma/client";
import mongoose from "mongoose";
import { env } from "./env";

export const prisma = new PrismaClient();

export async function connectMongo(): Promise<void> {
  await mongoose.connect(env.mongoUrl);
  console.log("✅ MongoDB connected");
}

export async function disconnectAll(): Promise<void> {
  await prisma.$disconnect();
  await mongoose.disconnect();
}
