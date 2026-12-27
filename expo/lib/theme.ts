import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#14161a",
    card: "#f4f4f5",
    cardForeground: "#14161a",
    primary: "#ffc61a",
    primaryForeground: "#14161a",
    secondary: "#ededee",
    secondaryForeground: "#14161a",
    muted: "#ededee",
    mutedForeground: "#5d6066",
    destructive: "#c8102e",
    destructiveForeground: "#ffffff",
    border: "#e3e3e5",
    input: "#ededee",
  },
  dark: {
    background: "#101216",
    foreground: "#f5f5f6",
    card: "#1b1e24",
    cardForeground: "#f5f5f6",
    primary: "#ffc61a",
    primaryForeground: "#14161a",
    secondary: "#262a31",
    secondaryForeground: "#f5f5f6",
    muted: "#262a31",
    mutedForeground: "#a0a4ad",
    destructive: "#ff5a4f",
    destructiveForeground: "#14161a",
    border: "#2c3038",
    input: "#262a31",
  },
} as const;

// Rove's idea: the cab's yellow marks the way (the route, the chosen ride, the next action); everything else is
// asphalt ink on a plain ground. Motion verb: glide.
// Depth for what floats over the map or the content: a soft, low shadow of the ink in light, a pale top edge in dark.
export const depth = {
  light: { boxShadow: "0 -6px 18px rgba(20, 22, 26, 0.10)" },
  dark: { boxShadow: "0 -1px 0 rgba(255, 255, 255, 0.10)" },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
