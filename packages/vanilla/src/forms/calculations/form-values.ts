/** The other half of the day: AM becomes PM and back. */
export function togglePeriod(period: string): 'AM' | 'PM' {
  return period.trim().toUpperCase() === 'AM' ? 'PM' : 'AM';
}

/** Takes accents and case away, so "acao" finds "Ação". */
export function plainText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Whether a list item's search words hold every word typed, in any order. */
export function matchesFilter(itemWords: string, typed: string): boolean {
  const words = plainText(typed).split(/\s+/).filter(Boolean);
  const target = plainText(itemWords);
  return words.every((word) => target.includes(word));
}

/**
 * What a field's counter says: "N / limit" up to the limit, then how many are too many ("7 a mais"),
 * so the person sees what to cut; the text itself is never cut. A character is a code point.
 */
export function limitCount(
  text: string,
  limit: number,
  overLabel: string,
): { text: string; over: boolean } {
  const length = [...text].length;
  return length > limit
    ? { text: `${length - limit} ${overLabel}`, over: true }
    : { text: `${length} / ${limit}`, over: false };
}
