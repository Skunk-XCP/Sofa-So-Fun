// Keep precision and fractional digits, even for values outside Number's range.
export function formatAnswer(
  label: string,
  prompt: string,
  locale: "fr" | "en",
  english?: string,
) {
  if (
    /\bcode\b|matricule|numéro de prisonnier|prisoner number|keypad|désignation|designation|what numbers did|what digits|quels chiffres|serial number|numéro de série|norme européenne|european standard/i.test(
      prompt,
    )
  )
    return label;
  const quantity =
    /combien|how many|how much|nombre|number of|quantit|valeur|vitesse|speed|diam[eè]|exposant|exponent|chiffre romain|roman numeral|maximum|smallest number|temp[eé]rature|height|\btaille|price|cost|longueur|distance|population|area of|amount of/i.test(
      prompt,
    );
  const date =
    /quelle(?:s)? année|which year|what year|quand|^when |unix time/i.test(
      prompt,
    );
  const grouped = locale === "en" || /\d,\d{3}(?!\d)/.test(english ?? "");
  return label.replace(
    /(?<![\p{L}\d.,:/])(?:\d{1,3}(?:[ ,\u00a0\u202f]\d{3})+|\d{4,})(?![\p{L}\d]|:\d)/gu,
    (token: string, offset: number) => {
      if (token.includes(",") && !grouped) return token;
      const digits = token.replace(/\D/g, "");
      const before = label.slice(0, offset);
      const unit =
        /^\s*(?:(?:km|m|kg|ft|mph|XP|pieds|feet)\b|€|%|°)/i.test(
          label.slice(offset + token.length),
        ) || /[$€£]\s*$/.test(before);
      if (digits.startsWith("0") || /[\p{L}\d]-$/u.test(before)) return token;
      if (!unit && token === digits) {
        if (date && digits.length === 4) return token;
        if (
          !quantity &&
          (before.trim() ||
            label
              .slice(offset + token.length)
              .trim()
              .match(/^\p{L}/u) ||
            (digits.length === 4 && +digits >= 1100 && +digits <= 2100))
        )
          return token;
      }
      return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
    },
  );
}
