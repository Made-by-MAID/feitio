import type { ComponentDoc, DraftComponent } from '../data/component-doc.ts';
import { htmlToText } from './html-to-text.ts';

function items(html: string): string[] {
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
    .map(([, inner = '']) => htmlToText(inner))
    .filter(Boolean);
}

/** The docs' demo HTML, with the sprite references made local (the page inlines the sprite). */
function demo(html: string): string {
  return html.replace(/@@BASE@@feitio\/icons\/sprite\.svg#/g, '#').trim();
}

function pairs(html: string): ComponentDoc['pairs'] {
  const side =
    /<div class="(do|dont)">[\s\S]*?<div class="demo">([\s\S]*?)<\/div><p class="why">([\s\S]*?)<\/p>/g;
  const found = [...html.matchAll(side)].map(([, kind = '', inner = '', why = '']) => ({
    kind,
    html: demo(inner),
    why: htmlToText(why),
  }));
  const out: ComponentDoc['pairs'][number][] = [];
  for (let i = 0; i + 1 < found.length; i += 2) {
    const [a, b] = [found[i], found[i + 1]];
    const good = a?.kind === 'do' ? a : b;
    const bad = a?.kind === 'do' ? b : a;
    if (good && bad)
      out.push({ good: { html: good.html, why: good.why }, bad: { html: bad.html, why: bad.why } });
  }
  return out;
}

function anatomy(html: string): ComponentDoc['anatomy'] {
  const parts = html.match(
    /<div class="parts[^"]*"[^>]*>([\s\S]*?)<\/div><ol class="notes">([\s\S]*?)<\/ol>/,
  );
  if (!parts) return undefined;
  return { demo: { html: demo(parts[1] ?? '') }, parts: items(parts[2] ?? '') };
}

function attributes(html: string): ComponentDoc['attributes'] {
  return [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map(([, row = '']) =>
      [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map(([, cell = '']) => htmlToText(cell)),
    )
    .filter((cells) => cells.length >= 3)
    .map(([name = '', values = '', use = '']) => ({ name, values, use }));
}

/** A component's design notes in a language, from its docs page: the lists, the pairs, the anatomy, the attributes. */
export function componentDoc(draft: DraftComponent, lang: string): ComponentDoc {
  const section = (id: string) => draft.sections.find((s) => s.id === id)?.html[lang] ?? '';
  return {
    name: draft.name,
    slug: draft.slug,
    group: draft.group,
    lede: htmlToText(draft.lede[lang] ?? ''),
    when: items(section('when')),
    whenNot: items(section('when-not')),
    states: items(section('states')),
    writing: items(section('writing')),
    accessibility: [...items(section('a11y')), ...items(section('rules'))],
    anatomy: anatomy(section('anatomy')),
    pairs: pairs(section('do-dont')),
    attributes: attributes(section('attributes')),
  };
}
