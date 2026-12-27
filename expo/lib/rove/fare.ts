// How a ride is priced. Pure, so it can be tested without the app.
export type RideTypeId = "rove" | "xl" | "green";

export type RideType = {
  id: RideTypeId;
  name: string;
  seats: number;
  note: string;
  multiplier: number;
  /** Minutes until a car of this kind reaches the pickup. */
  pickupMinutes: number;
};

export const RIDE_TYPES: RideType[] = [
  { id: "rove", name: "Rove", seats: 4, note: "Everyday rides", multiplier: 1, pickupMinutes: 3 },
  { id: "xl", name: "Rove XL", seats: 6, note: "Room for six", multiplier: 1.6, pickupMinutes: 6 },
  { id: "green", name: "Rove Green", seats: 4, note: "Electric cars", multiplier: 1.1, pickupMinutes: 5 },
];

export const BASE_FARE = 2.5;
export const PER_KM = 1.35;
export const PER_MINUTE = 0.3;
export const MINIMUM_FARE = 6;

export function rideType(id: RideTypeId): RideType {
  return RIDE_TYPES.find((r) => r.id === id) ?? RIDE_TYPES[0];
}

/** Fare for a trip of `km` taking `minutes`, to the cent, never under the minimum. */
export function estimateFare(km: number, minutes: number, type: RideTypeId): number {
  const raw = (BASE_FARE + PER_KM * km + PER_MINUTE * minutes) * rideType(type).multiplier;
  return Math.round(Math.max(MINIMUM_FARE, raw) * 100) / 100;
}

export function money(value: number): string {
  return `$${value.toFixed(2)}`;
}
