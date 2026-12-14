import { it, expect } from "vitest";
import { seating } from "../apps/web/app/seating";
it.each([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])(
  "place %i candidats une seule fois sans remplir les fauteuils libres",
  (n) => {
    const players = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      name: "J" + i,
      available: true,
      host: i === 0,
      silhouette: i,
    }));
    const [back, front] = seating(players);
    expect(front).toHaveLength(Math.max(4, Math.ceil(n / 2)));
    expect(back).toHaveLength(front.length);
    expect([...front, ...back].filter(Boolean)).toEqual(players);
    expect(front.filter(Boolean)).toHaveLength(Math.min(n, front.length));
    if (n === 2) expect(front).toEqual([undefined, ...players, undefined]);
    if (n === 4) expect(back.every((x) => !x)).toBe(true);
  },
);
