import { expect, test } from "bun:test";

import { minutesLeft, phaseAt } from "./trip";

test("a trip moves from matching to arriving to riding to arrived", () => {
  expect(phaseAt(0).phase).toBe("matching");
  expect(phaseAt(5000).phase).toBe("arriving");
  expect(phaseAt(20000).phase).toBe("riding");
  expect(phaseAt(36000).phase).toBe("arrived");
});

test("minutes left count down and never show zero", () => {
  expect(minutesLeft(0, 14)).toBe(14);
  expect(minutesLeft(0.5, 14)).toBe(7);
  expect(minutesLeft(0.99, 14)).toBe(1);
});
