import Svg, { Circle, Line, Rect } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";

/** Rove's mark for a trip: pickup dot, the yellow way, drop square. The same on the map and beside every trip. */
export function RouteMark({ height = 44 }: { height?: number }) {
  const c = useThemeColors();
  return (
    <Svg width={12} height={height} accessibilityElementsHidden importantForAccessibility="no">
      <Line x1={6} y1={8} x2={6} y2={height - 8} stroke={c.primary} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={6} cy={5} r={5} fill={c.foreground} />
      <Rect x={1} y={height - 10} width={10} height={10} rx={2.5} fill={c.foreground} />
    </Svg>
  );
}
