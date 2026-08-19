interface FareInput {
  baseFare: number;
  perKmRate: number;
  distanceKm: number;
  discountType?: "PERCENT" | "FLAT" | null;
  discountValue?: number | null;
  shared?: boolean;
}

// Sharing a ride trades a small wait for a lower fare, same tradeoff real
// carpool options make — we don't simulate multi-rider matching, just the discount.
const SHARED_RIDE_DISCOUNT = 0.2;

export function estimateFare({ baseFare, perKmRate, distanceKm, discountType, discountValue, shared }: FareInput): number {
  const raw = baseFare + perKmRate * distanceKm;

  let discounted = raw;
  if (discountType === "PERCENT" && discountValue) {
    discounted = raw * (1 - discountValue / 100);
  } else if (discountType === "FLAT" && discountValue) {
    discounted = raw - discountValue;
  }

  if (shared) {
    discounted *= 1 - SHARED_RIDE_DISCOUNT;
  }

  return Math.max(Math.round(discounted * 100) / 100, baseFare * 0.5);
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}
