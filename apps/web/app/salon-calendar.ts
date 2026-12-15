export const themes = [
  "classic",
  "christmas",
  "new-year",
  "halloween",
  "lunar",
  "spring",
  "summer",
] as const;
export type Theme = (typeof themes)[number];

// Civil dates for the French calendar. Sources and update procedure in docs/Recette-salon.md.
const events: Record<
  number,
  { lunar: number; spring: number; summer: number } | undefined
> = {
  2026: { lunar: 217, spring: 320, summer: 621 },
  2027: { lunar: 206, spring: 320, summer: 621 },
  2028: { lunar: 126, spring: 320, summer: 620 },
  2029: { lunar: 213, spring: 320, summer: 621 },
  2030: { lunar: 202, spring: 320, summer: 621 },
  2031: { lunar: 123, spring: 320, summer: 621 },
};
const paris = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function themeAt(instant: Date): Theme {
  const parts = paris.formatToParts(instant);
  const number = (field: string) =>
    Number(parts.find((p) => p.type === field)?.value);
  const year = number("year"),
    month = number("month"),
    day = number("day");
  const date = month * 100 + day;
  if (date >= 1230 || date <= 105) return "new-year";
  if (date >= 1201) return "christmas";
  if (date >= 1015 && date <= 1101) return "halloween";
  const dates = events[year];
  if (dates) {
    // Compare calendar days, including both endpoints, across month and DST boundaries.
    const today = Date.UTC(year, month - 1, day);
    for (const theme of ["lunar", "spring", "summer"] as const) {
      const event = dates[theme];
      const eventDay = Date.UTC(year, Math.floor(event / 100) - 1, event % 100);
      const daysSince = (today - eventDay) / 86400000;
      if (
        theme === "lunar"
          ? Math.abs(daysSince) <= 7
          : daysSince >= 0 && daysSince < 14
      )
        return theme;
    }
  }
  return "classic";
}
