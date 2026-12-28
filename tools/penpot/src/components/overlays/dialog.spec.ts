import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { child, references, testKit, variant } from '../navigation/test-kit.ts';
import { dialogComponent, dialogSet } from './dialog.ts';

describe('Dialog', async () => {
  const kit = await testKit();
  const set = dialogSet(kit.theme);

  test('lifted paper, 28rem, the question in the h3 type', () => {
    const question = variant(set, 'question', 'default');
    expect(question).toMatchObject({ width: 446, shadows: [{ token: 'shadow.lift' }] });
    expect((question.children[0] as TextNode).style.typography).toBe('typography.h3');
    expect(child(question, 'action').fill?.token).toBe('color.accent');
  });

  test('Cancel focused; wine to destroy; the word to type keeps the action off until typed', () => {
    expect(child(variant(set, 'question', 'focus'), 'cancel').halo).toBeDefined();
    expect(child(variant(set, 'danger', 'default'), 'action').stroke?.paint.token).toBe(
      'color.error',
    );
    expect(child(variant(set, 'confirm', 'default'), 'action').stroke?.style).toBe('dashed');
    const typed = variant(set, 'confirm-typed', 'default');
    expect(child(typed, 'action').stroke?.style).toBe('solid');
    expect((child(typed, 'value') as unknown as TextNode).text).toBe('delete');
    const html = references(dialogComponent, kit);
    expect(html[3]).toContain(' disabled');
    expect(html[4]).toContain('value="delete"');
  });
});
