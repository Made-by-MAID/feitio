import { describe, expect, test } from 'bun:test';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { child, references, testKit, variant } from '../navigation/test-kit.ts';
import { drawerComponent, drawerSet, scrimSet } from './drawer.ts';

describe('Drawer', async () => {
  const kit = await testKit();
  const set = drawerSet(kit.theme, kit.icon('close'));

  test('from each edge, its ink line toward the screen', () => {
    expect(set.properties).toEqual(['Side', 'Title', 'Footer']);
    const end = variant(set, 'end', 'yes', 'yes');
    expect(end).toMatchObject({ width: 320, height: 480, fill: { token: 'color.surface' } });
    expect((end.children[0] as FrameNode).key).toBe('edge');
    expect((variant(set, 'start', 'yes', 'yes').children[1] as FrameNode).key).toBe('edge');
    expect(variant(set, 'bottom', 'yes', 'yes').layout?.dir).toBe('column');
    expect((variant(set, 'top', 'yes', 'no').children[1] as FrameNode).key).toBe('edge');
  });

  test('a title with a hairline under it, or only Close; a footer with its action, or none', () => {
    expect(child(variant(set, 'end', 'yes', 'yes'), 'header-rule')).toBeDefined();
    const bare = variant(set, 'end', 'no', 'no');
    expect(() => child(bare, 'title')).toThrow();
    expect(() => child(bare, 'footer')).toThrow();
    expect(child(bare, 'body').layout?.padding[0].value).toBe(0);
    const html = references(drawerComponent, kit);
    expect(html[1]).not.toContain('drawer-footer');
    expect(html[3]).toContain('data-side="bottom"');
  });

  test('the scrim: the shadow colour at 45%', () => {
    expect(scrimSet(kit.theme).variants[0]?.design.fill?.value.opacity).toBe(0.45);
  });
});
