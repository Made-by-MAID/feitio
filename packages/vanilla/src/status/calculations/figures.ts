/** How a part of a SegmentedBar is colored: ink, soft ink, orange or a status; "other" is the rest. */
export type SegmentTone = 'ink' | 'soft' | 'accent' | 'ok' | 'warn' | 'error' | 'other';

/** A part of a whole: its name, its number, the number as read (optional) and its color. */
export interface SegmentPart {
  label: string;
  value: number;
  valueText?: string;
  tone: SegmentTone;
}

/** A part with its place in the bar: its share (0 to 1), where it starts, and its rounded percent. */
export interface SegmentShare extends SegmentPart {
  share: number;
  start: number;
  percent: number;
}

/** The most parts a SegmentedBar draws: past it, the rest is "Other". */
export const MAX_PARTS = 5;

/** How much of a bar a value fills, from 0 to 1: never past the ends; 0 for what is not a number. */
export function barShare(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(1, Math.max(0, value / max));
}

/** A share as the width of a bar: a percentage with two decimals at most. */
export function barWidth(share: number): string {
  return `${Math.round(share * 10_000) / 100}%`;
}

/**
 * Each part's share of the whole and where it starts, with percents rounded so they add up to 100
 * (the largest remainders round up). Past five parts, the fifth on become one, named by otherLabel.
 */
export function segmentShares(parts: readonly SegmentPart[], otherLabel: string): SegmentShare[] {
  const kept: SegmentPart[] =
    parts.length > MAX_PARTS
      ? [
          ...parts.slice(0, MAX_PARTS - 1),
          {
            label: otherLabel,
            value: parts.slice(MAX_PARTS - 1).reduce((sum, part) => sum + part.value, 0),
            tone: 'other',
          },
        ]
      : [...parts];
  const total = kept.reduce((sum, part) => sum + Math.max(0, part.value), 0);
  const shares = kept.map((part) => (total > 0 ? Math.max(0, part.value) / total : 0));
  const floors = shares.map((share) => Math.floor(share * 100));
  let left = total > 0 ? 100 - floors.reduce((sum, n) => sum + n, 0) : 0;
  const byRemainder = shares
    .map((share, index) => ({ index, remainder: share * 100 - (floors[index] ?? 0) }))
    .sort((a, b) => b.remainder - a.remainder);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    floors[index] = (floors[index] ?? 0) + 1;
    left -= 1;
  }
  let start = 0;
  return kept.map((part, index) => {
    const share = shares[index] ?? 0;
    const placed = { ...part, share, start, percent: floors[index] ?? 0 };
    start += share;
    return placed;
  });
}

/** The initials of a name: the first letters of its first and last words, in capitals. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = [...(words[0] ?? '')][0] ?? '';
  const last = words.length > 1 ? ([...(words[words.length - 1] ?? '')][0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}
