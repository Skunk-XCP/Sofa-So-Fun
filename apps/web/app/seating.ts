import type { PublicRoom } from "@sofa/shared/rooms";
export type Players = PublicRoom["players"];
export function seating(players: Players) {
  const cols = Math.max(4, Math.ceil(players.length / 2));
  function row(group: Players) {
    const start = Math.floor((cols - group.length) / 2);
    return Array.from(
      { length: cols },
      (_, i) => group[i - start] as Players[number] | undefined,
    );
  }
  return [row(players.slice(cols)), row(players.slice(0, cols))];
}
