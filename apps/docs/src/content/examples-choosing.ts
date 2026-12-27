import Button from '@feitio/astro/Button.astro';
import CheckboxTree from '@feitio/astro/CheckboxTree.astro';
import Combobox from '@feitio/astro/Combobox.astro';
import Field from '@feitio/astro/Field.astro';
import Inline from '@feitio/astro/Inline.astro';
import MultiSelector from '@feitio/astro/MultiSelector.astro';
import ReorderableChecklist from '@feitio/astro/ReorderableChecklist.astro';
import ReorderableTiles from '@feitio/astro/ReorderableTiles.astro';
import Select from '@feitio/astro/Select.astro';
import Stack from '@feitio/astro/Stack.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { type Words, w } from './components/types.ts';

/**
 * The live examples of the components for choosing from many (Combobox, MultiSelector, CheckboxTree,
 * ReorderableChecklist, ReorderableTiles) and of Select's filter look, rendered by the components
 * themselves, with their words in the page's language.
 */

/** The pages these examples belong to. */
export const CHOOSING_PAGES = [
  'combobox',
  'multiselector',
  'checkboxtree',
  'reorderablechecklist',
  'reorderabletiles',
  'select',
];

/** The news sources of the Combobox examples: more than seven, so typing finds them. */
const SOURCES = [
  'Hacker News · front page',
  'Hacker News · Show HN',
  'The Hacker Bulletin',
  'Lobsters',
  'Ars Technica',
  'The Verge',
  'Tecnoblog',
  'Olhar Digital',
  'Canaltech',
  'Product Hunt',
  'Dev.to',
  'InfoQ',
];

const HASHTAGS = [
  '#testing',
  '#tdd',
  '#softwareengineering',
  '#softskills',
  '#homelab',
  '#typescript',
  '#accessibility',
  '#designsystems',
  '#careers',
];

/** What the components say, in each language (their own defaults are Portuguese). */
const COMBO_WORDS: Record<string, Words> = {
  nothing: w(
    'Nada chamado “{query}”. Confira a grafia.',
    'Nothing called “{query}”. Check the spelling.',
    'Nada llamado «{query}». Revisa la ortografía.',
    'Rien ne s’appelle « {query} ». Vérifiez l’orthographe.',
    'Nichts heißt „{query}“. Prüfe die Schreibweise.',
  ),
  more: w(
    'Mais {n}: continue digitando.',
    '{n} more: keep typing.',
    '{n} más: sigue escribiendo.',
    '{n} de plus : continuez à taper.',
    '{n} weitere: tippe weiter.',
  ),
  busy: w('Buscando…', 'Searching…', 'Buscando…', 'Recherche…', 'Suche…'),
  all: w('Todos', 'All', 'Todos', 'Tous', 'Alle'),
  remove: w('Tirar {item}', 'Remove {item}', 'Quitar {item}', 'Retirer {item}', '{item} entfernen'),
  full: w(
    '{n} de {max}: tire um para pôr outro.',
    '{n} of {max}: remove one to add another.',
    '{n} de {max}: quita uno para añadir otro.',
    '{n} sur {max} : retirez-en un pour en ajouter un autre.',
    '{n} von {max}: entferne eins, um ein anderes hinzuzufügen.',
  ),
};

const TREE_WORDS: Record<string, Words> = {
  count: w(
    '{n} de {total}',
    '{n} of {total}',
    '{n} de {total}',
    '{n} sur {total}',
    '{n} von {total}',
  ),
  toggle: w(
    'Itens de {group}',
    '{group} items',
    'Elementos de {group}',
    'Éléments de {group}',
    'Einträge von {group}',
  ),
};

const REORDER_WORDS: Record<string, Words> = {
  handle: w('Mover {item}', 'Move {item}', 'Mover {item}', 'Déplacer {item}', '{item} verschieben'),
  help: w(
    'Espaço pega; as setas movem; Espaço solta; Esc desfaz.',
    'Space picks it up; the arrows move it; Space puts it down; Esc undoes.',
    'Espacio lo toma; las flechas lo mueven; Espacio lo suelta; Esc deshace.',
    'Espace le prend ; les flèches le déplacent ; Espace le pose ; Échap annule.',
    'Leertaste nimmt es auf; die Pfeile verschieben es; Leertaste legt es ab; Esc macht es rückgängig.',
  ),
  grabbed: w(
    '{item} pego, {n} de {total}.',
    '{item} picked up, {n} of {total}.',
    '{item} tomado, {n} de {total}.',
    '{item} pris, {n} sur {total}.',
    '{item} aufgenommen, {n} von {total}.',
  ),
  moved: w(
    '{item}, {n} de {total}',
    '{item}, {n} of {total}',
    '{item}, {n} de {total}',
    '{item}, {n} sur {total}',
    '{item}, {n} von {total}',
  ),
  dropped: w(
    '{item} solto, {n} de {total}.',
    '{item} put down, {n} of {total}.',
    '{item} soltado, {n} de {total}.',
    '{item} posé, {n} sur {total}.',
    '{item} abgelegt, {n} von {total}.',
  ),
  cancelled: w(
    'Desfeito: {item} de volta, {n} de {total}.',
    'Undone: {item} back, {n} of {total}.',
    'Deshecho: {item} de vuelta, {n} de {total}.',
    'Annulé : {item} revient, {n} sur {total}.',
    'Rückgängig: {item} zurück, {n} von {total}.',
  ),
  hide: w('Esconder', 'Hide', 'Ocultar', 'Masquer', 'Ausblenden'),
  show: w('Mostrar', 'Show', 'Mostrar', 'Afficher', 'Einblenden'),
};

