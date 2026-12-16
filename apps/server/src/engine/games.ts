import type { GameData } from "@sofa/shared/rooms";
import type { Defense, QuizLocale, QuizMarket } from "@sofa/shared/quiz";
import { quizSabotage } from "./quiz";

export type GameRecipe = {
  testItems?: boolean;
  trialDefense?: Defense;
  testShield?: boolean;
  directMiniGame?: boolean;
  miniRewards?: boolean;
};
export type GameInstance = {
  initialDuration?: number;
  required: () => readonly string[];
  action: (player: string, command: string, remainingMs?: number) => boolean;
  sabotage?: (
    player: string,
    target: string,
  ) => "ok" | "cible_prise" | "objet_indisponible";
  onLeave: (player: string) => boolean;
  stageComplete?: () => boolean;
  onDeadline?: () => number | null;
  onResume?: () => number | undefined;
  expectsInteraction: () => boolean;
  canContinue?: () => boolean;
  lateEntry?: { available: () => boolean; add: (player: string) => void };
  publicView: () => GameData;
  privateView: (player: string) => GameData;
};
export type GameDefinition = {
  id: string;
  version: number;
  label: string;
  min: number;
  max: number;
  duration: number;
  create: (
    players: string[],
    locale: QuizLocale,
    recipe?: GameRecipe,
    market?: QuizMarket,
  ) => GameInstance;
};

const demonstration: GameDefinition = {
  id: "demo",
  version: 1,
  label: "Signal collectif",
  min: 2,
  max: 12,
  duration: 60_000,
  create(players) {
    const required = new Set(players);
    const contributed = new Set<string>();
    return {
      required: () => [...required],
      action(player, command) {
        if (
          command !== "signal" ||
          !required.has(player) ||
          contributed.has(player)
        )
          return false;
        contributed.add(player);
        return true;
      },
      onLeave(player) {
        required.delete(player);
        return required.size >= demonstration.min;
      },
      expectsInteraction: () => true,
      publicView: () => ({ score: contributed.size }),
      privateView: (player) => ({ contributed: contributed.has(player) }),
    };
  },
};

export const games: ReadonlyMap<string, GameDefinition> = new Map([
  [demonstration.id, demonstration],
  [quizSabotage.id, quizSabotage],
]);
