import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { stepperComponent, stepperSet } from './stepper.ts';

describe('stepperSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = stepperSet(theme, icons.get('check') as Icon);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;
  const markOf = (step: FrameNode, down: boolean) =>
    (down ? step.children[0] : (step.children[0] as FrameNode).children[0]) as FrameNode;

  test('across and down, in progress or failed', () => {
    expect(set.properties).toEqual(['Orientation', 'Progress']);
    expect(set.variants).toHaveLength(4);
  });

  test('across: a line to the next step but after the last; the steps share the width', () => {
    const steps = find('across', 'current').children as FrameNode[];
    expect(steps.every((s) => s.h === 'fill')).toBe(true);
    expect(((steps[0] as FrameNode).children[0] as FrameNode).children[1]).toMatchObject({
      key: 'line',
      fill: { token: 'color.line' },
    });
    expect(((steps[3] as FrameNode).children[0] as FrameNode).children).toHaveLength(1);
  });

  test('done is inked with a check; current ringed in accent; upcoming light; error in wine', () => {
    const steps = find('across', 'current').children as FrameNode[];
    const done = markOf(steps[0] as FrameNode, false);
    expect(done.fill?.token).toBe('color.text');
    expect((done.children[0] as FrameNode).instanceOf).toBe('icon/check');
    const current = markOf(steps[2] as FrameNode, false);
    expect(current.stroke?.paint.token).toBe('color.accent');
    expect(current.halo?.paint.token).toBe('color.surface');
    expect(markOf(steps[3] as FrameNode, false).stroke?.paint.token).toBe('color.line');
    const failed = find('down', 'error').children[2] as FrameNode;
    expect(markOf(failed, true).stroke?.paint.token).toBe('color.error');
    expect(((failed.children[1] as FrameNode).children[0] as TextNode).style.color.token).toBe(
      'color.error',
    );
  });

  test('the reference marks the current step and the orientation', () => {
    expect(stepperComponent.reference('stepper', ['down', 'current'])).toContain(
      'data-orientation="down"',
    );
    expect(stepperComponent.reference('stepper', ['across', 'error'])).toContain('>!</span>');
  });
});
