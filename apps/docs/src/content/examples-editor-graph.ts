import MarkdownEditor from '@feitio/astro/MarkdownEditor.astro';
import NetworkGraph from '@feitio/astro/NetworkGraph.astro';
import type { GraphEdge, GraphNode } from '@feitio/vanilla/graph/source';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { type Words, w } from './components/types.ts';

/**
 * The live examples of MarkdownEditor and NetworkGraph, for the Memory pages, rendered by
 * the components themselves, with their words in the page's language. The notes are a memory like
 * MAID's: tasks, career, people, skills.
 */

function said(table: Record<string, Words>, lang: Locale): Record<string, string> {
  return Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[lang]]));
}

/** What the MarkdownEditor says, in each language (its own defaults are Portuguese). */
const EDITOR_WORDS: Record<string, Words> = {
  view: w('Ver', 'View', 'Ver', 'Affichage', 'Ansicht'),
  write: w('Escrever', 'Write', 'Escribir', 'Écrire', 'Schreiben'),
  preview: w('Prévia', 'Preview', 'Vista previa', 'Aperçu', 'Vorschau'),
  side: w('Lado a lado', 'Side by side', 'Lado a lado', 'Côte à côte', 'Nebeneinander'),
  brokenOne: w(
    '{n} link não leva a nenhuma nota: {names}',
    '{n} link points to no note: {names}',
    '{n} enlace no lleva a ninguna nota: {names}',
    '{n} lien ne mène à aucune note : {names}',
    '{n} Link führt zu keiner Notiz: {names}',
  ),
  brokenMany: w(
    '{n} links não levam a nenhuma nota: {names}',
    '{n} links point to no note: {names}',
    '{n} enlaces no llevan a ninguna nota: {names}',
    '{n} liens ne mènent à aucune note : {names}',
    '{n} Links führen zu keiner Notiz: {names}',
  ),
  pickHint: w(
    '↑ ↓ escolhe · Enter liga · Esc mantém o texto',
    '↑ ↓ choose · Enter links · Esc keeps the text',
    '↑ ↓ elige · Enter enlaza · Esc mantiene el texto',
    '↑ ↓ choisir · Entrée lie · Échap garde le texte',
    '↑ ↓ wählen · Enter verlinkt · Esc behält den Text',
  ),
  pickOne: w('1 nota', '1 note', '1 nota', '1 note', '1 Notiz'),
  pickCount: w('{n} notas', '{n} notes', '{n} notas', '{n} notes', '{n} Notizen'),
  pickNothing: w(
    'Nenhuma nota com esse nome',
    'No note by that name',
    'Ninguna nota con ese nombre',
    'Aucune note de ce nom',
    'Keine Notiz mit diesem Namen',
  ),
  notes: w('Notas', 'Notes', 'Notas', 'Notes', 'Notizen'),
};

