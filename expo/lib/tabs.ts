import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

// The one list both tab layouts map over.
export const TABS: AppTab[] = [
  { name: "index", title: "Ride", sf: { default: "car", selected: "car.fill" }, md: "directions_car", web: "directions_car" },
  { name: "activity", title: "Activity", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" },
  { name: "drive", title: "Drive", sf: { default: "steeringwheel", selected: "steeringwheel" }, md: "local_taxi", web: "local_taxi" },
];
