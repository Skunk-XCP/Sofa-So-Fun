import { it, expect } from "vitest";
import { bank, drawQuestions } from "../apps/server/src/engine/quiz-questions";
it("vérifie les identifiants et les choix de la banque bilingue", () => {
  expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
  for (const locale of ["fr", "en"] as const) {
    expect(new Set(bank.map((q) => q.localized[locale].prompt)).size).toBe(
      bank.length,
    );
    for (const q of bank) {
      const { options } = q.localized[locale];
      expect(new Set(options).size).toBe(4);
      expect(options[q.correct]).toBeTruthy();
    }
  }
});
it("tire quatre questions distinctes de trois thèmes sans modifier la banque", () => {
  for (const draw of [() => 0, (n: number) => n - 1, undefined]) {
    const questions = drawQuestions(draw);
    expect(new Set(questions).size).toBe(4);
    expect(new Set(questions.map((q) => q.theme)).size).toBe(3);
  }
});
