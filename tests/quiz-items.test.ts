import { it, expect, vi } from "vitest";
import * as questions from "../apps/server/src/engine/quiz-questions";
import { quizSabotage } from "../apps/server/src/engine/quiz";
import {
  quizPrivateView,
  sabotageIds,
  quizItemIds,
  quizStageMs,
  type QuizItem,
} from "@sofa/shared/quiz";

const draw = vi.hoisted(() => vi.fn(() => 0));
vi.mock("node:crypto", () => ({ randomInt: draw }));

function openAnswers(game: ReturnType<typeof quizSabotage.create>) {
  expect(game.onDeadline!()).toBe(quizStageMs.reading);
  expect(game.privateView("0").options).toEqual([]);
  expect(game.onDeadline!()).toBe(quizStageMs.question);
}
function interlude(items: QuizItem[]) {
  const ids = items.map((_, i) => String(i));
  const game = quizSabotage.create(ids, "fr", {
    directMiniGame: true,
    miniRewards: true,
  });
  expect(game.onDeadline!()).toBe(quizStageMs.mini);
  ids.forEach((id) => expect(game.action(id, "mini-win")).toBe(true));
  expect(game.onDeadline!()).toBe(quizStageMs.reward);
  for (const item of items) draw.mockReturnValueOnce(quizItemIds.indexOf(item));
  expect(game.onDeadline!()).toBe(quizStageMs.rewardReveal);
  expect(game.onDeadline!()).toBe(5000);
  return game;
}
it.each([true, false])(
  "se protège indépendamment de l’ordre des actions (%s)",
  (first) => {
    const game = interlude(["disrupt", "shield", "fifty"]);
    expect(game.sabotage!("1", "2")).toBe("objet_indisponible");
    for (const id of first ? ["0", "1"] : ["1", "0"])
      expect(game.sabotage!(id, "1")).toBe("ok");
    expect(game.sabotage!("1", "0")).toBe("objet_indisponible");
    expect(game.sabotage!("2", "1")).toBe("objet_indisponible");
    expect(game.sabotage!("2", "2")).toBe("ok");
    expect(game.publicView()).not.toHaveProperty("protected");
    openAnswers(game);
    const view = game.privateView("2");
    expect(game.privateView("1").protected).toBe(true);
    expect(game.privateView("1").effect).toBeUndefined();
    expect(view.protected).toBeUndefined();
    expect(view.options).toHaveLength(2);
    expect(game.privateView("0").options).toHaveLength(4);
    expect(game.action("2", "wd-geo-Q1930:3")).toBe(false);
    expect(game.action("2", "wd-geo-Q1930:1")).toBe(true);
    expect(game.action("1", "wd-geo-Q1930:0")).toBe(true);
    game.onDeadline!();
    expect(game.publicView()).not.toHaveProperty("wrong");
    game.onDeadline!();
    expect(game.publicView().wrong).toBe(1);
  },
);
it("permet de se protéger et garde un objet non utilisé", () => {
  const game = interlude(["shield", "shield"]);
  expect(game.sabotage!("0", "0")).toBe("ok");
  expect(game.sabotage!("1", "0")).toBe("objet_indisponible");
  openAnswers(game);
  expect(game.privateView("1").inventory).toBe("shield");
  expect(game.privateView("0").protected).toBe(true);
  expect(game.sabotage!("1", "1")).toBe("objet_indisponible");
});

it.each(sabotageIds)(
  "réserve une seule cible et garde %s privé pendant une question",
  (effect) => {
    const g = interlude([effect, "fifty", "mirror"]);
    expect(g.sabotage!("0", "0")).toBe("objet_indisponible");
    expect(g.sabotage!("0", "1")).toBe("ok");
    expect(g.privateView("2").sabotage).toMatchObject({ reserved: ["1"] });
    expect(g.sabotage!("2", "1")).toBe("cible_prise");
    expect(g.privateView("2").inventory).toBe("mirror");
    expect(g.privateView("1").effect).toBeUndefined();
    openAnswers(g);
    expect(g.privateView("1").effect).toBe(effect);
    expect(g.privateView("0").effect).toBeUndefined();
    expect(g.publicView()).not.toHaveProperty("effect");
    expect(g.action("1", "wd-geo-Q1930:0")).toBe(true);
    g.onDeadline!();
    expect(g.privateView("1").effect).toBeUndefined();
  },
);
it.each(sabotageIds)("le bouclier bloque %s", (effect) => {
  const g = interlude([effect, "shield"]);
  expect(g.sabotage!("1", "1")).toBe("ok");
  expect(g.sabotage!("0", "1")).toBe("ok");
  openAnswers(g);
  expect(g.privateView("1").effect).toBeUndefined();
});

