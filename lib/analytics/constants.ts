export const SEAT_CAPACITY = 120;
export const BUSINESS_SEAT_RATIO = 0.15;
export const AVG_BUSINESS_FARE_USD = 450;
export const AVG_ECONOMY_FARE_USD = 180;
export const FUEL_BURN_LITRES_PER_KM = 2.8;
export const RESERVE_LITRES = 1500;

export function estimateRask(
  businessPax: number,
  economyPax: number,
  distanceKm: number
): number {
  if (!distanceKm || distanceKm <= 0) return 0;
  const revenue =
    businessPax * AVG_BUSINESS_FARE_USD + economyPax * AVG_ECONOMY_FARE_USD;
  const ask = SEAT_CAPACITY * distanceKm;
  return ask > 0 ? revenue / ask : 0;
}

export function optimumFuelLitres(distanceKm: number): number {
  if (!distanceKm || distanceKm <= 0) return RESERVE_LITRES;
  return distanceKm * FUEL_BURN_LITRES_PER_KM + RESERVE_LITRES;
}

export function fuelVariancePercent(actual: number, optimum: number): number {
  if (optimum <= 0) return 0;
  return ((actual - optimum) / optimum) * 100;
}

/**
 * Actual fuel burned for the sector: departure fuel-on-board (block fuel) minus
 * fuel remaining at block-in. Callers pass block fuel when available, otherwise
 * uplift as a fallback.
 */
export function fuelBurnLitres(departureFobLitres: number, remainingLitres: number): number {
  return Math.max(0, departureFobLitres - remainingLitres);
}

/** True fuel efficiency in litres burned per kilometre flown. */
export function fuelEfficiencyPerKm(burnedLitres: number, distanceKm: number): number {
  if (!distanceKm || distanceKm <= 0) return 0;
  return burnedLitres / distanceKm;
}
