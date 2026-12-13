import { randomNumber } from "./mini-game-random";

export function shuffleCups(seed: number, count: number, swaps: number) {
  const random = randomNumber(seed);
  const ball = random(count);
  const frames = [Array.from({ length: count }, (_, id) => id)];
  const edges = Array.from({ length: count - 1 }, (_, slot) => slot);
  const total = Math.max(count, swaps);
  let previous = -1;

  for (let index = 0; index < total; index++) {
    const next = [...frames[index]];
    const slot = next.indexOf(ball);
    let edge: number;

    if (edges.length > 0) {
      // Crossing each boundary rules out any cup staying put for the whole shuffle.
      [edge] = edges.splice(random(edges.length), 1);
    } else {
      const candidates = Array.from(
        { length: count - 1 },
        (_, boundary) => boundary,
      );
      const valid =
        index === total - 1
          ? candidates.filter((boundary) =>
              slot === ball
                ? boundary === slot || boundary === slot - 1
                : !(boundary === slot && slot + 1 === ball) &&
                  !(boundary === slot - 1 && slot - 1 === ball),
            )
          : candidates;
      const withoutUndo = valid.filter((boundary) => boundary !== previous);
      const choices = withoutUndo.length > 0 ? withoutUndo : valid;
      edge = choices[random(choices.length)];
    }

    [next[edge], next[edge + 1]] = [next[edge + 1], next[edge]];
    frames.push(next);
    previous = edge;
  }

  return { frames, ball };
}
