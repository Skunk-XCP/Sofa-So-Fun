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
      expect([2, 4]).toContain(options.length);
      expect(new Set(options).size).toBe(options.length);
      expect(options.length).toBe(q.localized.en.options.length);
      expect(options[q.correct]).toBeTruthy();
    }
  }
});
it("tire quatre questions distinctes de trois thèmes sans modifier la banque", () => {
  for (const draw of [() => 0, (n: number) => n - 1, undefined]) {
    const questions = drawQuestions("fr", undefined, draw);
    expect(new Set(questions).size).toBe(4);
    expect(new Set(questions.map((q) => q.theme)).size).toBe(3);
  }
});

it("réserve les questions locales au pays et à la langue autorisés même après traduction", () => {
  const snl = {
    ...bank[0],
    id: "snl",
    audience: "US" as const,
    localized: {
      fr: {
        ...bank[0].localized.fr,
        prompt: "Saturday Night Live en français ?",
      },
      en: { ...bank[0].localized.en, prompt: "Saturday Night Live?" },
    },
  };
  const source = [
    { ...snl, id: "pending", review: "pending" as const },
    { ...snl, id: "unknown", audience: null },
    snl,
    { ...snl, id: "france", audience: "FR" as const },
    ...bank,
  ];
  const first = () => 0;
  for (const [lang, market] of [
    ["fr", "FR"],
    ["fr", "US"],
    ["en", "GB"],
    ["en", undefined],
    ["fr", undefined],
  ] as const) {
    const deck = drawQuestions(lang, market, first, source);
    expect(deck.some((q) => q.id === "snl")).toBe(false);
    expect(
      deck.filter((q) => q.audience !== "international").map((q) => q.id),
    ).toEqual(market === "FR" ? ["france"] : []);
  }
  expect(drawQuestions("en", "US", first, source)[0].id).toBe("snl");
  expect(() =>
    drawQuestions("fr", "FR", first, [snl, ...bank.slice(0, 3)]),
  ).toThrow(/Insufficient/);
});
