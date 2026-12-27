import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { type Job, OFFERS, PLACES, type Place, sampleJobs, sampleTrips, startOfDay, type Trip, place } from "./data";
import { estimateFare, type RideTypeId } from "./fare";

export type ActiveTrip = { id: string; placeId: string; rideType: RideTypeId; fare: number; requestedAt: number; driverIndex: number };
export type ActiveJob = Omit<Job, "at"> & { stage: "offer" | "toPickup" | "onTrip"; minutesAway: number };

type State = {
  history: Trip[];
  active: ActiveTrip | null;
  lastRideType: RideTypeId;
  online: boolean;
  jobs: Job[];
  job: ActiveJob | null;
  offerCount: number;
};

const KEY = "rove.state.v1";
const now = Date.now();

let state: State = {
  history: sampleTrips(now),
  active: null,
  lastRideType: "rove",
  online: false,
  jobs: sampleJobs(now),
  job: null,
  offerCount: 0,
};

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  notify();
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (!saved) return;
    state = { ...state, ...(JSON.parse(saved) as Partial<State>) };
    notify();
  })
  .catch(() => {});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Reads one field of the app's state; select a stored value, never a new object. */
export function useRove<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(state),
  );
}

const id = () => `${Date.now().toString(36)}${Math.round(Math.random() * 1e6).toString(36)}`;

export function requestRide(placeId: string, rideType: RideTypeId) {
  const p = place(placeId);
  set({
    lastRideType: rideType,
    active: {
      id: id(),
      placeId,
      rideType,
      fare: estimateFare(p.km, p.minutes, rideType),
      requestedAt: Date.now(),
      driverIndex: state.history.length % 4,
    },
  });
}

/** Cancels the ride and hands it back, so Undo can restore it. */
export function cancelRide(): ActiveTrip | null {
  const was = state.active;
  set({ active: null });
  return was;
}

export function restoreRide(trip: ActiveTrip) {
  set({ active: trip });
}

export function finishRide(driver: string, rating: number, tip: number) {
  const a = state.active;
  if (!a) return;
  const trip: Trip = { id: a.id, placeId: a.placeId, rideType: a.rideType, fare: a.fare, tip, rating, at: Date.now(), driver };
  set({ active: null, history: [trip, ...state.history] });
}

export function clearExamples() {
  set({ history: state.history.filter((t) => !t.example), jobs: state.jobs.filter((j) => !j.example) });
}

/** Places in the order they were last ridden to, then the rest. */
export function recentPlaces(history: Trip[]): Place[] {
  const seen = new Set<string>();
  const out: Place[] = [];
  for (const t of history) {
    if (seen.has(t.placeId)) continue;
    seen.add(t.placeId);
    out.push(place(t.placeId));
  }
  for (const p of PLACES) if (!seen.has(p.id)) out.push(p);
  return out.filter((p) => !p.saved);
}

export function setOnline(online: boolean) {
  set({ online, job: online ? state.job : null });
}

export function offerJob() {
  if (!state.online || state.job) return;
  const o = OFFERS[state.offerCount % OFFERS.length];
  set({ job: { ...o, id: id(), stage: "offer", minutesAway: 2 + (state.offerCount % 3) }, offerCount: state.offerCount + 1 });
}

export function declineJob() {
  set({ job: null });
}

export function advanceJob() {
  const j = state.job;
  if (!j) return;
  if (j.stage === "offer") set({ job: { ...j, stage: "toPickup" } });
  else if (j.stage === "toPickup") set({ job: { ...j, stage: "onTrip" } });
  else set({ job: null, jobs: [{ id: j.id, pickup: j.pickup, drop: j.drop, fare: j.fare, km: j.km, at: Date.now() }, ...state.jobs] });
}

export function todaysJobs(jobs: Job[]): Job[] {
  const day = startOfDay(Date.now());
  return jobs.filter((j) => j.at >= day);
}
