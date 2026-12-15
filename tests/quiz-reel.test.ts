import { it, expect } from "vitest";
import { quizItemIds, rewardBrakeMs } from "@sofa/shared/quiz";
import { reelPosition } from "../apps/web/app/quiz-sphere";
it("ralentit jusqu’au dernier objet quelle que soit la position au toucher", () => {
  for (const initial of [0, 0.17, 1.91, 23.72, 74.99]) {
    for (const target of quizItemIds.keys()) {
      const at = (ms: number) => reelPosition(initial, ms, target);
      expect(at(0)).toBe(initial);
      const end = at(rewardBrakeMs);
      expect(end % quizItemIds.length).toBe(target);
      expect(at(2970)).toBeCloseTo(end - 1);
      expect(at(2390)).toBeCloseTo(end - 2);
      expect(at(1980)).toBeCloseTo(end - 3);
      for (let ms = 10; ms <= rewardBrakeMs; ms += 10)
        expect(at(ms)).toBeGreaterThan(at(ms - 10));
    }
  }
});
