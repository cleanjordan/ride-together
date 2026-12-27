import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { CityMap } from "@/components/rove/CityMap";
import { PlaceRow } from "@/components/rove/PlaceRow";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { PICKUP_NAME, PLACES, type Place, place } from "@/lib/rove/data";
import { estimateFare, money } from "@/lib/rove/fare";
import { recentPlaces, useRove } from "@/lib/rove/store";
import { phaseAt } from "@/lib/rove/trip";
import { symbolProps } from "@/lib/symbols";
import { depth, radius, useAppColorScheme, useThemeColors } from "@/lib/theme";

const goTo = (p: Place) => router.push({ pathname: "/request", params: { place: p.id } });

function SavedPlace({ p }: { p: Place }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${p.name}, ${p.address}, ${p.minutes} minutes`}
      onPress={() => goTo(p)}
      className="min-h-[64px] flex-1 flex-row items-center gap-item rounded-card bg-card px-inset active:bg-secondary"
    >
      <SymbolView {...symbolProps(p.symbol)} size={20} tintColor={c.foreground} />
      <View className="flex-1">
        <Text className="text-[17px] font-semibold text-foreground">{p.name}</Text>
        <Text className="text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {p.minutes} min
        </Text>
      </View>
    </Pressable>
  );
}

export default function RideScreen() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const { height } = useWindowDimensions();
  const clearance = useTabBarClearance();
  const history = useRove((s) => s.history);
  const active = useRove((s) => s.active);
  const lastRideType = useRove((s) => s.lastRideType);
  const recents = recentPlaces(history);
  const saved = PLACES.filter((p) => p.saved);
  const mapHeight = Math.round(Math.min(460, height * 0.46));
  const underway = active ? phaseAt(Date.now() - active.requestedAt).phase : null;

  const header = (
    <View>
      <CityMap style={{ height: mapHeight }} nearby accessibilityLabel={`Map of the streets around ${PICKUP_NAME}, with four cars nearby`} />
      <View
        className="bg-background px-margin pt-margin"
        style={[
          { marginTop: -radius.hero, borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero },
          depth[scheme],
        ]}
      >
        <View style={readable}>
          {active ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/trip")}
              className="mb-item min-h-[64px] flex-row items-center gap-item rounded-card bg-primary px-inset active:opacity-80"
            >
              <SymbolView {...symbolProps("car.fill")} size={22} tintColor={c.primaryForeground} />
              <View className="flex-1">
                <Text className="text-[17px] font-semibold text-primary-foreground">
                  {underway === "arrived" ? "You've arrived" : `Your ride to ${place(active.placeId).name}`}
                </Text>
                <Text className="text-[15px] text-primary-foreground">
                  {underway === "arrived" ? "Rate your trip" : "Follow it on the map"}
                </Text>
              </View>
              <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.primaryForeground} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Where to? Search for a place"
            onPress={() => router.push("/search")}
            className="min-h-[60px] flex-row items-center gap-item rounded-full bg-secondary px-margin active:opacity-80"
          >
            <SymbolView {...symbolProps("magnifyingglass")} size={20} tintColor={c.foreground} />
            <Text className="flex-1 text-[22px] font-bold text-foreground" style={{ letterSpacing: -0.4 }}>
              Where to?
            </Text>
          </Pressable>
          <View className="mt-item flex-row gap-item">
            {saved.map((p) => (
              <SavedPlace key={p.id} p={p} />
            ))}
          </View>
          <Text className="mb-stack mt-group text-[15px] font-semibold text-muted-foreground">Recent</Text>
        </View>
      </View>
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={recents}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: clearance + 20 }}
      renderItem={({ item, index }) => (
        <View style={readable}>
          <PlaceRow
            place={item}
            trailing={money(estimateFare(item.km, item.minutes, lastRideType))}
            onPress={() => goTo(item)}
            last={index === recents.length - 1}
          />
        </View>
      )}
    />
  );
}