it.each(sabotageIds)("renvoie %s à son auteur", (effect) => {
  const g = interlude([effect, "reflect"]);
  expect(g.sabotage!("1", "0")).toBe("objet_indisponible");
  expect(g.sabotage!("1", "1")).toBe("ok");
  expect(g.sabotage!("0", "1")).toBe("ok");
  openAnswers(g);
  expect(g.privateView("0").effect).toBe(effect);
  expect(g.privateView("1").effect).toBeUndefined();
});
it("privilégie une attaque directe au renvoi sans cumul", () => {
  const g = interlude(["disrupt", "reflect", "shrink"]);
  g.sabotage!("0", "1");
  g.sabotage!("1", "1");
  g.sabotage!("2", "0");
  openAnswers(g);
  expect(g.privateView("0").effect).toBe("shrink");
  expect(g.privateView("1").effect).toBeUndefined();
});
it("ferme à 13 s pour la cible uniquement", () => {
  const g = interlude(["chrono", "shield", "chrono", "shield"]);
  g.sabotage!("0", "1");
  g.sabotage!("2", "3");
  openAnswers(g);
  expect(g.action("1", "wd-geo-Q1930:0", 7001)).toBe(true);
  expect(g.action("3", "wd-geo-Q1930:0", 7000)).toBe(false);
  expect(g.action("0", "wd-geo-Q1930:0", 3000)).toBe(true);
});
it("double uniquement les points gagnés par le propriétaire", () => {
  const g = interlude(["double", "double", "shield"]);
  expect(g.sabotage!("0", "1")).toBe("objet_indisponible");
  g.sabotage!("0", "0");
  g.sabotage!("1", "1");
  openAnswers(g);
  g.action("0", "wd-geo-Q1930:1", 18000);
  g.action("1", "wd-geo-Q1930:0");
  g.action("2", "wd-geo-Q1930:1", 17999);
  g.onDeadline!();
  g.onDeadline!();
  expect(g.publicView().ranking).toEqual([
    { player: "0", score: 2 },
    { player: "2", score: 1 },
    { player: "1", score: 0 },
  ]);
});

it("réserve le bonus aux bonnes réponses avant 2 s et attend la révélation", () => {
  const g = interlude(["double", "chrono", "shield", "shield", "shield"]);
  g.sabotage!("0", "0");
  g.sabotage!("1", "2");
  openAnswers(g);
  expect(g.action("0", "wd-geo-Q1930:1", 18001)).toBe(true);
  g.action("1", "wd-geo-Q1930:0", 19999);
  g.action("2", "wd-geo-Q1930:1", 18001);
  g.action("3", "wd-geo-Q1930:1", 18000);
  expect(g.privateView("0")).not.toHaveProperty("gain");
  g.onDeadline!();
  expect(g.privateView("0")).not.toHaveProperty("gain");
  expect(g.publicView().ranking).toMatchObject(Array(5).fill({ score: 0 }));
  g.onDeadline!();
  expect(g.privateView("0").gain).toEqual({
    points: 4,
    rapid: true,
    multiplied: true,
  });
  expect(g.privateView("1").gain).toMatchObject({ points: 0, rapid: false });
  expect(g.privateView("2").gain).toMatchObject({ points: 2, rapid: true });
  expect(g.privateView("3").gain).toMatchObject({ points: 1, rapid: false });
  expect(g.privateView("4").gain).toMatchObject({ points: 0, rapid: false });
  expect(g.publicView().ranking).toMatchObject([
    { score: 4 },
    { score: 2 },
    { score: 1 },
    { score: 0 },
    { score: 0 },
  ]);
});

