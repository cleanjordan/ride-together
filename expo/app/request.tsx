import { router, useLocalSearchParams } from "expo-router";
import { SymbolView, type SFSymbol } from "expo-symbols";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionButton } from "@/components/rove/ActionButton";
import { CityMap } from "@/components/rove/CityMap";
import { RouteMark } from "@/components/rove/RouteMark";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { PICKUP_NAME, place } from "@/lib/rove/data";
import { estimateFare, money, RIDE_TYPES, type RideType, type RideTypeId } from "@/lib/rove/fare";
import { tripPath } from "@/lib/rove/route";
import { requestRide, useRove } from "@/lib/rove/store";
import { symbolProps } from "@/lib/symbols";
import { depth, radius, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const symbols: Record<RideTypeId, SFSymbol> = { rove: "car.fill", xl: "person.3.fill", green: "leaf.fill" };

function RideOption({ type, fare, selected, onPress }: { type: RideType; fare: number; selected: boolean; onPress: () => void }) {
  const c = useThemeColors();
  const ink = selected ? "text-primary-foreground" : "text-foreground";
  const quiet = selected ? "text-primary-foreground" : "text-muted-foreground";
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${type.name}, ${type.note}, ${type.seats} seats, ${type.pickupMinutes} minutes away, ${money(fare)}`}
      onPress={onPress}
      className={cn("min-h-[72px] flex-row items-center gap-item rounded-card px-inset", selected ? "bg-primary" : "bg-card active:bg-secondary")}
    >
      <SymbolView {...symbolProps(symbols[type.id])} size={26} tintColor={selected ? c.primaryForeground : c.foreground} />
      <View className="flex-1">
        <Text className={cn("text-[17px] font-semibold", ink)}>{type.name}</Text>
        <Text className={cn("text-[15px]", quiet)}>
          {type.pickupMinutes} min away, {type.seats} seats
        </Text>
      </View>
      <Text className={cn("text-[22px] font-bold", ink)} style={{ fontVariant: ["tabular-nums"], letterSpacing: -0.4 }}>
        {money(fare)}
      </Text>
    </Pressable>
  );
}

export default function RequestScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useAppColorScheme();
  const params = useLocalSearchParams<{ place?: string }>();
  const p = place(params.place ?? "station");
  const last = useRove((s) => s.lastRideType);
  const [chosen, setChosen] = useState<RideTypeId>(last);
  const route = useMemo(() => tripPath(p.km), [p.km]);
  const type = RIDE_TYPES.find((r) => r.id === chosen) ?? RIDE_TYPES[0];
  const destination = p.saved ? p.address : p.name;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 54 + 20 + 16 + insets.bottom }}>
        <CityMap style={{ height: 280 }} route={route} accessibilityLabel={`Map of the route from ${PICKUP_NAME} to ${destination}`} />
        <View
          className="bg-background px-margin pt-margin"
          style={[{ marginTop: -radius.hero, borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero }, depth[scheme]]}
        >
          <View style={readable}>
            <View className="flex-row items-center gap-item">
              <RouteMark height={52} />
              <View className="flex-1 justify-between" style={{ minHeight: 52 }}>
                <Text className="text-[17px] text-muted-foreground" numberOfLines={1}>
                  {PICKUP_NAME}
                </Text>
                <Text className="text-[22px] font-bold text-foreground" numberOfLines={1} style={{ letterSpacing: -0.4 }}>
                  {destination}
                </Text>
              </View>
              <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {p.minutes} min
              </Text>
            </View>
            <View className="mt-group gap-stack" accessibilityRole="radiogroup">
              {RIDE_TYPES.map((r) => (
                <RideOption
                  key={r.id}
                  type={r}
                  fare={estimateFare(p.km, p.minutes, r.id)}
                  selected={r.id === chosen}
                  onPress={() => {
                    tick();
                    setChosen(r.id);
                  }}
                />
              ))}
            </View>
            <Text className="mt-inset text-[13px] text-muted-foreground">Demo ride: no real car is sent and nothing is charged.</Text>
          </View>
        </View>
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 16 }}>
        <View style={readable}>
          <ActionButton
            label={`Request ${type.name}`}
            onPress={() => {
              requestRide(p.id, chosen);
              router.replace("/trip");
            }}
          />
        </View>
      </View>
    </View>
  );
}