function said(table: Record<string, Words>, lang: Locale): Record<string, string> {
  return Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[lang]]));
}

/** The filter row of a list of posts: Select's filter look, with how many each option has. */
async function filterRow(lang: Locale, sprite: string): Promise<string> {
  const stages = [
    w('Ideia', 'Idea', 'Idea', 'Idée', 'Idee'),
    w('Rascunho', 'Draft', 'Borrador', 'Brouillon', 'Entwurf'),
    w('Arte', 'Art', 'Arte', 'Visuel', 'Grafik'),
  ].map((s) => s[lang]);
  const months = [
    w('Novembro', 'November', 'Noviembre', 'Novembre', 'November'),
    w('Dezembro', 'December', 'Diciembre', 'Décembre', 'Dezember'),
  ].map((s) => s[lang]);
  const all = COMBO_WORDS.all?.[lang] ?? '';
  return renderHtml(
    Inline,
    { gap: 2 },
    (await renderHtml(Select, {
      id: 'ex-sel-etapa',
      filter: w('Etapa', 'Stage', 'Etapa', 'Étape', 'Phase')[lang],
      empty: all,
      options: stages,
      value: stages[1],
      counts: { '': 7, [stages[0] ?? '']: 4, [stages[1] ?? '']: 2, [stages[2] ?? '']: 1 },
      sprite,
    })) +
      (await renderHtml(Select, {
        id: 'ex-sel-mes',
        filter: w('Mês', 'Month', 'Mes', 'Mois', 'Monat')[lang],
        empty: all,
        options: months,
        sprite,
      })),
  );
}

