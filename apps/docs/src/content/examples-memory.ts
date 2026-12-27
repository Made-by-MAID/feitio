import Heading from '@feitio/astro/Heading.astro';
import InfoTip from '@feitio/astro/InfoTip.astro';
import Inline from '@feitio/astro/Inline.astro';
import Tree from '@feitio/astro/Tree.astro';
import type { TreeNode } from '@feitio/vanilla/treeview/source';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/**
 * The live examples of the Memory pages' components (InfoTip and Tree), rendered by the components
 * themselves. The tree is a memory like MAID's: folders of Markdown notes.
 */

/** The words of a Tree, in the page's language. */
export function treeWords(lang: Locale) {
  return {
    items: w('{n} itens', '{n} items', '{n} elementos', '{n} éléments', '{n} Einträge')[lang],
    item: w('{n} item', '{n} item', '{n} elemento', '{n} élément', '{n} Eintrag')[lang],
    empty: w('Nada aqui.', 'Nothing here.', 'Nada aquí.', 'Rien ici.', 'Hier ist nichts.')[lang],
    none: w(
      'Nada encontrado para “{query}”.',
      'Nothing found for “{query}”.',
      'Nada encontrado para «{query}».',
      'Rien trouvé pour « {query} ».',
      'Nichts gefunden für „{query}“.',
    )[lang],
  };
}

/** A file of the demo memory: a link to its example's heading. */
function note(id: string, name: string): TreeNode {
  return { id, name, href: `#${id}` };
}

/** The demo memory: tasks open on the current file, the other folders closed, inbox empty. */
export function memoryTree(lang: Locale): TreeNode[] {
  return [
    {
      id: 'tasks',
      name: 'tasks/',
      count: 101,
      children: [
        {
          id: 'done',
          name: 'done/',
          count: 14,
          children: [note('done-2026-11', '2026-11.md'), note('done-2026-12', '2026-12.md')],
        },
        note('tasks-readme', 'README.md'),
        note('fluxo', 'fluxo-automatico-dos-posts-linkedin.md'),
        note('publicacao', 'publicacao-automatica-no-linkedin.md'),
        note('codex', 'codex.md'),
      ],
    },
    {
      id: 'career',
      name: 'career/',
      count: 110,
      children: [
        {
          id: 'linkedin',
          name: 'linkedin/',
          count: 9,
          children: [note('posts-readme', 'posts/README.md'), note('rules', 'posts/rules.md')],
        },
        note('cv', 'cv.md'),
      ],
    },
    {
      id: 'people',
      name: 'people/',
      count: 20,
      children: [note('ana', 'ana.md'), note('bruno', 'bruno.md')],
    },
    {
      id: 'inbox',
      name: 'inbox/',
      count: 0,
      children: [],
      empty: w(
        'Nada aqui: o que chega é movido pela curadoria.',
        'Nothing here: what comes in is moved by the curation.',
        'Nada aquí: lo que llega lo mueve la curaduría.',
        'Rien ici : ce qui arrive est déplacé par la curation.',
        'Hier ist nichts: Was ankommt, verschiebt die Kuration.',
      )[lang],
    },
  ];
}

/** The tree's name, in the page's language. */
export function memoryLabel(lang: Locale): string {
  return w('Memória', 'Memory', 'Memoria', 'Mémoire', 'Gedächtnis')[lang];
}

/** A heading with its InfoTip beside it. */
async function headingWithTip(
  lang: Locale,
  id: string,
  heading: string,
  text: string,
): Promise<string> {
  const tip = await renderHtml(InfoTip, {
    id,
    heading,
    text,
    words: {
      about: w(
        'Sobre {heading}',
        'About {heading}',
        'Acerca de {heading}',
        'À propos de {heading}',
        'Über {heading}',
      )[lang],
    },
  });
  const title = await renderHtml(Heading, { level: 3 }, heading);
  return renderHtml(Inline, { gap: 2 }, title + tip);
}

export async function memoryExamples(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string> | undefined> {
  if (slug === 'infotip')
    return {
      'infotip-heading': await headingWithTip(
        lang,
        'ex-tip-close',
        w(
          'Perto no sentido',
          'Close in meaning',
          'Cerca en sentido',
          'Proche par le sens',
          'Inhaltlich nah',
        )[lang],
        w(
          'Notas que falam das mesmas coisas, com ou sem link. O número é o quão perto, de 0 a 1.',
          'Notes that talk about the same things, with or without a link. The number is how close, from 0 to 1.',
          'Notas que hablan de las mismas cosas, con o sin enlace. El número es cuán cerca, de 0 a 1.',
          'Des notes qui parlent des mêmes choses, avec ou sans lien. Le nombre dit à quel point, de 0 à 1.',
          'Notizen, die von denselben Dingen sprechen, mit oder ohne Link. Die Zahl sagt, wie nah, von 0 bis 1.',
        )[lang],
      ),
      'infotip-two':
        (await headingWithTip(
          lang,
          'ex-tip-links',
          w('Links', 'Links', 'Enlaces', 'Liens', 'Links')[lang],
          w(
            'As notas que esta cita e as que a citam. Um link para nota nenhuma aparece em vinho.',
            'The notes this one cites and the ones that cite it. A link to no note shows in wine.',
            'Las notas que esta cita y las que la citan. Un enlace a ninguna nota aparece en vino.',
            'Les notes que celle-ci cite et celles qui la citent. Un lien vers aucune note apparaît en lie-de-vin.',
            'Die Notizen, die diese zitiert, und die, die sie zitieren. Ein Link ins Leere erscheint in Weinrot.',
          )[lang],
        )) +
        (await headingWithTip(
          lang,
          'ex-tip-history',
          w('Histórico', 'History', 'Historial', 'Historique', 'Verlauf')[lang],
          w(
            'Cada versão salva desta nota, da mais nova para a mais antiga.',
            'Every saved version of this note, newest first.',
            'Cada versión guardada de esta nota, de la más nueva a la más antigua.',
            'Chaque version enregistrée de cette note, de la plus récente à la plus ancienne.',
            'Jede gespeicherte Fassung dieser Notiz, die neueste zuerst.',
          )[lang],
        )),
    };
  if (slug === 'tree') {
    const nodes = memoryTree(lang);
    const common = { label: memoryLabel(lang), nodes, words: treeWords(lang), sprite };
    return {
      'tree-memory': await renderHtml(Tree, { ...common, id: 'ex-tree-memory', current: 'fluxo' }),
      'tree-filter': await renderHtml(Tree, {
        ...common,
        id: 'ex-tree-filter',
        filter: 'linkedin',
      }),
      'tree-none': await renderHtml(Tree, { ...common, id: 'ex-tree-none', filter: 'zzz' }),
    };
  }
  return undefined;
}
