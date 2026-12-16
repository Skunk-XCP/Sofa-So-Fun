import { it, expect } from "vitest";
import { formatAnswer } from "../apps/server/src/engine/format-answer";
it("groupe les quantités sans modifier les décimales, dates ou références", () => {
  expect(formatAnswer("1000", "Combien ?", "fr")).toBe("1 000");
  expect(formatAnswer("1,000,000 XP", "How many?", "en")).toBe("1 000 000 XP");
  expect(formatAnswer("53,594", "Combien ?", "fr", "53,594")).toBe("53 594");
  expect(formatAnswer("1000,123", "Combien ?", "fr")).toBe("1 000,123");
  expect(formatAnswer("1,234", "Combien ?", "fr", "1.234")).toBe("1,234");
  expect(formatAnswer("2000", "Combien ?", "fr")).toBe("2 000");
  expect(formatAnswer("2000", "En quelle année ?", "fr")).toBe("2000");
  expect(formatAnswer("123456", "Quel code ?", "fr")).toBe("123456");
  expect(formatAnswer("2401 Penitent Tangent", "Quel nom ?", "fr")).toBe(
    "2401 Penitent Tangent",
  );
  expect(formatAnswer("3.14159", "Pi ?", "en")).toBe("3.14159");
});
