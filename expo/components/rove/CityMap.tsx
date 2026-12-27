import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useMemo, useState } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { interpolate, type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Polyline, Rect } from "react-native-svg";

import { MAP_H, MAP_W, NEARBY, PICKUP, type Pt, stops } from "@/lib/rove/route";
import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

const light = require("../../assets/map-light.jpg");
const dark = require("../../assets/map-dark.jpg");

type Props = {
  style?: StyleProp<ViewStyle>;
  /** The trip, drawn as the yellow line from its pickup dot to its drop square. */
  route?: Pt[];
  /** The street the car glides along, with how far along it is (0 to 1). */
  carPath?: Pt[];
  carProgress?: SharedValue<number>;
  /** Cars waiting nearby, and the rider's own spot. */
  nearby?: boolean;
  accessibilityLabel: string;
  children?: ReactNode;
};

const CAR = 30;

function CarMark() {
  const c = useThemeColors();
  return (
    <View
      style={{ width: CAR, height: CAR, borderRadius: CAR / 2, borderWidth: 2, borderColor: c.primaryForeground, backgroundColor: c.primary }}
      className="items-center justify-center"
    >
      <SymbolView {...symbolProps("car.fill")} size={15} tintColor={c.primaryForeground} />
    </View>
  );
}

function MovingCar({ path, progress, scale }: { path: Pt[]; progress: SharedValue<number>; scale: number }) {
  const { at, xs, ys } = useMemo(
    () => ({ at: stops(path), xs: path.map((p) => p.x * scale - CAR / 2), ys: path.map((p) => p.y * scale - CAR / 2) }),
    [path, scale],
  );
  const style = useAnimatedStyle(
    () => ({
      position: "absolute",
      left: 0,
      top: 0,
      transform: [{ translateX: interpolate(progress.value, at, xs) }, { translateY: interpolate(progress.value, at, ys) }],
    }),
    [at, xs, ys],
  );
  return (
    <Animated.View style={style}>
      <CarMark />
    </Animated.View>
  );
}

/** The city picture, always covering its box, with the route and cars drawn in the picture's own coordinates. */
export function CityMap({ style, route, carPath, carProgress, nearby, accessibilityLabel, children }: Props) {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const scale = Math.max(box.w / MAP_W, box.h / MAP_H);
  const iw = MAP_W * scale;
  const ih = MAP_H * scale;
  // Keep the pickup's neighbourhood in view when the box is shorter than the picture.
  const top = Math.min(0, Math.max(box.h - ih, box.h * 0.45 - 560 * scale));
  const left = (box.w - iw) / 2;
  const end = route?.[route.length - 1];

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={style}
      className="overflow-hidden bg-secondary"
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w > 0 ? (
        <View style={{ position: "absolute", left, top, width: iw, height: ih }}>
          <Image source={scheme === "dark" ? dark : light} style={{ width: iw, height: ih }} contentFit="cover" transition={200} />
          <Svg width={iw} height={ih} viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: "absolute", left: 0, top: 0 }}>
            {route ? (
              <>
                <Polyline
                  points={route.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke={c.primaryForeground}
                  strokeWidth={24}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <Polyline
                  points={route.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke={c.primary}
                  strokeWidth={14}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </>
            ) : null}
            {route || nearby ? <Circle cx={PICKUP.x} cy={PICKUP.y} r={20} fill={c.foreground} stroke={c.background} strokeWidth={9} /> : null}
            {end ? (
              <Rect x={end.x - 19} y={end.y - 19} width={38} height={38} rx={7} fill={c.foreground} stroke={c.background} strokeWidth={9} />
            ) : null}
          </Svg>
          {nearby
            ? NEARBY.map((p) => (
                <View key={`${p.x}-${p.y}`} style={{ position: "absolute", left: p.x * scale - CAR / 2, top: p.y * scale - CAR / 2 }}>
                  <CarMark />
                </View>
              ))
            : null}
          {carPath && carProgress ? <MovingCar path={carPath} progress={carProgress} scale={scale} /> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}
