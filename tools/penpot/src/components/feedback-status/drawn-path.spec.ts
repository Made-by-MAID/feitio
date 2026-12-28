import { describe, expect, test } from 'bun:test';
import { drawnPath } from './drawn-path.ts';

const ink = { value: { hex: '#2d211a', opacity: 1 }, token: 'color.text' };

describe('drawnPath', () => {
  test('a line placed at its bounds, its width scaled, round ends', () => {
    const path = drawnPath('l', 'M2 4 L10 4', ink, 2, { scale: 2, x: 1 });
    expect(path).toMatchObject({ at: { x: 5, y: 8 }, width: 16, stroke: { cap: 'round' } });
    expect(path.stroke?.width.value).toBe(4);
    expect(path.d).toBe('M0 0L16 0');
  });

  test('turned about a point before it is scaled', () => {
    const path = drawnPath('l', 'M0 0 L10 0', ink, 1, { rotate: { degrees: 90, x: 0, y: 0 } });
    expect(path.at?.x).toBeCloseTo(0);
    expect(path.height).toBeCloseTo(10);
  });
});
