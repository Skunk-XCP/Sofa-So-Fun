import { it, expect, vi } from "vitest";
import { quizSabotage } from "../apps/server/src/engine/quiz";
import { quizStageMs } from "@sofa/shared/quiz";
vi.mock("../apps/server/src/engine/quiz-questions", async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import("../apps/server/src/engine/quiz-questions")
    >();
  return {
    quizQuestions: [
      ...original.quizQuestions,
      ...original.quizQuestions.slice(0, 3),
    ],
  };
});
it("conserve un objet inutilisé jusqu’au deuxième mini-jeu sans le révéler aux adversaires", () => {
  const game = quizSabotage.create(["A", "B"], "fr", { miniRewards: true });
  const advance = (next: keyof typeof quizStageMs) => {
    expect(game.onDeadline!()).toBe(quizStageMs[next]);
    expect(game.publicView().stage).toBe(next);
  };
  function round() {
    for (let n = 0; n < 3; n++) {
      advance("reading");
      advance("question");
      advance("suspense");
      advance("reveal");
    }
    advance("wheel");
    advance("countdown");
    advance("mini");
    expect(game.action("A", "mini-win")).toBe(true);
    expect(game.action("B", "mini-loss")).toBe(true);
  }
  round();
  advance("reward");
  advance("rewardReveal");
  const held = game.privateView("A").inventory;
  expect(held).toBeDefined();
  advance("interlude");
  round();
  advance("exchange");
  expect(game.privateView("A")).toMatchObject({
    inventory: held,
    exchange: "pending",
  });
  expect(game.privateView("B")).not.toHaveProperty("exchange");
  expect(game.publicView()).not.toHaveProperty("inventory");
  advance("interlude");
  expect(game.privateView("A").inventory).toBe(held);
  advance("reading");
  advance("question");
  expect(game.privateView("A").inventory).toBe(held);
});
