import { describe, expect, test } from 'bun:test';
import { comparisonPage } from './comparison-page.ts';
import { kebabCase } from './kebab-case.ts';
import { referenceMarkup } from './reference-markup.ts';
import { referencePage } from './reference-page.ts';

describe('referenceMarkup', () => {
  test("writes the HTML of Feitio's React components for each set", () => {
    expect(referenceMarkup('button', ['primary', 'small', 'yes', 'disabled'])).toBe(
      '<button class="feitio-button" data-ref data-variant="primary" data-size="small" disabled><svg class="feitio-icon" aria-hidden="true"><use href="#feitio-check"/></svg>Salvar</button>',
    );
    expect(referenceMarkup('button', ['default', 'medium', 'no', 'hover'])).toContain(
      'var(--feitio-shadow-lift)',
    );
    expect(referenceMarkup('input', ['error'])).toContain('aria-invalid="true"');
    expect(referenceMarkup('input', ['focus'])).toContain('outline-offset');
    expect(referenceMarkup('input', ['disabled'])).toContain(' disabled');
    expect(referenceMarkup('checkbox', ['yes', 'disabled'])).toContain('checked disabled');
    expect(referenceMarkup('tag', ['dot-2', 'medium', 'yes'])).toBe(
      '<a class="feitio-tag" data-ref data-dot="2"><span class="dot" aria-hidden="true"></span>Pasta</a>'.replace(
        '<a class',
        '<a href="#" class',
      ),
    );
    expect(referenceMarkup('tag', ['plain', 'small', 'no'])).toContain(
      'data-variant="plain" data-size="small">Novo',
    );
    expect(referenceMarkup('tag', ['warn', 'medium', 'no'])).toContain('#feitio-warn');
    expect(referenceMarkup('notice', ['error'])).toContain('data-status="error"');
    expect(referenceMarkup('notice', ['info'])).not.toContain('data-status');
    expect(referenceMarkup('link-card', ['hover'])).toContain('shadow-lift');
    expect(referenceMarkup('tab-list', ['yes'])).toContain('<span class="count">');
    expect(referenceMarkup('segmented-control', ['2'])).toContain('aria-pressed="true">Semana');
    expect(referenceMarkup('breadcrumbs', ['3'])).toContain('Projetos</a>');
    expect(referenceMarkup('breadcrumbs', ['2'])).toContain('aria-current="page">Projetos');
    expect(referenceMarkup('icon', ['info'])).toContain('#feitio-info');
  });

  test('nothing for a set it does not know', () => {
    expect(referenceMarkup('kanban', [])).toBeUndefined();
  });
});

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
