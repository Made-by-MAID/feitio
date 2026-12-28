import { describe, expect, test } from 'bun:test';
import { mixPaint } from './mix-paint.ts';

const ink = { value: { hex: '#2d211a', opacity: 1 }, token: 'color.text' };
const paper = { value: { hex: '#f8f1e5', opacity: 1 }, token: 'color.surface' };

describe('mixPaint', () => {
  test('with transparent: the same colour at a share of its opacity, no token', () => {
    expect(mixPaint(ink, 0.08)).toEqual({ value: { hex: '#2d211a', opacity: 0.08 } });
  });

  test('all of one colour gives it back; a share lands between the two', () => {
    expect(mixPaint(ink, 1, paper).value).toEqual({ hex: '#2d211a', opacity: 1 });
    expect(mixPaint(ink, 0, paper).value).toEqual({ hex: '#f8f1e5', opacity: 1 });
    const half = mixPaint(ink, 0.5, paper);
    const grey = Number.parseInt(half.value.hex.slice(1, 3), 16);
    expect(grey).toBeGreaterThan(0x2d);
    expect(grey).toBeLessThan(0xf8);
    expect(half.token).toBeUndefined();
  });

  test('a hue across 0°: the short way round', () => {
    const wine = { value: { hex: '#9b2c3c', opacity: 1 } };
    const red = { value: { hex: '#a5332b', opacity: 1 } };
    const mid = mixPaint(wine, 0.5, red).value.hex;
    expect(Number.parseInt(mid.slice(1, 3), 16)).toBeGreaterThan(0x90);
  });
});