export async function choosingExamples(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string>> {
  const combo = said(COMBO_WORDS, lang);
  if (slug === 'select') return { 'select-filter': await filterRow(lang, sprite) };
  if (slug === 'combobox')
    return {
      'combobox-field': await renderHtml(
        Field,
        {
          label: w('Fonte de notícias', 'News source', 'Fuente de noticias', 'Source', 'Quelle')[
            lang
          ],
          for: 'ex-cb-fonte',
          sprite,
        },
        await renderHtml(Combobox, {
          id: 'ex-cb-fonte',
          label: w('Fontes', 'Sources', 'Fuentes', 'Sources', 'Quellen')[lang],
          options: SOURCES,
          words: combo,
          sprite,
        }),
      ),
      'combobox-filter': await renderHtml(Combobox, {
        id: 'ex-cb-filtro',
        label: w('Fonte', 'Source', 'Fuente', 'Source', 'Quelle')[lang],
        look: 'filter',
        options: SOURCES,
        value: 'Lobsters',
        words: combo,
        sprite,
      }),
      'combobox-async': `<div data-demo-async>${await renderHtml(
        Field,
        { label: 'Post', for: 'ex-cb-post', sprite },
        await renderHtml(Combobox, {
          id: 'ex-cb-post',
          label: 'Posts',
          options: [],
          async: true,
          placeholder: w(
            'Digite para buscar',
            'Type to search',
            'Escribe para buscar',
            'Tapez pour chercher',
            'Tippe, um zu suchen',
          )[lang],
          words: combo,
          sprite,
        }),
      )}</div>`,
    };
  if (slug === 'multiselector')
    return {
      'multiselector-tags': await renderHtml(
        Field,
        { label: 'Hashtags', for: 'ex-ms-tags', sprite },
        await renderHtml(MultiSelector, {
          id: 'ex-ms-tags',
          label: 'Hashtags',
          name: 'hashtags',
          options: HASHTAGS,
          value: ['#testing', '#tdd'],
          words: combo,
          sprite,
        }),
      ),
      'multiselector-limit': await renderHtml(
        Field,
        {
          label: 'Hashtags',
          for: 'ex-ms-limite',
          hint: w(
            'Três no máximo.',
            'Three at most.',
            'Tres como máximo.',
            'Trois au plus.',
            'Höchstens drei.',
          )[lang],
          sprite,
        },
        await renderHtml(MultiSelector, {
          id: 'ex-ms-limite',
          label: w(
            'Hashtags do post',
            'Post hashtags',
            'Hashtags del post',
            'Hashtags du post',
            'Hashtags des Posts',
          )[lang],
          options: HASHTAGS,
          value: ['#testing', '#tdd', '#homelab'],
          limit: 3,
          describedBy: 'ex-ms-limite-hint',
          words: combo,
          sprite,
        }),
      ),
    };
  if (slug === 'checkboxtree')
    return {
      'checkboxtree-permissions': await renderHtml(CheckboxTree, {
        id: 'ex-ct-perm',
        label: w(
          'O que a MAID pode fazer',
          'What MAID may do',
          'Qué puede hacer MAID',
          'Ce que MAID peut faire',
          'Was MAID darf',
        )[lang],
        name: 'permissoes',
        value: ['ler', 'aprovar'],
        words: said(TREE_WORDS, lang),
        sprite,
        groups: [
          {
            id: 'posts',
            text: 'Posts',
            open: true,
            items: [
              {
                value: 'ler',
                text: w(
                  'Ler o mural',
                  'Read the board',
                  'Leer el mural',
                  'Lire le mur',
                  'Die Pinnwand lesen',
                )[lang],
              },
              {
                value: 'aprovar',
                text: w(
                  'Aprovar rodadas',
                  'Approve rounds',
                  'Aprobar rondas',
                  'Approuver les tours',
                  'Runden freigeben',
                )[lang],
              },
              {
                value: 'publicar',
                text: w(
                  'Publicar sozinha',
                  'Publish on her own',
                  'Publicar por su cuenta',
                  'Publier seule',
                  'Selbst veröffentlichen',
                )[lang],
              },
            ],
          },
          {
            id: 'agendas',
            text: w('Agendas', 'Schedules', 'Agendas', 'Agendas', 'Termine')[lang],
            items: [
              {
                value: 'ver',
                text: w(
                  'Ver a agenda',
                  'See the schedule',
                  'Ver la agenda',
                  'Voir l’agenda',
                  'Den Kalender sehen',
                )[lang],
              },
              {
                value: 'marcar',
                text: w(
                  'Marcar horários',
                  'Book times',
                  'Reservar horarios',
                  'Réserver des créneaux',
                  'Zeiten buchen',
                )[lang],
              },
            ],
          },
        ],
      }),
    };
  if (slug === 'reorderablechecklist')
    return {
      'reorderablechecklist-columns': await renderHtml(
        Stack,
        { gap: 3 },
        (await renderHtml(ReorderableChecklist, {
          id: 'ex-rc-colunas',
          label: w(
            'Colunas da tabela',
            'Table columns',
            'Columnas de la tabla',
            'Colonnes du tableau',
            'Spalten der Tabelle',
          )[lang],
          name: 'colunas',
          words: said(REORDER_WORDS, lang),
          sprite,
          items: [
            { id: 'post', text: 'Post', checked: true },
            {
              id: 'etapa',
              text: w('Etapa', 'Stage', 'Etapa', 'Étape', 'Phase')[lang],
              checked: true,
            },
            { id: 'palavras', text: w('Palavras', 'Words', 'Palabras', 'Mots', 'Wörter')[lang] },
            { id: 'data', text: w('Data', 'Date', 'Fecha', 'Date', 'Datum')[lang], checked: true },
          ],
        })) +
          (await renderHtml(
            Inline,
            {},
            await renderHtml(
              Button,
              { variant: 'primary' },
              w(
                'Salvar colunas',
                'Save columns',
                'Guardar columnas',
                'Enregistrer les colonnes',
                'Spalten speichern',
              )[lang],
            ),
          )),
      ),
    };
  if (slug === 'reorderabletiles')
    return {
      'reorderabletiles-filters': await renderHtml(
        Stack,
        { gap: 3 },
        (await renderHtml(ReorderableTiles, {
          id: 'ex-rt-filtros',
          label: w(
            'Filtros da lista',
            'List filters',
            'Filtros de la lista',
            'Filtres de la liste',
            'Filter der Liste',
          )[lang],
          words: said(REORDER_WORDS, lang),
          sprite,
          items: [
            { id: 'etapa', text: w('Etapa', 'Stage', 'Etapa', 'Étape', 'Phase')[lang] },
            { id: 'mes', text: w('Mês', 'Month', 'Mes', 'Mois', 'Monat')[lang] },
            {
              id: 'fonte',
              text: w('Fonte', 'Source', 'Fuente', 'Source', 'Quelle')[lang],
              hidden: true,
            },
          ],
        })) +
          (await renderHtml(
            Inline,
            {},
            await renderHtml(
              Button,
              { variant: 'primary' },
              w(
                'Salvar os filtros',
                'Save the filters',
                'Guardar los filtros',
                'Enregistrer les filtres',
                'Filter speichern',
              )[lang],
            ),
          )),
      ),
    };
  return {};
}
