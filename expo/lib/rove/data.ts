import type { SFSymbol } from "expo-symbols";

import type { RideTypeId } from "./fare";

export type Place = { id: string; name: string; address: string; km: number; minutes: number; symbol: SFSymbol; saved?: "Home" | "Work" };

export const PICKUP_NAME = "Calder Street";

export const PLACES: Place[] = [
  { id: "home", name: "Home", address: "24 Linden Row", km: 5.1, minutes: 12, symbol: "house.fill", saved: "Home" },
  { id: "work", name: "Work", address: "Harbour Exchange, Quay Road", km: 7.4, minutes: 18, symbol: "briefcase.fill", saved: "Work" },
  { id: "station", name: "Union Station", address: "1 Station Square", km: 6.2, minutes: 14, symbol: "tram.fill" },
  { id: "airport", name: "Northgate Airport", address: "Departures, Terminal 2", km: 14, minutes: 26, symbol: "airplane" },
  { id: "market", name: "Mercado Hall", address: "88 Tanner Lane", km: 3.4, minutes: 9, symbol: "fork.knife" },
  { id: "hospital", name: "St Clare Hospital", address: "Main entrance, Abbey Road", km: 8.8, minutes: 19, symbol: "cross.case.fill" },
  { id: "park", name: "Riverside Park", address: "East Gate, Embankment", km: 4.6, minutes: 11, symbol: "tree.fill" },
  { id: "cafe", name: "Tilde Coffee", address: "12 Ropewalk", km: 2.2, minutes: 6, symbol: "cup.and.saucer.fill" },
];

export function place(id: string): Place {
  return PLACES.find((p) => p.id === id) ?? PLACES[2];
}

export type Driver = { name: string; rating: string; car: string; plate: string };

export const DRIVERS: Driver[] = [
  { name: "Amara Okafor", rating: "4.9", car: "Silver Toyota Prius", plate: "KJ21 RVE" },
  { name: "Luis Moreno", rating: "4.8", car: "White Kia Niro", plate: "LD70 PXA" },
  { name: "Priya Shah", rating: "5.0", car: "Blue Tesla Model 3", plate: "EV22 HMK" },
  { name: "Tomasz Kowal", rating: "4.7", car: "Grey Skoda Octavia", plate: "BN19 TZO" },
];

export type Trip = {
  id: string;
  placeId: string;
  rideType: RideTypeId;
  fare: number;
  tip: number;
  rating: number;
  at: number;
  driver: string;
  example?: boolean;
};

export type Job = { id: string; pickup: string; drop: string; fare: number; km: number; at: number; example?: boolean };

const HOUR = 3600_000;
const DAY = 24 * HOUR;

export function sampleTrips(now: number): Trip[] {
  const rows: [string, RideTypeId, number, number, number, number, number][] = [
    ["station", "rove", 15.07, 2, 5, 1 * DAY + 3 * HOUR, 0],
    ["work", "rove", 17.89, 0, 5, 2 * DAY + 9 * HOUR, 1],
    ["market", "green", 10.77, 1, 4, 4 * DAY + 2 * HOUR, 2],
    ["home", "rove", 12.99, 2, 5, 4 * DAY, 3],
    ["airport", "xl", 46.72, 5, 5, 9 * DAY + 14 * HOUR, 0],
    ["cafe", "rove", 7.27, 0, 4, 12 * DAY + 5 * HOUR, 1],
    ["park", "green", 13.21, 1, 5, 16 * DAY + 1 * HOUR, 2],
    ["hospital", "rove", 20.08, 0, 5, 20 * DAY + 7 * HOUR, 3],
  ];
  return rows.map(([placeId, rideType, fare, tip, rating, ago, d], i) => ({
    id: `example-${i}`,
    placeId,
    rideType,
    fare,
    tip,
    rating,
    at: now - ago,
    driver: DRIVERS[d].name,
    example: true,
  }));
}

export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function sampleJobs(now: number): Job[] {
  const day = startOfDay(now);
  const rows: [string, string, number, number, number][] = [
    ["Ropewalk", "Union Station", 13.4, 5.2, 0.6 * HOUR],
    ["Quay Road", "Mercado Hall", 9.85, 3.1, 1.5 * HOUR],
    ["Abbey Road", "Northgate Airport", 38.6, 13.6, 2.7 * HOUR],
    ["Linden Row", "Riverside Park", 11.2, 4.4, 4.1 * HOUR],
  ];
  // Kept inside today even just after midnight.
  return rows.map(([pickup, drop, fare, km, ago], i) => ({
    id: `example-job-${i}`,
    pickup,
    drop,
    fare,
    km,
    at: Math.max(day + (rows.length - i) * 60_000, now - ago),
    example: true,
  }));
}

export const OFFERS: Omit<Job, "id" | "at">[] = [
  { pickup: "Calder Street", drop: "Union Station", fare: 14.3, km: 6.2 },
  { pickup: "Tanner Lane", drop: "Harbour Exchange", fare: 11.75, km: 4.8 },
  { pickup: "Station Square", drop: "St Clare Hospital", fare: 16.9, km: 7.1 },
  { pickup: "Embankment", drop: "Northgate Airport", fare: 36.4, km: 12.9 },
];
