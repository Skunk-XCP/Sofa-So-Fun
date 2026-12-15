import { expect, it, vi, afterEach } from "vitest";
import { defenseRound } from "../apps/server/src/defense-lab";
afterEach(() => {
  vi.useRealTimers();
});
it.each(["shield", "reflect"] as const)(
  "teste %s à la limite du tir",
  (defense) => {
    vi.useFakeTimers();
    const active = defenseRound(defense),
      late = defenseRound(defense);
    vi.advanceTimersByTime(3999);
    expect(active.activate()).toBe(true);
    expect(active.activate()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(late.activate()).toBe(false);
    expect(active.attack()).toEqual({
      defense,
      sent: true,
      activated: true,
      phone: false,
      pc: defense === "reflect",
    });
    expect(late.attack()).toEqual({
      defense,
      sent: true,
      activated: false,
      phone: true,
      pc: false,
    });
  },
);
