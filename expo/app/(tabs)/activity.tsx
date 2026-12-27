import { router } from "expo-router";
import { FlatList, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ActionButton } from "@/components/rove/ActionButton";
import { RouteMark } from "@/components/rove/RouteMark";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { PICKUP_NAME, place, type Trip } from "@/lib/rove/data";
import { money, rideType } from "@/lib/rove/fare";
import { clearExamples, useRove } from "@/lib/rove/store";

function when(at: number): string {
  const d = new Date(at);
  const day = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `${day}, ${time}`;
}

function TripRow({ trip, last }: { trip: Trip; last: boolean }) {
  const p = place(trip.placeId);
  const total = trip.fare + trip.tip;
  return (
    <View
      accessible
      accessibilityLabel={`${PICKUP_NAME} to ${p.name}, ${when(trip.at)}, ${rideType(trip.rideType).name} with ${trip.driver}, ${money(total)}`}
      className="flex-row gap-item px-margin"
    >
      <View className="pt-inset">
        <RouteMark height={46} />
      </View>
      <View className={last ? "flex-1 flex-row py-item" : "flex-1 flex-row border-b-hairline border-border py-item"}>
        <View className="flex-1">
          <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
            {PICKUP_NAME}
          </Text>
          <Text className="text-[17px] font-semibold text-foreground" numberOfLines={1}>
            {p.saved ? p.address : p.name}
          </Text>
          <Text className="mt-inline text-[13px] text-muted-foreground" numberOfLines={1}>
            {when(trip.at)}
          </Text>
        </View>
        <View className="ml-item items-end">
          <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {money(total)}
          </Text>
          <Text className="text-[13px] text-muted-foreground">{rideType(trip.rideType).name}</Text>
        </View>
      </View>
    </View>
  );
}

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const toast = useToast();
  const history = useRove((s) => s.history);
  const hasExamples = history.some((t) => t.example);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={history}
      keyExtractor={(t) => t.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: Platform.OS === "ios" ? 0 : insets.top, paddingBottom: clearance + 20 }}
      ListHeaderComponent={
        <View style={readable} className="px-margin pb-item pt-margin">
          <Text className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8 }}>
            Activity
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View style={readable} className="gap-inset px-margin pt-group">
          <Text className="text-[17px] text-muted-foreground">Your rides will be listed here once you've taken one.</Text>
          <ActionButton label="Book a ride" onPress={() => router.navigate("/")} />
        </View>
      }
      ListFooterComponent={
        hasExamples ? (
          <View style={readable} className="flex-row items-center px-margin pt-group">
            <Text className="flex-1 text-[15px] text-muted-foreground">Example rides</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                clearExamples();
                toast.show({ message: "Example rides cleared" });
              }}
              className="min-h-[44px] justify-center rounded-full bg-secondary px-inset active:opacity-80"
            >
              <Text className="text-[15px] font-semibold text-foreground">Clear</Text>
            </Pressable>
          </View>
        ) : undefined
      }
      renderItem={({ item, index }) => (
        <View style={readable}>
          <TripRow trip={item} last={index === history.length - 1} />
        </View>
      )}
    />
  );
}
