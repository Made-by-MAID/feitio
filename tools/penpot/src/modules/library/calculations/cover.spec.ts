import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../../test-support/feitio-fixture.ts';
import { libraryFiles } from '../../catalog/data/library-files.ts';
import type { FrameNode, TextNode } from '../../design/data/node.ts';
import { cover } from './cover.ts';

describe('cover', async () => {
  const { theme } = await feitioFixture();
  const measure = (t: string, style: { size: number }) => t.length * style.size * 0.5;
  const file = libraryFiles[1] as (typeof libraryFiles)[number];

  test('a 1920×1080 board that is the file thumbnail, the name on two lines at "&", the colour field on the right', () => {
    const hero = {
      design: {
        kind: 'ellipse' as const,
        key: 'h',
        name: 'h',
        h: 'fix' as const,
        v: 'fix' as const,
        width: 10,
        height: 10,
        fill: theme.color('text'),
      },
      at: { x: 5, y: 6 },
    };
    const board = cover(theme, file, [hero], measure);
    expect(board).toMatchObject({ width: 1920, height: 1080, thumbnail: true, clip: true });
    const [words, , field] = board.children as [FrameNode, TextNode, FrameNode];
    expect((words.children[1] as TextNode).text).toBe('Actions &\nInputs');
    expect(field).toMatchObject({ fill: { token: `color.${file.colour}` }, clip: true });
    expect(field.children[0]).toMatchObject({ at: { x: 5, y: 6 } });
  });

  test('a long name gets a smaller size so it fits its column', () => {
    const big = cover(theme, { ...file, name: 'Feitio · Short' }, [], measure);
    const long = cover(theme, { ...file, name: 'Feitio · A very very long name' }, [], measure);
    const size = (b: FrameNode) =>
      ((b.children[0] as FrameNode).children[1] as TextNode).style.size;
    expect(size(long)).toBeLessThan(size(big));
  });
});
