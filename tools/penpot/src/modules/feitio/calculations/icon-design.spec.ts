import { describe, expect, test } from 'bun:test';
import type { PathNode } from '../../design/data/node.ts';
import { iconDesign } from './icon-design.ts';

const icon = {
  name: 'check',
  strokeWidth: 2.4,
  paths: [
    { d: 'M4 12L10 18', filled: false },
    { d: 'M12 2h2v2h-2z', filled: true },
  ],
};
const ink = { value: { hex: '#000000', opacity: 1 }, token: 'color.text' };
const orange = { value: { hex: '#ff6600', opacity: 1 }, token: 'color.accent' };

describe('iconDesign', () => {
  test('the main: a 24px board, each path at its own box, lines with round ends', () => {
    const main = iconDesign(icon, 24, ink);
    expect(main).toMatchObject({ key: 'icon', name: 'check', width: 24, height: 24 });
    expect(main).not.toHaveProperty('instanceOf');
    const [stroke, dot] = main.children as PathNode[];
    expect(stroke).toMatchObject({ d: 'M0 0L6 6', at: { x: 4, y: 12 }, width: 6, height: 6 });
    expect(stroke?.stroke).toMatchObject({ width: { value: 2.4 }, cap: 'round', paint: ink });
    expect(dot).toMatchObject({ fill: ink, name: 'dot' });
    expect(stroke).not.toHaveProperty('touched');
  });

  test('an instance at half size in another colour: scaled, and its paths marked as changed', () => {
    const copy = iconDesign(icon, 12, orange, { key: 'lead', instance: true });
    expect(copy).toMatchObject({
      key: 'lead',
      name: 'Icon / check',
      instanceOf: 'icon/check',
      width: 12,
    });
    const [stroke, dot] = copy.children as PathNode[];
    expect(stroke).toMatchObject({ at: { x: 2, y: 6 }, width: 3, touched: ['stroke-group'] });
    expect(stroke?.stroke?.width.value).toBe(1.2);
    expect(dot?.touched).toEqual(['fill-group']);
  });

  test('an instance just like its main changes nothing', () => {
    const copy = iconDesign(icon, 24, ink, { instance: true });
    expect(copy.children[0]).not.toHaveProperty('touched');
  });
});
