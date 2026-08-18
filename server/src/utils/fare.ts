interface FareInput {
  baseFare: number;
  perKmRate: number;
  distanceKm: number;
  discountType?: "PERCENT" | "FLAT" | null;
  discountValue?: number | null;
}

export function estimateFare({ baseFare, perKmRate, distanceKm, discountType, discountValue }: FareInput): number {
  const raw = baseFare + perKmRate * distanceKm;

  let discounted = raw;
  if (discountType === "PERCENT" && discountValue) {
    discounted = raw * (1 - discountValue / 100);
  } else if (discountType === "FLAT" && discountValue) {
    discounted = raw - discountValue;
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
