import { describe, expect, it } from "vitest";
import { canScore, tapIntervalMs } from "@sofa/shared/tap-round";
import { joinSchema } from "@sofa/shared/protocol";
import type { Room } from "@sofa/shared/protocol";

describe("salon", () => {
  it("normalise le code et le pseudo", () => {
    expect(joinSchema.parse({ code: " abc123 ", name: " Jo " })).toEqual({
      code: "ABC123",
      name: "Jo",
    });
    expect(joinSchema.safeParse({ code: "ABC123", name: " " }).success).toBe(
      false,
    );
  });

  it("borne la période et la fréquence de score", () => {
    const room: Room = {
      code: "ABC123",
      phase: "playing",
      endsAt: 2000,
      players: [],
    };
    expect(canScore(room, 1000, 1000 - tapIntervalMs)).toBe(true);
    expect(canScore(room, 1000, 999)).toBe(false);
    expect(canScore(room, 2000, 0)).toBe(false);
    expect(canScore({ ...room, phase: "finished" }, 1000, 0)).toBe(false);
  });
});
