import {
  miniGameIds,
  wheelTiming as cue,
  type MiniGameId,
} from "@sofa/shared/quiz";

export function wheelMotion(clock: number, game: MiniGameId) {
  const t = Math.max(
    0,
    Math.min(1, (clock - cue.pull) / (cue.spin - cue.pull)),
  );
  const pull = t * t * (3 - 2 * t);
  const fast = cue.brake - cue.spin;
  const braking = cue.stop - cue.brake;
  const u = Math.max(0, Math.min(1, (clock - cue.brake) / braking));
  // Integrate a constant speed then a smooth drop to zero. The integral
  // over the braking interval is exactly half its duration.
  const distance =
    Math.max(0, Math.min(fast, clock - cue.spin)) +
    braking * (u - u ** 3 + u ** 4 / 2);
  const target = 360 * (15 - miniGameIds.indexOf(game) / miniGameIds.length);
  return {
    pull,
    angle: (target * distance) / (fast + braking / 2),
    spinning: clock >= cue.spin && clock < cue.stop,
  };
}
