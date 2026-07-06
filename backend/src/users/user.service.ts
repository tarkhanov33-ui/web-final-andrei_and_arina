import { prisma } from "../config/db";
import { CreateUserInput } from "./user.types";

export async function createUser(input: CreateUserInput) {
  const { firstName, lastName, mobilePhone, loraId, registrantType } = input;

  // A volunteer is created first; if they supplied a LoRa ID, we link/create
  // the matching Device row in the same logical operation.
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        firstName,
        lastName,
        mobilePhone,
        // Fall back to the schema default if the client didn't send a category.
        ...(registrantType ? { registrantType } : {}),
      },
    });

    if (loraId) {
      // Upsert so re-registering a known device re-points it to the new owner
      // instead of throwing on the unique constraint.
      await tx.device.upsert({
        where: { loraId },
        update: { ownerId: user.id },
        create: { loraId, ownerId: user.id },
      });
    }

    return user;
  });
}

// ADMIN registry: newest first, with each user's linked devices.
export async function listRegistrations() {
  return prisma.user.findMany({
    where: { isAdmin: false },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      mobilePhone: true,
      registrantType: true,
      createdAt: true,
      devices: { select: { loraId: true, deviceType: true } },
    },
  });
}

export async function deleteRegistration(id: string) {
  // Remove the user's devices first to satisfy the foreign key, then the user.
  await prisma.device.deleteMany({ where: { ownerId: id } });
  await prisma.user.delete({ where: { id } });
}
