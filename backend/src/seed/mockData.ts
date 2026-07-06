// Single source of truth for the seed set. Both seedSql and seedMongo import
// THIS array so a Postgres Device and its MongoDB telemetry always share a
// loraId — the join key the simulator relies on.
import { loraIdForIndex, randomPointInBounds, randomBattery } from "./geoUtils";

// Spec req #9: ~50 defibrillators in the registry, some WITH LoRa and some
// WITHOUT. The first LORA_COUNT carry a LoRa unit (they transmit live location
// and appear on the map); the remainder are registered defibrillators with no
// LoRa (they exist in the registry but never broadcast a position).
export const DEVICE_COUNT = 50;
export const LORA_COUNT = 40;

const FIRST_NAMES = [
  "Noa", "Amir", "Yael", "Daniel", "Tamar", "Itai", "Maya", "Omer",
  "Shira", "Eitan", "Roni", "Lior", "Avigail", "Guy", "Hila", "Nadav",
];

export type RegistrantType = "defib_with_lora" | "defib_without_lora" | "lora_only";

export interface MockDevice {
  hasLora: boolean;
  loraId: string | null;
  deviceType: string;
  registrantType: RegistrantType;
  ownerFirstName: string;
  ownerMobile: string;
  lat: number;
  lng: number;
  batteryLevel: number;
}

export function buildMockDevices(): MockDevice[] {
  const devices: MockDevice[] = [];
  for (let i = 0; i < DEVICE_COUNT; i++) {
    const { lat, lng } = randomPointInBounds();
    const hasLora = i < LORA_COUNT;
    // Every 5th LoRa node is a relay-only "gateway" (a LoRa carrier without a
    // defibrillator); the rest are defibrillators. Non-LoRa entries are plain
    // defibrillators with no radio.
    const isGateway = hasLora && i % 5 === 0;
    const deviceType = hasLora ? (isGateway ? "gateway" : "defibrillator") : "defibrillator";
    const registrantType: RegistrantType = !hasLora
      ? "defib_without_lora"
      : isGateway
      ? "lora_only"
      : "defib_with_lora";

    devices.push({
      hasLora,
      loraId: hasLora ? loraIdForIndex(i) : null,
      deviceType,
      registrantType,
      ownerFirstName: FIRST_NAMES[i % FIRST_NAMES.length],
      ownerMobile: `05${(10000000 + i).toString().slice(0, 8)}`,
      lat,
      lng,
      batteryLevel: randomBattery(),
    });
  }
  return devices;
}
