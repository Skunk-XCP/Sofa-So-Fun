import { describe, expect, it } from "vitest";
import { shuffleCups } from "../apps/web/app/mini-game-cups";

describe("mélange du bonneteau", () => {
  it.each([3, 4, 5])(
    "déplace tous les %i gobelets et la balle change de place",
    (count) => {
      for (const permutations of [2, 5, 6, 7, 14]) {
        for (let seed = 0; seed < 100; seed++) {
          const { frames, ball } = shuffleCups(
            (seed * 2654435761) >>> 0,
            count,
            permutations,
          );
          const first = frames[0];
          const last = frames.at(-1)!;
          expect(frames).toHaveLength(Math.max(count, permutations) + 1);
          expect(last.indexOf(ball)).not.toBe(first.indexOf(ball));
          for (const cup of first)
            expect(
              frames.some((frame) => frame.indexOf(cup) !== first.indexOf(cup)),
            ).toBe(true);
          for (let step = 1; step < frames.length; step++) {
            const changed = frames[step].flatMap((cup, slot) =>
              cup === frames[step - 1][slot] ? [] : [slot],
            );
            expect(changed).toHaveLength(2);
            expect(changed[1] - changed[0]).toBe(1);
          }
        }
      }
    },
  );
});
