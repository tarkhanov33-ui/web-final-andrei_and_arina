// Shared geo helpers used by BOTH seed scripts so the SQL and Mongo data land
// in the exact same coordinate space (Ramat Gan / Givatayim). The frontend's
// mock-incident generator uses these same bounds — keep all three in sync.
export const RAMAT_GAN_BOUNDS = {
  minLat: 32.065,
  maxLat: 32.085,
  minLng: 34.8,
  maxLng: 34.83,
};

export function randomPointInBounds(): { lat: number; lng: number } {
  const lat =
    RAMAT_GAN_BOUNDS.minLat +
    Math.random() * (RAMAT_GAN_BOUNDS.maxLat - RAMAT_GAN_BOUNDS.minLat);
  const lng =
    RAMAT_GAN_BOUNDS.minLng +
    Math.random() * (RAMAT_GAN_BOUNDS.maxLng - RAMAT_GAN_BOUNDS.minLng);
  return { lat, lng };
}

// Deterministic-ish LoRa IDs: LORA-1000, LORA-1001, ... so SQL and Mongo agree.
export function loraIdForIndex(i: number): string {
  return `LORA-${1000 + i}`;
}

export function randomBattery(): number {
  return Math.round(40 + Math.random() * 60); // 40–100%
}
