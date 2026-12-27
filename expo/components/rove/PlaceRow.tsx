import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Place } from "@/lib/rove/data";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** A place to ride to: its symbol, name and address, with the fare on the trailing side. */
export function PlaceRow({ place, trailing, onPress, last }: { place: Place; trailing?: string; onPress: () => void; last?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${place.name}, ${place.address}${trailing ? `, about ${trailing}` : ""}`}
      onPress={onPress}
      className="flex-row items-center gap-item px-margin active:bg-secondary"
      style={{ minHeight: 64 }}
    >
      <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-secondary">
        <SymbolView {...symbolProps(place.symbol)} size={18} tintColor={c.foreground} />
      </View>
      <View className={last ? "flex-1 flex-row items-center py-item" : "flex-1 flex-row items-center border-b-hairline border-border py-item"} style={{ minHeight: 64 }}>
        <View className="flex-1">
          <Text className="text-[17px] font-medium text-foreground" numberOfLines={1}>
            {place.name}
          </Text>
          <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
            {place.address}
          </Text>
        </View>
        {trailing ? (
          <Text className="ml-item text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {trailing}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
