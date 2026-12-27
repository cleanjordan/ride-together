import { expect, test } from "bun:test";

import { estimateFare } from "./fare";

test("a standard ride is base plus distance plus time", () => {
  // 2.50 + 1.35 × 6.2 + 0.30 × 14
  expect(estimateFare(6.2, 14, "rove")).toBe(15.07);
});

test("XL costs 1.6 times a standard ride", () => {
  expect(estimateFare(6.2, 14, "xl")).toBe(24.11);
});

test("Green costs 1.1 times a standard ride", () => {
  expect(estimateFare(6.2, 14, "green")).toBe(16.58);
});

test("a very short ride is charged the minimum fare", () => {
  expect(estimateFare(1, 3, "rove")).toBe(6);
});
