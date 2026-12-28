import { describe, expect, test } from 'bun:test';
import { comparisonPage } from './comparison-page.ts';
import { kebabCase } from './kebab-case.ts';
import { referencePage } from './reference-page.ts';

describe('referencePage, comparisonPage, kebabCase', () => {
  test('a page with the stylesheets, the sprite and each sample under its id', () => {
    const page = referencePage(['/f/tokens.css'], '<svg/>', [
      { id: 'button--a', html: '<b data-ref>x</b>' },
    ]);
    expect(page).toContain('<link rel="stylesheet" href="file:///f/tokens.css">');
    expect(page).toContain(
      '<div class="sample" id="button--a"><b data-ref="button--a">x</b></div>',
    );
  });

  test('a row per variant, marked when the sizes differ by more than 1.5px', () => {
    const row = {
      name: 'a',
      penpot: '/p.png',
      feitio: '/f.png',
      penpotSize: { width: 10, height: 10 },
      feitioSize: { width: 10, height: 10 },
    };
    expect(comparisonPage('T', [row])).not.toContain('class="off"');
    expect(comparisonPage('T', [{ ...row, penpotSize: { width: 8, height: 10 } }])).toContain(
      'class="off"',
    );
  });

  test('component names as keys', () => {
    expect(kebabCase('SegmentedControl')).toBe('segmented-control');
    expect(kebabCase('Button')).toBe('button');
  });
});