/** What the NetworkGraph says, in each language. */
const GRAPH_WORDS: Record<string, Words> = {
  help: w(
    '{nodes} notas e {edges} ligações. Tab entra no desenho; as setas vão ao vizinho mais perto, Enter escolhe, Esc desfaz a escolha. Arraste para mover, roda ou pinça para o zoom.',
    '{nodes} notes and {edges} links. Tab enters the drawing; the arrows go to the nearest neighbour, Enter picks, Esc unpicks. Drag to move, wheel or pinch to zoom.',
    '{nodes} notas y {edges} enlaces. Tab entra en el dibujo; las flechas van al vecino más cercano, Enter elige, Esc deshace la elección. Arrastra para mover, rueda o pellizco para el zoom.',
    '{nodes} notes et {edges} liens. Tab entre dans le dessin ; les flèches vont au voisin le plus proche, Entrée choisit, Échap annule. Glissez pour déplacer, molette ou pincement pour zoomer.',
    '{nodes} Notizen und {edges} Links. Tab betritt die Zeichnung; die Pfeile gehen zum nächsten Nachbarn, Enter wählt, Esc hebt die Wahl auf. Ziehen zum Verschieben, Rad oder Zwei-Finger-Geste zum Zoomen.',
  ),
  node: w(
    '{name}, {group}, {n} ligações',
    '{name}, {group}, {n} links',
    '{name}, {group}, {n} enlaces',
    '{name}, {group}, {n} liens',
    '{name}, {group}, {n} Links',
  ),
  about: w(
    '{group} · {n} ligações',
    '{group} · {n} links',
    '{group} · {n} enlaces',
    '{group} · {n} liens',
    '{group} · {n} Links',
  ),
  picked: w(
    'Escolhida: {name}',
    'Picked: {name}',
    'Elegida: {name}',
    'Choisie : {name}',
    'Gewählt: {name}',
  ),
  unpicked: w(
    'Nada escolhido',
    'Nothing picked',
    'Nada elegido',
    'Rien de choisi',
    'Nichts gewählt',
  ),
  zoom: w('Zoom', 'Zoom', 'Zoom', 'Zoom', 'Zoom'),
  zoomIn: w('Aproximar', 'Zoom in', 'Acercar', 'Zoomer', 'Vergrößern'),
  zoomOut: w('Afastar', 'Zoom out', 'Alejar', 'Dézoomer', 'Verkleinern'),
  fit: w('Ver tudo', 'Fit', 'Ver todo', 'Tout voir', 'Alles zeigen'),
  legend: w('Pastas', 'Folders', 'Carpetas', 'Dossiers', 'Ordner'),
  table: w(
    'Ver como tabela',
    'Show as a table',
    'Ver como tabla',
    'Voir en tableau',
    'Als Tabelle zeigen',
  ),
  drawing: w(
    'Ver como desenho',
    'Show as a drawing',
    'Ver como dibujo',
    'Voir en dessin',
    'Als Zeichnung zeigen',
  ),
  nodes: w('Notas', 'Notes', 'Notas', 'Notes', 'Notizen'),
  edges: w('Ligações', 'Links', 'Enlaces', 'Liens', 'Links'),
  name: w('Nota', 'Note', 'Nota', 'Note', 'Notiz'),
  group: w('Pasta', 'Folder', 'Carpeta', 'Dossier', 'Ordner'),
  links: w('Ligações', 'Links', 'Enlaces', 'Liens', 'Links'),
  from: w('De', 'From', 'De', 'De', 'Von'),
  to: w('Para', 'To', 'A', 'À', 'Nach'),
  kind: w('Tipo', 'Kind', 'Tipo', 'Type', 'Art'),
  link: w('ligação', 'link', 'enlace', 'lien', 'Link'),
  suggestion: w('sugestão', 'suggestion', 'sugerencia', 'suggestion', 'Vorschlag'),
  noGroup: w('sem pasta', 'no folder', 'sin carpeta', 'sans dossier', 'ohne Ordner'),
};

/** The notes "[[" offers: name and path, from the memory's root. */
const NOTES = [
  { name: 'publicacao-automatica-no-linkedin', path: 'tasks/publicacao-automatica-no-linkedin.md' },
  { name: 'fluxo-automatico-dos-posts', path: 'tasks/fluxo-automatico-dos-posts-linkedin.md' },
  { name: 'rules', path: 'career/linkedin/posts/rules.md' },
  { name: 'strategy', path: 'career/linkedin/posts/strategy.md' },
  { name: 'publish-linkedin-post', path: 'skills/career/publish-linkedin-post/SKILL.md' },
  { name: 'ana', path: 'people/ana.md' },
  { name: 'README', path: 'tasks/README.md' },
];

/** The note being written, in Portuguese like the memory itself. */
const NOTE = `# Fluxo dos posts

O quadro mostra cada post e a sua etapa.
Ver também [as regras](../career/linkedin/posts/rules.md)
e [[fluxo-antigo]].

- 02:00: os textos
- 03:00: as artes
`;

async function editor(
  lang: Locale,
  id: string,
  view: 'write' | 'preview' | 'side',
): Promise<string> {
  return renderHtml(MarkdownEditor, {
    id,
    label: w('Nota', 'Note', 'Nota', 'Note', 'Notiz')[lang],
    name: 'nota',
    value: NOTE,
    notes: NOTES,
    path: 'tasks/fluxo-automatico-dos-posts-linkedin.md',
    view,
    level: 4,
    rows: 10,
    words: said(EDITOR_WORDS, lang),
  });
}

/** The folders of the memory, in the order of their colours. */
const FOLDERS = ['tasks', 'career', 'people', 'skills', 'maid', 'projects'];

/**
 * A memory of about two hundred notes: each folder has a README that most of its notes link to,
 * the READMEs link to each other, and a few notes reach across folders. Built by rule, so the page
 * is the same on every build.
 */
function memory(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const sizes = [60, 50, 30, 30, 20, 12];
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  FOLDERS.forEach((folder, f) => {
    const hub = `${folder}/README.md`;
    nodes.push({ id: hub, label: hub, group: folder });
    for (let i = 1; i < (sizes[f] ?? 10); i += 1) {
      const id = `${folder}/note-${String(i).padStart(2, '0')}.md`;
      nodes.push({ id, label: id, group: folder });
      if (i % 7 !== 0) edges.push({ from: id, to: hub });
      if (i % 5 === 0)
        edges.push({ from: id, to: `${folder}/note-${String(i - 3).padStart(2, '0')}.md` });
      if (i % 11 === 0)
        edges.push({ from: id, to: `${FOLDERS[(f + 1) % FOLDERS.length]}/README.md` });
    }
    if (f > 0) edges.push({ from: hub, to: 'tasks/README.md' });
  });
  return { nodes, edges };
}

