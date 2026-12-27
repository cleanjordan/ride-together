import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useNow } from "@/components/native";
import { ActionButton } from "@/components/rove/ActionButton";
import { CityMap } from "@/components/rove/CityMap";
import { RatingInput } from "@/components/ui/RatingInput";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { DRIVERS, type Driver, PICKUP_NAME, place } from "@/lib/rove/data";
import { money, rideType } from "@/lib/rove/fare";
import { APPROACH, tripPath } from "@/lib/rove/route";
import { cancelRide, finishRide, restoreRide, useRove } from "@/lib/rove/store";
import { ARRIVE_MS, minutesLeft, phaseAt, RIDE_MS } from "@/lib/rove/trip";
import { depth, radius, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const TIPS = [0, 1, 2, 5];

const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));

function DriverRow({ driver }: { driver: Driver }) {
  const initials = driver.name
    .split(" ")
    .map((w) => w[0])
    .join("");
  return (
    <View accessible accessibilityLabel={`${driver.name}, rated ${driver.rating}, ${driver.car}, plate ${driver.plate}`} className="flex-row items-center gap-item">
      <View className="h-[48px] w-[48px] items-center justify-center rounded-full bg-secondary">
        <Text className="text-[17px] font-semibold text-foreground">{initials}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-[17px] font-semibold text-foreground" numberOfLines={1}>
          {driver.name}
        </Text>
        <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
          {driver.car}
        </Text>
      </View>
      <View className="rounded-control bg-primary px-item py-stack">
        <Text className="text-[15px] font-bold text-primary-foreground" style={{ fontFamily: "monospace", letterSpacing: 0.5 }}>
          {driver.plate}
        </Text>
      </View>
    </View>
  );
}

export default function TripScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useAppColorScheme();
  const c = useThemeColors();
  const toast = useToast();
  const active = useRove((s) => s.active);
  const now = useNow(500);
  const [rating, setRating] = useState(5);
  const [tip, setTip] = useState(0);
  const progress = useSharedValue(0);

  const p = place(active?.placeId ?? "station");
  const route = useMemo(() => tripPath(p.km), [p.km]);
  const requestedAt = active?.requestedAt ?? 0;
  const { phase, t } = phaseAt(active ? now.getTime() - requestedAt : 0);

  // The car glides from wherever it is now to the end of its stretch; coming back mid-trip picks it up there.
  useEffect(() => {
    if (!requestedAt) return;
    const at = phaseAt(Date.now() - requestedAt);
    if (at.phase === "arriving" || at.phase === "riding") {
      progress.value = at.t;
      progress.value = withTiming(1, { duration: (1 - at.t) * (at.phase === "arriving" ? ARRIVE_MS : RIDE_MS), easing: Easing.linear });
    } else {
      progress.value = at.phase === "arrived" ? 1 : 0;
    }
    if (at.phase === "arrived") success();
  }, [phase, requestedAt, progress]);

  if (!active) {
    return (
      <View className="flex-1 justify-center gap-inset bg-background px-margin">
        <Text className="text-[17px] text-muted-foreground">There's no ride in progress.</Text>
        <ActionButton label="Book a ride" onPress={() => router.replace("/")} />
      </View>
    );
  }

  const driver = DRIVERS[active.driverIndex % DRIVERS.length];
  const first = driver.name.split(" ")[0];
  const type = rideType(active.rideType);
  const destination = p.saved ? p.address : p.name;
  const riding = phase === "riding" || phase === "arrived";

  const cancel = () => {
    const was = cancelRide();
    leave();
    if (was) toast.show({ message: "Ride cancelled", action: { label: "Undo", onPress: () => restoreRide(was) } });
  };

  return (
    <View className="flex-1 bg-background">
      <CityMap
        style={{ flex: 1 }}
        route={route}
        carPath={phase === "matching" ? undefined : riding ? route : APPROACH}
        carProgress={progress}
        accessibilityLabel={`Map of your ride from ${PICKUP_NAME} to ${destination}`}
      />
      <View
        className="bg-background px-margin pt-margin"
        style={[
          { marginTop: -radius.hero, borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero, paddingBottom: insets.bottom + 16 },
          depth[scheme],
        ]}
      >
        <View style={readable}>
          {phase === "matching" ? (
            <View>
              <Text className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34, letterSpacing: -0.6 }}>
                Finding your driver
              </Text>
              <Text className="mt-inline text-[17px] text-muted-foreground">
                {type.name} to {destination}
              </Text>
              <View className="mt-group flex-row items-center gap-item">
                <View className="h-[48px] w-[48px] rounded-full bg-secondary" />
                <View className="flex-1 gap-stack">
                  <View className="h-[14px] w-2/3 rounded-full bg-secondary" />
                  <View className="h-[14px] w-1/3 rounded-full bg-secondary" />
                </View>
              </View>
              <ActionButton quiet label="Cancel ride" onPress={cancel} className="mt-group" />
            </View>
          ) : phase === "arrived" ? (
            <View>
              <Text className="text-[17px] text-muted-foreground">You've arrived at {destination}</Text>
              <RollingNumber value={active.fare + tip} format={money} size={56} weight="heavy" accessibilityLabel={`${money(active.fare + tip)} in total`} />
              <View className="mt-group flex-row items-center">
                <Text className="flex-1 text-[17px] text-foreground">How was {first}?</Text>
                <RatingInput value={rating} onChange={setRating} accessibilityLabel={`Rating for ${first}`} size={28} gap={4} tint={c.foreground} />
              </View>
              <View className="mt-inset flex-row items-center gap-stack">
                <Text className="flex-1 text-[17px] text-foreground">Add a tip</Text>
                {TIPS.map((amount) => {
                  const selected = amount === tip;
                  return (
                    <Pressable
                      key={amount}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={amount ? `Tip ${amount} dollars` : "No tip"}
                      onPress={() => {
                        tick();
                        setTip(amount);
                      }}
                      className={cn("min-h-[44px] min-w-[52px] items-center justify-center rounded-full px-item", selected ? "bg-primary" : "bg-secondary active:opacity-80")}
                    >
                      <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>
                        {amount ? `$${amount}` : "None"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <ActionButton
                label="Done"
                className="mt-group"
                onPress={() => {
                  leave();
                  finishRide(driver.name, rating, tip);
                  toast.show({ message: "Thanks for riding with Rove" });
                }}
              />
            </View>
          ) : (
            <View>
              <RollingNumber
                value={phase === "arriving" ? minutesLeft(t, type.pickupMinutes) : minutesLeft(t, p.minutes)}
                size={56}
                weight="heavy"
                unit="min"
              />
              <Text className="text-[17px] text-muted-foreground" numberOfLines={1}>
                {phase === "arriving" ? `${first} is on the way to ${PICKUP_NAME}` : `On the way to ${destination}`}
              </Text>
              <View className="mt-group">
                <DriverRow driver={driver} />
              </View>
              {phase === "arriving" ? (
                <ActionButton quiet label="Cancel ride" onPress={cancel} className="mt-group" />
              ) : (
                <Text className="mt-group text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {type.name}, {money(active.fare)}
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
