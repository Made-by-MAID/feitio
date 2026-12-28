import { describe, expect, test } from 'bun:test';
import type { DraftComponent } from '../data/component-doc.ts';
import { componentDoc } from './component-doc.ts';
import { htmlToText } from './html-to-text.ts';

function section(id: string, en: string) {
  return { id, title: { en: id }, html: { en, pt: '' } };
}

const draft: DraftComponent = {
  name: 'Button',
  slug: 'button',
  group: 'actions',
  lede: { en: 'A button <em>performs</em> an action.' },
  sections: [
    section('when', '<ul><li><strong>Save:</strong> here.</li><li>Main action.</li></ul>'),
    section('when-not', '<ul><li>To go elsewhere: a Link.</li></ul>'),
    section('a11y', '<ul><li>A real <code>&lt;button&gt;</code>.</li></ul>'),
    section(
      'anatomy',
      '<div class="sketch-anatomy"><div class="parts demo" inert><button class="feitio-button" data-part="1"><svg><use href="@@BASE@@feitio/icons/sprite.svg#feitio-plus"/></svg>New</button></div><ol class="notes"><li data-note="1"><span><strong>Box:</strong> the line.</span></li></ol></div>',
    ),
    section(
      'do-dont',
      '<div class="pair"><div class="do"><p class="verdict">Do</p><div class="demo"><span class="feitio-button">Save</span></div><p class="why"><span>Verb and object.</span></p></div><div class="dont"><p class="verdict">Don’t</p><div class="demo"><span class="feitio-button">OK</span></div><p class="why"><span>Says nothing.</span></p></div></div>',
    ),
    section(
      'attributes',
      '<table><tr><th>x</th></tr><tr><td><code>data-size</code></td><td><code>"small"</code></td><td><span>Small.</span></td></tr></table>',
    ),
  ],
};

describe('componentDoc', () => {
  const doc = componentDoc(draft, 'en');

  test('the lede and the lists, as plain words', () => {
    expect(doc.lede).toBe('A button performs an action.');
    expect(doc.when).toEqual(['Save: here.', 'Main action.']);
    expect(doc.whenNot).toEqual(['To go elsewhere: a Link.']);
    expect(doc.accessibility).toEqual(['A real <button>.']);
    expect(doc.states).toEqual([]);
  });

  test('the anatomy: its demo with the sprite made local, and the numbered parts', () => {
    expect(doc.anatomy?.demo.html).toContain('href="#feitio-plus"');
    expect(doc.anatomy?.parts).toEqual(['Box: the line.']);
  });

  test('do and don’t, side by side, and the attributes', () => {
    expect(doc.pairs).toEqual([
      {
        good: { html: '<span class="feitio-button">Save</span>', why: 'Verb and object.' },
        bad: { html: '<span class="feitio-button">OK</span>', why: 'Says nothing.' },
      },
    ]);
    expect(doc.attributes).toEqual([{ name: 'data-size', values: '"small"', use: 'Small.' }]);
  });

  test('a page without anatomy or pairs', () => {
    const plain = componentDoc({ ...draft, sections: [] }, 'en');
    expect(plain.anatomy).toBeUndefined();
    expect(plain.pairs).toEqual([]);
    expect(componentDoc({ ...draft, lede: {} }, 'en').lede).toBe('');
  });

  test('a don’t written before its do is still a pair', () => {
    const swapped = componentDoc(
      {
        ...draft,
        sections: [
          section(
            'do-dont',
            '<div class="dont"><div class="demo">B</div><p class="why">bad</p></div><div class="do"><div class="demo">A</div><p class="why">good</p></div>',
          ),
        ],
      },
      'en',
    );
    expect(swapped.pairs[0]?.good.why).toBe('good');
  });

  test('htmlToText decodes the entities the docs use', () => {
    expect(htmlToText('a&amp;b &quot;c&quot; &#39;d&#39;&nbsp;e &copy;')).toBe(
      'a&b "c" \'d\' e &copy;',
    );
  });
});
