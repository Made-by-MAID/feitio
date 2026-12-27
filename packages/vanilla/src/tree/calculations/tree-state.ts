/** A group's checkbox from its items: on when all are, off when none (or no item) is, mixed between. */
export function groupState(items: boolean[]): 'on' | 'off' | 'mixed' {
  const on = items.filter(Boolean).length;
  if (on === 0) return 'off';
  return on === items.length ? 'on' : 'mixed';
}
