import { it, expect } from "vitest";
import { miniGameIds, wheelTiming as cue } from "@sofa/shared/quiz";
import { wheelMotion } from "../apps/web/app/wheel-motion";
it.each(miniGameIds)("entraîne la roue puis freine sur %s", (game) => {
  const at = (ms: number) => wheelMotion(ms, game);
  expect(at(cue.pull).pull).toBe(0);
  expect(at(cue.spin)).toEqual({ angle: 0, pull: 1, spinning: true });
  const step = (ms: number) => at(ms + 100).angle - at(ms).angle;
  for (let t = cue.spin; t < cue.brake; t += 100)
    expect(step(t)).toBeCloseTo(step(cue.spin));
  for (let t = cue.brake; t < cue.stop; t += 100) {
    expect(step(t)).toBeGreaterThan(0);
    expect(step(t)).toBeLessThan(step(t - 100));
  }
  expect(at(cue.stop).spinning).toBe(false);
  expect(at(cue.stop)).toEqual(at(cue.end));
  expect(
    at(cue.stop).angle + (360 * miniGameIds.indexOf(game)) / miniGameIds.length,
  ).toBeCloseTo(15 * 360);
});
