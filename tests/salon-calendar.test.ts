import { readdirSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { themeAt, themes } from "../apps/web/app/salon-calendar";
describe("Calendrier du salon", () => {
  it.each([
    ["2026-12-29", "christmas"],
    ["2026-12-30", "new-year"],
    ["2027-01-05", "new-year"],
    ["2027-01-06", "classic"],
    ["2027-01-29", "classic"],
    ["2027-01-30", "lunar"],
    ["2027-02-13", "lunar"],
    ["2027-02-14", "classic"],
    ["2027-03-12", "classic"],
    ["2027-03-13", "spring"],
    ["2027-03-27", "spring"],
    ["2027-03-28", "classic"],
    ["2027-06-13", "classic"],
    ["2027-06-14", "summer"],
    ["2027-06-28", "summer"],
    ["2027-06-29", "classic"],
    ["2028-06-13", "summer"],
    ["2028-06-27", "summer"],
    ["2028-06-28", "classic"],
    ["2027-10-14", "classic"],
    ["2027-10-15", "halloween"],
    ["2027-11-01", "halloween"],
    ["2027-11-02", "classic"],
    ["2027-11-30", "classic"],
    ["2027-12-01", "christmas"],
  ])("%s → %s", (day, theme) => {
    expect(themeAt(new Date(day + "T12:00:00Z"))).toBe(theme);
  });
  it("revient au classique à minuit en France, même à l’heure d’été", () => {
    expect(themeAt(new Date("2027-06-28T21:59:59Z"))).toBe("summer");
    expect(themeAt(new Date("2027-06-28T22:00:00Z"))).toBe("classic");
  });
  it("limite chaque saison à quinze dates par an", () => {
    for (let year = 2026; year <= 2031; year++) {
      const dates = Array.from({ length: 365 }, (_, day) =>
        themeAt(new Date(Date.UTC(year, 0, 1 + day, 12))),
      );
      for (const theme of ["spring", "summer", "lunar"])
        expect(dates.filter((t) => t === theme)).toHaveLength(15);
    }
  });
});

it("fournit les mêmes 102 vues pour chaque décor du calendrier", () => {
  const root = new URL("../apps/web/app/salon/", import.meta.url);
  const frames = (folder: URL) =>
    readdirSync(folder)
      .filter((file) => file.endsWith(".webp"))
      .sort();
  const expected = frames(root);
  expect(expected).toHaveLength(102);
  for (const theme of themes) {
    if (theme !== "christmas")
      expect(frames(new URL(theme + "/", root)), theme).toEqual(expected);
  }
});