it("ne tire que pour les gagnants qui échangent et verrouille chaque décision", () => {
  const g = quizSabotage.create(["A", "B", "C", "D"], "fr", {
    directMiniGame: true,
    miniRewards: true,
    testItems: true,
    testShield: true,
  });
  g.onDeadline!();
  expect(g.action("B", "swap-item")).toBe(false);
  for (const id of ["A", "B", "C"]) g.action(id, "mini-win");
  g.action("D", "mini-loss");
  expect(g.onDeadline!()).toBe(5000);
  expect(g.publicView()).not.toHaveProperty("inventory");
  expect(g.privateView("D")).not.toHaveProperty("exchange");
  expect(g.action("D", "swap-item")).toBe(false);
  expect(g.action("A", "keep-item")).toBe(true);
  expect(g.action("A", "swap-item")).toBe(false);
  expect(g.action("B", "swap-item")).toBe(true);
  expect(g.action("B", "keep-item")).toBe(false);
  expect(g.privateView("B")).not.toHaveProperty("inventory");
  expect(g.privateView("C").exchange).toBe("pending");
  expect(g.stageComplete!()).toBe(false);
  expect(g.onDeadline!()).toBe(quizStageMs.reward);
  expect(g.action("C", "swap-item")).toBe(false);
  expect(g.action("A", "open-reward")).toBe(false);
  expect(g.action("B", "open-reward")).toBe(true);
  expect(g.stageComplete!()).toBe(true);
  g.onDeadline!();
  expect(g.privateView("B").inventory).toBe("shield");
  for (const id of ["A", "C", "D"]) {
    expect(g.privateView(id).inventory).toBe("disrupt");
    expect(g.privateView(id)).not.toHaveProperty("reward");
  }
  g.onDeadline!();
  expect(g.sabotage!("B", "B")).toBe("ok");
  expect(g.sabotage!("A", "B")).toBe("ok");
  expect(g.sabotage!("C", "B")).toBe("cible_prise");
  expect(g.privateView("C").inventory).toBe("disrupt");
});
it("saute la sphère si tous les gagnants conservent leur objet", () => {
  const g = quizSabotage.create(["A", "B"], "fr", {
    directMiniGame: true,
    miniRewards: true,
    testItems: true,
  });
  g.onDeadline!();
  g.action("A", "mini-win");
  g.action("B", "mini-loss");
  g.onDeadline!();
  expect(g.action("A", "keep-item")).toBe(true);
  expect(g.stageComplete!()).toBe(true);
  expect(g.onDeadline!()).toBe(quizStageMs.interlude);
  expect(g.privateView("A").inventory).toBe("disrupt");
});

it("consomme le 50/50 sans dévoiler ni éliminer de choix sur un vrai ou faux", () => {
  const binary = questions.bank.find((q) => q.id === "ssf-vf-BR")!;
  const spy = vi
    .spyOn(questions, "drawQuestions")
    .mockReturnValueOnce([...questions.bank.slice(0, 3), binary]);
  try {
    const game = interlude(["fifty", "disrupt"]);
    expect(game.privateView("0").options).toEqual([]);
    expect(game.sabotage!("0", "0")).toBe("ok");
    expect(game.sabotage!("0", "0")).toBe("objet_indisponible");
    expect(game.sabotage!("1", "0")).toBe("ok");
    expect(game.privateView("0").fiftyMissed).toBeUndefined();
    openAnswers(game);
    const me = quizPrivateView.parse(game.privateView("0"));
    expect(me.inventory).toBeUndefined();
    expect(me.fiftyMissed).toBe(true);
    expect(me.effect).toBe("disrupt");
    expect(me.options).toEqual(game.privateView("1").options);
    expect(me.options.map((o) => o.label).sort()).toEqual(["Faux", "Vrai"]);
    expect(game.privateView("1").fiftyMissed).toBeUndefined();
    expect(game.action("0", binary.id + ":1")).toBe(true);
    expect(game.action("1", binary.id + ":0")).toBe(true);
    game.onDeadline!();
    game.onDeadline!();
    expect(game.publicView().wrong).toBe(1);
  } finally {
    spy.mockRestore();
  }
});
