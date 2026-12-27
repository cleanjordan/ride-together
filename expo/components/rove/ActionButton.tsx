import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { impact } from "@/lib/haptics";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  /** A figure on the trailing side, such as the fare. */
  trailing?: string;
  onPress: () => void;
  /** quiet: the second choice beside a primary action. */
  quiet?: boolean;
  className?: string;
};

/** The screen's action in cab yellow with ink lettering; `quiet` for the one beside it. */
export function ActionButton({ label, trailing, onPress, quiet, className }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={trailing ? `${label}, ${trailing}` : label}
      onPress={() => {
        if (!quiet) impact();
        onPress();
      }}
      className={cn(
        "min-h-[54px] flex-row items-center justify-center rounded-full px-margin active:opacity-80",
        quiet ? "bg-secondary" : "bg-primary",
        className,
      )}
    >
      <Text className={cn("text-[17px] font-semibold", quiet ? "text-foreground" : "text-primary-foreground")}>{label}</Text>
      {trailing ? (
        <View className="ml-stack">
          <Text className="text-[17px] font-semibold text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {trailing}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
