import { expect, test } from 'bun:test';
import { type TipEvent, type TipState, tipOpen, tipStep } from './infotip-state.ts';

function run(events: TipEvent[], from: TipState = 'closed'): TipState {
  let state = from;
  for (const event of events) state = tipStep(state, event)?.state ?? state;
  return state;
}

test('the pointer resting on the "i" opens it; passing by opens nothing', () => {
  expect(tipStep('closed', 'enter')).toEqual({ state: 'waiting', timer: 'rest' });
  expect(run(['enter', 'rested'])).toBe('hover');
  expect(run(['enter', 'leave'])).toBe('closed');
  expect(tipStep('waiting', 'blur')).toBeUndefined();
  expect(tipStep('waiting', 'enter')).toBeUndefined();
});

test('it stays while the pointer is on the "i" or the bubble, and a second after it leaves both', () => {
  expect(tipStep('hover', 'leave')).toEqual({ state: 'leaving', timer: 'linger' });
  expect(run(['enter', 'rested', 'leave', 'enter'])).toBe('hover');
  expect(run(['enter', 'rested', 'leave', 'left'])).toBe('closed');
  expect(tipStep('hover', 'enter')).toBeUndefined();
  expect(tipStep('leaving', 'blur')).toBeUndefined();
});

test('the keyboard focus opens it at once; leaving it closes it', () => {
  expect(run(['focus'])).toBe('focus');
  expect(run(['enter', 'focus'])).toBe('focus');
  expect(run(['enter', 'rested', 'focus'])).toBe('focus');
  expect(run(['enter', 'rested', 'leave', 'focus'])).toBe('focus');
  expect(run(['focus', 'blur'])).toBe('closed');
  expect(tipStep('focus', 'leave')).toBeUndefined();
  expect(tipStep('focus', 'enter')).toBeUndefined();
  // Enter on the focused "i" closes it.
  expect(run(['focus', 'tap'])).toBe('closed');
});

test('Esc closes it and keeps it closed until the pointer or the focus leaves', () => {
  for (const state of ['waiting', 'hover', 'focus', 'tap', 'leaving'] as TipState[])
    expect(tipStep(state, 'escape')).toEqual({ state: 'dismissed' });
  expect(tipStep('dismissed', 'escape')).toBeUndefined();
  expect(tipStep('dismissed', 'enter')).toBeUndefined();
  expect(tipStep('dismissed', 'rested')).toBeUndefined();
  expect(run(['leave'], 'dismissed')).toBe('closed');
  expect(run(['blur'], 'dismissed')).toBe('closed');
  expect(tipStep('closed', 'escape')).toBeUndefined();
});

test('a tap opens it, a tap again or anywhere else closes it', () => {
  expect(run(['tap'])).toBe('tap');
  expect(run(['tap', 'tap'])).toBe('closed');
  expect(run(['tap', 'outside'])).toBe('closed');
  expect(run(['tap', 'blur'])).toBe('closed');
  expect(tipStep('tap', 'enter')).toBeUndefined();
  expect(run(['enter', 'tap'])).toBe('tap');
  expect(run(['enter', 'rested', 'leave', 'tap'])).toBe('tap');
  expect(run(['enter', 'rested', 'tap'])).toBe('closed');
  expect(run(['tap'], 'dismissed')).toBe('tap');
});

test('a mouse click on the "i" opens it at once', () => {
  expect(run(['press'])).toBe('hover');
  expect(run(['enter', 'press'])).toBe('hover');
  expect(run(['enter', 'rested', 'leave', 'press'])).toBe('hover');
  expect(run(['press'], 'dismissed')).toBe('hover');
  expect(tipStep('hover', 'press')).toBeUndefined();
});

test('another InfoTip opening, or a press elsewhere, closes it', () => {
  for (const state of ['waiting', 'hover', 'focus', 'tap', 'leaving', 'dismissed'] as TipState[]) {
    expect(tipStep(state, 'other')).toEqual({ state: 'closed' });
    expect(tipStep(state, 'outside')).toEqual({ state: 'closed' });
  }
  expect(tipStep('closed', 'other')).toBeUndefined();
  expect(tipStep('closed', 'leave')).toBeUndefined();
});

test('it shows while open by the pointer, the focus or a tap, and while lingering', () => {
  expect(
    ['closed', 'waiting', 'hover', 'focus', 'tap', 'leaving', 'dismissed'].map((s) =>
      tipOpen(s as TipState),
    ),
  ).toEqual([false, false, true, true, true, true, false]);
});
