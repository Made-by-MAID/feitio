/**
 * Where an InfoTip is: closed; the pointer resting on the "i" (waiting); open by the pointer (hover),
 * by the keyboard's focus (focus) or by a tap (tap); open while the pointer is away (leaving); or
 * closed by Esc and kept closed until the pointer and the focus go (dismissed).
 */
export type TipState = 'closed' | 'waiting' | 'hover' | 'focus' | 'tap' | 'leaving' | 'dismissed';

/**
 * What happens to it: the pointer enters or leaves the "i" or the bubble; it rested; it was away long
 * enough (left); the keyboard's focus comes or goes; Esc; a tap (or Enter) on the "i"; a mouse click
 * on it (press); a press elsewhere (outside); another InfoTip opened (other).
 */
export type TipEvent =
  | 'enter'
  | 'leave'
  | 'rested'
  | 'left'
  | 'focus'
  | 'blur'
  | 'escape'
  | 'tap'
  | 'press'
  | 'outside'
  | 'other';

/** The next state and the clock to start (rest or linger); undefined when the event changes nothing. */
export interface TipStep {
  state: TipState;
  timer?: 'rest' | 'linger';
}

const OPEN: readonly TipState[] = ['hover', 'focus', 'tap', 'leaving'];

/** Whether the bubble shows in this state. */
export function tipOpen(state: TipState): boolean {
  return OPEN.includes(state);
}

/** Every open or waiting state closes on a press elsewhere or when another InfoTip opens. */
function common(state: TipState, event: TipEvent): TipStep | undefined {
  if (state === 'closed') return undefined;
  if (event === 'outside' || event === 'other') return { state: 'closed' };
  if (event === 'escape' && state !== 'dismissed') return { state: 'dismissed' };
  return undefined;
}

/**
 * The InfoTip's rules (WCAG 1.4.13): it opens after the pointer rests on the "i", at once on the
 * keyboard's focus, on a tap; it stays while the pointer is on the "i" or the bubble and a while after;
 * Esc closes it without moving anything, and it stays closed until the pointer and the focus leave.
 */
export function tipStep(state: TipState, event: TipEvent): TipStep | undefined {
  const shared = common(state, event);
  if (shared) return shared;
  switch (state) {
    case 'closed':
      if (event === 'enter') return { state: 'waiting', timer: 'rest' };
      if (event === 'focus') return { state: 'focus' };
      if (event === 'tap') return { state: 'tap' };
      if (event === 'press') return { state: 'hover' };
      return undefined;
    case 'waiting':
      if (event === 'leave') return { state: 'closed' };
      if (event === 'rested' || event === 'press') return { state: 'hover' };
      if (event === 'focus') return { state: 'focus' };
      if (event === 'tap') return { state: 'tap' };
      return undefined;
    case 'hover':
      if (event === 'leave') return { state: 'leaving', timer: 'linger' };
      if (event === 'focus') return { state: 'focus' };
      if (event === 'tap') return { state: 'closed' };
      return undefined;
    case 'leaving':
      if (event === 'enter' || event === 'press') return { state: 'hover' };
      if (event === 'left') return { state: 'closed' };
      if (event === 'focus') return { state: 'focus' };
      if (event === 'tap') return { state: 'tap' };
      return undefined;
    case 'focus':
      if (event === 'blur' || event === 'tap') return { state: 'closed' };
      return undefined;
    case 'tap':
      if (event === 'tap' || event === 'blur') return { state: 'closed' };
      return undefined;
    default:
      // dismissed: back to closed when the pointer or the focus goes; a tap or a click opens it again.
      if (event === 'leave' || event === 'blur') return { state: 'closed' };
      if (event === 'tap') return { state: 'tap' };
      if (event === 'press') return { state: 'hover' };
      return undefined;
  }
}
