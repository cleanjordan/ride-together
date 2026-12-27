import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PlaceRow } from "@/components/rove/PlaceRow";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { PLACES } from "@/lib/rove/data";
import { estimateFare, money } from "@/lib/rove/fare";
import { useRove } from "@/lib/rove/store";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const lastRideType = useRove((s) => s.lastRideType);
  const q = query.trim().toLowerCase();
  const results = q ? PLACES.filter((p) => `${p.name} ${p.address}`.toLowerCase().includes(q)) : PLACES;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={results}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        ListHeaderComponent={
          <View style={readable} className="px-margin pb-item pt-item">
            <Input
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search for a place or address"
              accessibilityLabel="Where to?"
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
              className="min-h-[52px] rounded-full px-margin text-[17px]"
            />
          </View>
        }
        ListEmptyComponent={
          <View style={readable} className="px-margin pt-group">
            <Text className="text-[17px] text-muted-foreground">
              No place matches "{query.trim()}". This demo knows a handful of places around town; try "station" or "airport".
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={readable}>
            <PlaceRow
              place={item}
              trailing={money(estimateFare(item.km, item.minutes, lastRideType))}
              onPress={() => router.replace({ pathname: "/request", params: { place: item.id } })}
              last={index === results.length - 1}
            />
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