async function graphNotes(lang: Locale): Promise<string> {
  const { nodes, edges } = memory();
  const graph = await renderHtml(NetworkGraph, {
    id: 'graph-notes',
    label: w(
      'As notas da memória',
      'The memory’s notes',
      'Las notas de la memoria',
      'Les notes de la mémoire',
      'Die Notizen des Gedächtnisses',
    )[lang],
    nodes,
    edges,
    words: said(GRAPH_WORDS, lang),
  });
  const nothing = w(
    'Clique numa nota (ou Tab e Enter) para ver aqui o que a página mostraria dela.',
    'Click a note (or Tab and Enter) to see here what the page would show of it.',
    'Haz clic en una nota (o Tab y Enter) para ver aquí lo que la página mostraría de ella.',
    'Cliquez sur une note (ou Tab et Entrée) pour voir ici ce que la page en montrerait.',
    'Klicke auf eine Notiz (oder Tab und Enter), um hier zu sehen, was die Seite von ihr zeigen würde.',
  )[lang];
  return `<div data-demo-graph>${graph}<p class="demo-graph-panel" aria-live="polite" data-demo-graph-panel data-nothing="${nothing}">${nothing}</p></div>`;
}

async function graphLocal(lang: Locale): Promise<string> {
  const { nodes, edges } = memory();
  return renderHtml(NetworkGraph, {
    id: 'graph-local',
    label: w(
      'As notas em volta de career/README.md',
      'The notes around career/README.md',
      'Las notas alrededor de career/README.md',
      'Les notes autour de career/README.md',
      'Die Notizen um career/README.md',
    )[lang],
    nodes,
    edges,
    focus: 'career/README.md',
    depth: 1,
    picked: 'career/README.md',
    words: said(GRAPH_WORDS, lang),
  });
}

async function graphMap(lang: Locale): Promise<string> {
  const say = (pt: string, en: string, es: string, fr: string, de: string) =>
    w(pt, en, es, fr, de)[lang];
  const groups = [
    { id: 'posts', label: 'Posts' },
    { id: 'maid', label: 'MAID' },
    { id: 'people', label: say('Pessoas', 'People', 'Personas', 'Personnes', 'Menschen') },
  ];
  const place: [string, string, number, number][] = [
    ['posts', 'strategy.md', -150, -40],
    ['posts', 'rules.md', -120, -70],
    ['posts', '01-diablo.md', -170, -10],
    ['posts', '02-lego.md', -110, -20],
    ['posts', '03-nightingale.md', -140, 20],
    ['posts', '04-theseus.md', -90, 10],
    ['maid', 'memory.md', 120, -60],
    ['maid', 'curation.md', 90, -20],
    ['maid', 'discord.md', 150, -10],
    ['maid', 'guard.md', 110, 25],
    ['people', 'ana.md', -20, 120],
    ['people', 'bruno.md', 30, 140],
    ['people', 'carla.md', -40, 160],
    ['people', 'davi.md', 20, 180],
  ];
  const nodes = place.map(([group, label, x, y]) => ({ id: label, label, group, x, y }));
  const edges: GraphEdge[] = [
    { from: 'strategy.md', to: 'rules.md' },
    { from: '01-diablo.md', to: 'strategy.md' },
    { from: '02-lego.md', to: 'rules.md' },
    { from: 'memory.md', to: 'curation.md' },
    { from: 'discord.md', to: 'guard.md' },
    { from: 'ana.md', to: 'bruno.md' },
    { from: '04-theseus.md', to: 'curation.md', kind: 'suggestion' },
    { from: 'carla.md', to: '03-nightingale.md', kind: 'suggestion' },
  ];
  return renderHtml(NetworkGraph, {
    id: 'graph-map',
    label: say(
      'O mapa por sentido',
      'The map by meaning',
      'El mapa por sentido',
      'La carte par sens',
      'Die Karte nach Bedeutung',
    ),
    nodes,
    edges,
    groups,
    layout: 'given',
    areas: true,
    words: {
      ...said(GRAPH_WORDS, lang),
      legend: say('Temas', 'Subjects', 'Temas', 'Sujets', 'Themen'),
    },
  });
}

/** The examples of a page, by key, or undefined for a page that is not one of these. */
export async function editorGraphExamples(
  slug: string,
  lang: Locale,
): Promise<Record<string, string> | undefined> {
  if (slug === 'markdowneditor')
    return {
      'md-note': await editor(lang, 'md-note', 'write'),
      'md-preview': await editor(lang, 'md-preview', 'side'),
    };
  if (slug === 'networkgraph')
    return {
      'graph-notes': await graphNotes(lang),
      'graph-local': await graphLocal(lang),
      'graph-map': await graphMap(lang),
    };
  return undefined;
}
