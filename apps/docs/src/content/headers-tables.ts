import Button from '@feitio/astro/Button.astro';
import DataTable from '@feitio/astro/DataTable.astro';
import EmptyState from '@feitio/astro/EmptyState.astro';
import Icon from '@feitio/astro/Icon.astro';
import Inline from '@feitio/astro/Inline.astro';
import Menu from '@feitio/astro/Menu.astro';
import PageHeader from '@feitio/astro/PageHeader.astro';
import Pagination from '@feitio/astro/Pagination.astro';
import SegmentedControl from '@feitio/astro/SegmentedControl.astro';
import Stack from '@feitio/astro/Stack.astro';
import TabList from '@feitio/astro/TabList.astro';
import Tag from '@feitio/astro/Tag.astro';
import Toast from '@feitio/astro/Toast.astro';
import ToastStack from '@feitio/astro/ToastStack.astro';
import type { Control } from '../components/Playground.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/**
 * The live examples and playgrounds of PageHeader, TabList, Toast and DataTable, rendered by the
 * components themselves at build time (content/examples.ts and content/playgrounds.ts ask here first).
 */

type Say = (pt: string, en: string, es: string, fr: string, de: string) => string;

function say(lang: Locale): Say {
  return (pt, en, es, fr, de) => w(pt, en, es, fr, de)[lang];
}

/** The posts the examples list, in the page's language. */
function posts(
  t: Say,
): { key: string; title: string; stage: string; tone?: 'ok' | 'warn'; since: string }[] {
  return [
    {
      key: 'p1',
      title: t(
        'Por que eu testo primeiro',
        'Why I test first',
        'Por qué pruebo primero',
        'Pourquoi je teste d’abord',
        'Warum ich zuerst teste',
      ),
      stage: t('Agendado', 'Scheduled', 'Programado', 'Planifié', 'Geplant'),
      tone: 'ok',
      since: t('11 dez', '11 Dec', '11 dic', '11 déc.', '11. Dez.'),
    },
    {
      key: 'p2',
      title: t(
        'Um Mac mini como servidor',
        'A Mac mini as a server',
        'Un Mac mini como servidor',
        'Un Mac mini comme serveur',
        'Ein Mac mini als Server',
      ),
      stage: t(
        'Esperando você',
        'Waiting for you',
        'Esperándote',
        'Vous attend',
        'Wartet auf dich',
      ),
      tone: 'warn',
      since: t('hoje', 'today', 'hoy', 'aujourd’hui', 'heute'),
    },
    {
      key: 'p3',
      title: t(
        'Versões fixadas',
        'Pinned versions',
        'Versiones fijadas',
        'Versions épinglées',
        'Feste Versionen',
      ),
      stage: t('Arte', 'Art', 'Arte', 'Visuel', 'Bild'),
      since: t('9 dez', '9 Dec', '9 dic', '9 déc.', '9. Dez.'),
    },
  ];
}

function columns(t: Say): { label: string; align?: 'end' }[] {
  return [
    { label: t('Post', 'Post', 'Post', 'Post', 'Beitrag') },
    { label: t('Etapa', 'Stage', 'Etapa', 'Étape', 'Phase') },
    { label: t('Desde', 'Since', 'Desde', 'Depuis', 'Seit') },
  ];
}

/** Every word of a DataTable that is not in the rows. */
function tableWords(t: Say): Record<string, string> {
  return {
    menuLabel: t('Mais: {name}', 'More for {name}', 'Más: {name}', 'Plus : {name}', 'Mehr: {name}'),
    menusLabel: t('Ações', 'Actions', 'Acciones', 'Actions', 'Aktionen'),
    selectedLabel: t(
      '{n} posts selecionados',
      '{n} posts selected',
      '{n} posts seleccionados',
      '{n} posts sélectionnés',
      '{n} Beiträge ausgewählt',
    ),
    selectAllLabel: t(
      'Selecionar todos os {n}',
      'Select all {n}',
      'Seleccionar los {n}',
      'Sélectionner les {n}',
      'Alle {n} auswählen',
    ),
    selectPageLabel: t(
      'Selecionar todos desta página',
      'Select all on this page',
      'Seleccionar todos en esta página',
      'Tout sélectionner sur cette page',
      'Alle auf dieser Seite auswählen',
    ),
    selectRowLabel: t(
      'Selecionar {name}',
      'Select {name}',
      'Seleccionar {name}',
      'Sélectionner {name}',
      '{name} auswählen',
    ),
    clearLabel: t(
      'Limpar a seleção',
      'Clear selection',
      'Borrar la selección',
      'Effacer la sélection',
      'Auswahl aufheben',
    ),
    selectionLabel: t('Seleção', 'Selection', 'Selección', 'Sélection', 'Auswahl'),
    loadingLabel: t(
      'Carregando os posts…',
      'Loading the posts…',
      'Cargando los posts…',
      'Chargement des posts…',
      'Beiträge werden geladen…',
    ),
  };
}

async function tableRows(t: Say, sprite: string) {
  return Promise.all(
    posts(t).map(async (p) => ({
      key: p.key,
      name: p.title,
      cells: [
        `<a class="feitio-link" href="#${p.key}">${p.title}</a>`,
        await renderHtml(
          Tag,
          { status: p.tone, size: 'small', variant: p.tone ? undefined : 'plain', sprite },
          p.stage,
        ),
        p.since,
      ],
      menu: [
        {
          text: t('Ver o post', 'See the post', 'Ver el post', 'Voir le post', 'Beitrag ansehen'),
          href: `#${p.key}`,
          icon: 'eye',
        },
        {
          text: t(
            'Voltar para ideias',
            'Move back to ideas',
            'Volver a ideas',
            'Remettre en idées',
            'Zurück zu Ideen',
          ),
          icon: 'idea',
        },
        {
          text: t('Descartar', 'Discard', 'Descartar', 'Écarter', 'Verwerfen'),
          icon: 'trash',
          danger: true,
        },
      ],
    })),
  );
}

type TableState = 'ready' | 'loading' | 'empty' | 'filtered' | 'failed';

/** A DataTable of posts in one of its states, with its words. */
async function postsTable(
  t: Say,
  sprite: string,
  id: string,
  state: TableState,
  extras: { selectable?: boolean; around?: boolean; label?: string } = {},
): Promise<string> {
  const messages: Record<
    Exclude<TableState, 'ready' | 'loading'>,
    { title: string; text?: string; next: string; primary?: boolean }
  > = {
    empty: {
      title: t(
        'Nenhum post ainda',
        'No posts yet',
        'Todavía no hay posts',
        'Pas encore de post',
        'Noch keine Beiträge',
      ),
      text: t(
        'As ideias das notícias chegam aqui toda noite.',
        'Ideas from the news land here every night.',
        'Las ideas de las noticias llegan aquí cada noche.',
        'Les idées tirées de l’actualité arrivent ici chaque nuit.',
        'Ideen aus den Nachrichten landen hier jede Nacht.',
      ),
      next: t(
        'Escrever a primeira ideia',
        'Write the first idea',
        'Escribir la primera idea',
        'Écrire la première idée',
        'Die erste Idee schreiben',
      ),
      primary: true,
    },
    filtered: {
      title: t(
        'Nenhum post em Arte de novembro',
        'No posts in Art from November',
        'Ningún post en Arte de noviembre',
        'Aucun post en Visuel de novembre',
        'Keine Beiträge in Bild aus November',
      ),
      next: t(
        'Limpar os filtros',
        'Clear the filters',
        'Borrar los filtros',
        'Effacer les filtres',
        'Filter zurücksetzen',
      ),
    },
    failed: {
      title: t(
        'A lista não carregou',
        'The list did not load',
        'La lista no cargó',
        'La liste ne s’est pas chargée',
        'Die Liste wurde nicht geladen',
      ),
      text: t(
        'A conexão caiu. Seus filtros continuam aqui.',
        'The connection dropped. Your filters are kept.',
        'La conexión se cayó. Tus filtros siguen aquí.',
        'La connexion a été coupée. Vos filtres sont conservés.',
        'Die Verbindung ist abgebrochen. Deine Filter bleiben erhalten.',
      ),
      next: t('Tentar de novo', 'Try again', 'Intentar de nuevo', 'Réessayer', 'Erneut versuchen'),
    },
  };
  const message = state === 'ready' || state === 'loading' ? undefined : messages[state];
  const slots: Record<string, string> = {};
  if (message)
    slots.next = await renderHtml(
      Button,
      { size: 'small', variant: message.primary ? 'primary' : undefined },
      message.next,
    );
  if (extras.around) {
    slots.filters = await renderHtml(SegmentedControl, {
      label: t('Etapa', 'Stage', 'Etapa', 'Étape', 'Phase'),
      options: [
        t('Todas', 'All', 'Todas', 'Toutes', 'Alle'),
        t('Ideias', 'Ideas', 'Ideas', 'Idées', 'Ideen'),
        t('Arte', 'Art', 'Arte', 'Visuel', 'Bild'),
        t('Agendados', 'Scheduled', 'Programados', 'Planifiés', 'Geplant'),
      ],
    });
    slots.summary = t('48 posts', '48 posts', '48 posts', '48 posts', '48 Beiträge');
    slots.actions =
      (await renderHtml(
        Button,
        { size: 'small' },
        t(
          'Voltar para ideias',
          'Move to ideas',
          'Volver a ideas',
          'Remettre en idées',
          'Zu Ideen verschieben',
        ),
      )) +
      (await renderHtml(
        Button,
        { size: 'small' },
        t('Descartar', 'Discard', 'Descartar', 'Écarter', 'Verwerfen'),
      ));
    slots.default = await renderHtml(Pagination, {
      label: t(
        'Páginas dos posts',
        'Pages of posts',
        'Páginas de posts',
        'Pages des posts',
        'Seiten der Beiträge',
      ),
      current: 1,
      total: 16,
      href: (page: number) => `#${id}-page-${page}`,
      count: t('1–3 de 48', '1–3 of 48', '1–3 de 48', '1–3 sur 48', '1–3 von 48'),
      previousLabel: t('Anterior', 'Previous', 'Anterior', 'Précédente', 'Zurück'),
      nextLabel: t('Próxima', 'Next', 'Siguiente', 'Suivante', 'Weiter'),
      sprite,
    });
  }
  return renderHtml(
    DataTable,
    {
      id,
      label: extras.label ?? t('Posts', 'Posts', 'Posts', 'Posts', 'Beiträge'),
      columns: columns(t),
      rows: state === 'ready' ? await tableRows(t, sprite) : [],
      state,
      message: message && { title: message.title, text: message.text },
      menus: true,
      selectable: extras.selectable ?? false,
      total: extras.selectable ? 48 : undefined,
      sprite,
      ...tableWords(t),
    },
    slots,
  );
}

/** The parts of a post, as tabs. */
function tabs(t: Say, current: string, counts: boolean, all = false) {
  const items = [
    ...(all
      ? [{ id: 'overview', text: t('Resumo', 'Overview', 'Resumen', 'Aperçu', 'Übersicht') }]
      : []),
    {
      id: 'text',
      text: t('Texto', 'Text', 'Texto', 'Texte', 'Text'),
      count: counts ? 3 : undefined,
      countLabel: counts ? t('3 textos', '3 texts', '3 textos', '3 textes', '3 Texte') : undefined,
    },
    { id: 'art', text: t('Arte', 'Art', 'Arte', 'Visuel', 'Bild') },
    ...(all
      ? [{ id: 'schedule', text: t('Agenda', 'Schedule', 'Agenda', 'Calendrier', 'Zeitplan') }]
      : []),
    {
      id: 'history',
      text: t('Histórico', 'History', 'Historial', 'Historique', 'Verlauf'),
      count: counts ? 4 : undefined,
      countLabel: counts
        ? t('4 eventos', '4 events', '4 eventos', '4 événements', '4 Ereignisse')
        : undefined,
    },
  ];
  return items.map(({ id, ...item }) => ({ ...item, href: `#tab-${id}`, current: id === current }));
}

function tabsLabel(t: Say, n: number): string {
  return `${t('Partes do post', 'Parts of the post', 'Partes del post', 'Parties du post', 'Teile des Beitrags')} ${n}`;
}

/** The toasts of the examples: one per tone. */
function toastSet(t: Say): {
  status?: 'ok' | 'warn' | 'error';
  title: string;
  text: string;
  link?: { href: string; text: string };
}[] {
  return [
    {
      title: t(
        'Os rascunhos estão prontos',
        'Drafts are ready',
        'Los borradores están listos',
        'Les brouillons sont prêts',
        'Die Entwürfe sind fertig',
      ),
      text: t(
        'Um Mac mini como servidor · 3 textos · agora',
        'A Mac mini as a server · 3 texts · now',
        'Un Mac mini como servidor · 3 textos · ahora',
        'Un Mac mini comme serveur · 3 textes · maintenant',
        'Ein Mac mini als Server · 3 Texte · jetzt',
      ),
      link: {
        href: '#round',
        text: t(
          'Abrir a rodada',
          'Open the round',
          'Abrir la ronda',
          'Ouvrir la série',
          'Runde öffnen',
        ),
      },
    },
    {
      status: 'ok',
      title: t(
        'Post publicado',
        'Post published',
        'Post publicado',
        'Post publié',
        'Beitrag veröffentlicht',
      ),
      text: t(
        'Por que eu testo primeiro · LinkedIn · 09:00',
        'Why I test first · LinkedIn · 09:00',
        'Por qué pruebo primero · LinkedIn · 09:00',
        'Pourquoi je teste d’abord · LinkedIn · 09:00',
        'Warum ich zuerst teste · LinkedIn · 09:00',
      ),
      link: {
        href: '#post',
        text: t('Ver o post', 'See the post', 'Ver el post', 'Voir le post', 'Beitrag ansehen'),
      },
    },
    {
      status: 'warn',
      title: t(
        'A sessão do LinkedIn acaba em 2 dias',
        'The LinkedIn session ends in 2 days',
        'La sesión de LinkedIn termina en 2 días',
        'La session LinkedIn expire dans 2 jours',
        'Die LinkedIn-Sitzung endet in 2 Tagen',
      ),
      text: t(
        '2 posts agendados depois disso',
        '2 posts scheduled after that',
        '2 posts programados después',
        '2 posts planifiés après cela',
        '2 Beiträge danach geplant',
      ),
    },
    {
      status: 'error',
      title: t(
        'O post não foi publicado',
        'The post was not published',
        'El post no se publicó',
        'Le post n’a pas été publié',
        'Der Beitrag wurde nicht veröffentlicht',
      ),
      text: t(
        'Versões fixadas · 09:00 · o LinkedIn não respondeu',
        'Pinned versions · 09:00 · LinkedIn did not answer',
        'Versiones fijadas · 09:00 · LinkedIn no respondió',
        'Versions épinglées · 09:00 · LinkedIn n’a pas répondu',
        'Feste Versionen · 09:00 · LinkedIn hat nicht geantwortet',
      ),
      link: {
        href: '#what',
        text: t(
          'Ver o que aconteceu',
          'See what happened',
          'Ver qué pasó',
          'Voir ce qui s’est passé',
          'Ansehen, was passiert ist',
        ),
      },
    },
  ];
}

function closeLabel(t: Say): string {
  return t(
    'Fechar o alerta',
    'Close the alert',
    'Cerrar la alerta',
    'Fermer l’alerte',
    'Hinweis schließen',
  );
}

/** A PageHeader of a post, as on its detail page. */
async function postHeader(t: Say, sprite: string, id: string, phone = false): Promise<string> {
  const actions =
    (await renderHtml(
      Button,
      { size: phone ? 'small' : undefined },
      t('Ver a ideia', 'See the idea', 'Ver la idea', 'Voir l’idée', 'Idee ansehen'),
    )) +
    (await renderHtml(Menu, {
      id,
      size: phone ? 'small' : undefined,
      label: phone
        ? t('Mais', 'More', 'Más', 'Plus', 'Mehr')
        : t('Mais ações', 'More actions', 'Más acciones', 'Plus d’actions', 'Weitere Aktionen'),
      items: [
        {
          text: t(
            'Ver rodadas anteriores',
            'See past rounds',
            'Ver rondas anteriores',
            'Voir les séries passées',
            'Frühere Runden ansehen',
          ),
          href: '#history',
        },
        {
          text: t(
            'Voltar para ideias',
            'Move back to ideas',
            'Volver a ideas',
            'Remettre en idées',
            'Zurück zu Ideen',
          ),
        },
      ],
      sprite,
    }));
  return renderHtml(
    PageHeader,
    {
      level: 3,
      title: t(
        'Um Mac mini como servidor',
        'A Mac mini as a server',
        'Un Mac mini como servidor',
        'Un Mac mini comme serveur',
        'Ein Mac mini als Server',
      ),
      trail: [
        {
          text: t(
            'Quadro de posts',
            'Posts board',
            'Tablero de posts',
            'Tableau des posts',
            'Beitragsboard',
          ),
          href: '#board',
        },
      ],
      trailLabel: `${t('Você está em', 'You are here', 'Estás en', 'Vous êtes ici', 'Du bist hier')} (${id})`,
      status: {
        text: t(
          'Esperando você',
          'Waiting for you',
          'Esperándote',
          'Vous attend',
          'Wartet auf dich',
        ),
        status: 'warn',
      },
      facts: [
        {
          icon: 'calendar',
          text: t(
            'Escrito hoje, 02:14',
            'Written tonight, 02:14',
            'Escrito esta noche, 02:14',
            'Écrit cette nuit, 02:14',
            'Heute Nacht geschrieben, 02:14',
          ),
        },
        {
          icon: 'task',
          text: t(
            'Rodada 1 de textos',
            'Round 1 of texts',
            'Ronda 1 de textos',
            'Série 1 de textes',
            'Textrunde 1',
          ),
        },
        ...(phone
          ? []
          : [
              {
                icon: 'check',
                text: t(
                  'Ideia aprovada em 11 dez',
                  'Idea approved on 11 Dec',
                  'Idea aprobada el 11 dic',
                  'Idée approuvée le 11 déc.',
                  'Idee am 11. Dez. freigegeben',
                ),
              },
            ]),
      ],
      sprite,
    },
    { actions },
  );
}

/** The live examples of these components' pages, by key; undefined for any other page. */
export async function headersTablesExamples(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string> | undefined> {
  const t = say(lang);
  if (slug === 'pageheader') {
    const list = await renderHtml(
      PageHeader,
      {
        level: 3,
        title: t('Posts', 'Posts', 'Posts', 'Posts', 'Beiträge'),
        lede: t(
          'Todo post do LinkedIn, da ideia ao publicado.',
          'Every LinkedIn post, from the idea to published.',
          'Cada post de LinkedIn, de la idea a publicado.',
          'Chaque post LinkedIn, de l’idée à la publication.',
          'Jeder LinkedIn-Beitrag, von der Idee bis veröffentlicht.',
        ),
        sprite,
      },
      {
        actions: await renderHtml(
          Button,
          { variant: 'primary' },
          (await renderHtml(Icon, { name: 'plus', sprite })) +
            t('Nova ideia', 'New idea', 'Nueva idea', 'Nouvelle idée', 'Neue Idee'),
        ),
      },
    );
    const unavailable = await renderHtml(
      PageHeader,
      {
        level: 3,
        title: t(
          'Versões fixadas',
          'Pinned versions',
          'Versiones fijadas',
          'Versions épinglées',
          'Feste Versionen',
        ),
        status: {
          text: t(
            'Arte em andamento',
            'Art in progress',
            'Arte en curso',
            'Visuel en cours',
            'Bild in Arbeit',
          ),
        },
        sprite,
      },
      {
        actions:
          (await renderHtml(
            Button,
            { disabled: true, 'aria-describedby': 'ex-ph-why' },
            (await renderHtml(Icon, { name: 'calendar', sprite })) +
              t('Agendar', 'Schedule', 'Programar', 'Planifier', 'Planen'),
          )) +
          `<span class="reason" id="ex-ph-why">${t(
            'Disponível depois que você aprovar a arte.',
            'Available after you approve the art.',
            'Disponible cuando apruebes el arte.',
            'Disponible une fois le visuel approuvé.',
            'Verfügbar, sobald du das Bild freigibst.',
          )}</span>`,
      },
    );
    return {
      'pageheader-detail': await postHeader(t, sprite, 'ex-ph-more'),
      'pageheader-list': list,
      'pageheader-unavailable': unavailable,
    };
  }
  if (slug === 'tablist') {
    const empty = await renderHtml(EmptyState, {
      title: t(
        'Nenhuma arte ainda',
        'No art yet',
        'Todavía no hay arte',
        'Pas encore de visuel',
        'Noch kein Bild',
      ),
      text: t(
        'A arte vem depois do texto. Aprove um texto e a MAID faz duas opções naquela noite.',
        'The art comes after the text. Approve a text and MAID makes two options that night.',
        'El arte llega después del texto. Aprueba un texto y MAID hace dos opciones esa noche.',
        'Le visuel vient après le texte. Approuvez un texte et MAID en propose deux cette nuit-là.',
        'Das Bild kommt nach dem Text. Gib einen Text frei, und MAID macht in der Nacht zwei Vorschläge.',
      ),
      illustration: 'none',
      size: 'compact',
    });
    return {
      'tablist-default': await renderHtml(TabList, {
        label: tabsLabel(t, 1),
        items: tabs(t, 'text', false),
      }),
      'tablist-counts': await renderHtml(TabList, {
        label: tabsLabel(t, 2),
        items: tabs(t, 'text', true),
      }),
      'tablist-not-yet': await renderHtml(
        Stack,
        { gap: 4 },
        (await renderHtml(TabList, { label: tabsLabel(t, 3), items: tabs(t, 'art', true) })) +
          empty,
      ),
      'tablist-many': await renderHtml(TabList, {
        label: tabsLabel(t, 4),
        items: tabs(t, 'schedule', true, true),
      }),
    };
  }
  if (slug === 'toast') {
    const set = toastSet(t);
    const still = await Promise.all(
      set.map((toast) =>
        renderHtml(
          Toast,
          {
            status: toast.status,
            title: toast.title,
            link: toast.link,
            timeout: 0,
            closeLabel: closeLabel(t),
            sprite,
          },
          toast.text,
        ),
      ),
    );
    const live = await Promise.all(
      set.map((toast, n) =>
        renderHtml(
          Toast,
          {
            status: toast.status,
            title: toast.title,
            link: toast.link,
            id: `ex-toast-${n + 1}`,
            hidden: true,
            closeLabel: closeLabel(t),
            sprite,
          },
          toast.text,
        ),
      ),
    );
    const buttons = await Promise.all(
      set.map((_, n) =>
        renderHtml(
          Button,
          { size: 'small', 'data-toast-show': `ex-toast-${n + 1}` },
          [
            t(
              'Chegou algo',
              'Something arrived',
              'Llegó algo',
              'Quelque chose est arrivé',
              'Etwas ist angekommen',
            ),
            t(
              'Terminou bem',
              'It finished well',
              'Terminó bien',
              'C’est bien fini',
              'Gut erledigt',
            ),
            t(
              'Precisa de atenção',
              'Needs attention',
              'Necesita atención',
              'À surveiller',
              'Braucht Aufmerksamkeit',
            ),
            t('Falhou', 'It failed', 'Falló', 'Échec', 'Fehlgeschlagen'),
          ][n] ?? '',
        ),
      ),
    );
    return {
      'toast-tones': await renderHtml(Stack, { gap: 3 }, still.join('')),
      'toast-stack': `${await renderHtml(Inline, { gap: 2 }, buttons.join(''))}${await renderHtml(
        ToastStack,
        { label: t('Alertas', 'Alerts', 'Alertas', 'Alertes', 'Hinweise') },
        live.join(''),
      )}`,
    };
  }
  if (slug === 'datatable')
    return {
      'datatable-ready': await postsTable(t, sprite, 'ex-dt-ready', 'ready', {
        selectable: true,
        around: true,
      }),
      'datatable-empty': await postsTable(t, sprite, 'ex-dt-empty', 'empty', {
        label: t('Posts, vazia', 'Posts, empty', 'Posts, vacía', 'Posts, vide', 'Beiträge, leer'),
      }),
      'datatable-failed': await postsTable(t, sprite, 'ex-dt-failed', 'failed', {
        label: t(
          'Posts, falhou',
          'Posts, failed',
          'Posts, falló',
          'Posts, échec',
          'Beiträge, fehlgeschlagen',
        ),
      }),
    };
  return undefined;
}

/** The playgrounds of these components; undefined for any other page. */
export async function headersTablesPlayground(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<
  | { controls: Control[]; combos: Record<string, string>; text: string; placeholder: string }
  | undefined
> {
  const t = say(lang);
  const yesNo = (name: string, label: string) => ({
    name,
    label,
    options: [
      { value: '', label: t('Sem', 'Without', 'Sin', 'Sans', 'Ohne') },
      { value: name, label: t('Com', 'With', 'Con', 'Avec', 'Mit') },
    ],
  });
  if (slug === 'tablist') {
    const combos: Record<string, string> = {};
    for (const counts of ['', 'counts'])
      combos[counts] = await renderHtml(TabList, {
        label: tabsLabel(t, 9),
        items: tabs(t, 'text', Boolean(counts)),
      });
    return {
      controls: [yesNo('counts', t('Contagens', 'Counts', 'Recuentos', 'Comptes', 'Anzahlen'))],
      combos,
      text: '',
      placeholder: '',
    };
  }
  if (slug === 'toast') {
    const set = toastSet(t);
    const combos: Record<string, string> = {};
    for (const [n, value] of ['', 'ok', 'warn', 'error'].entries()) {
      const toast = set[n];
      if (!toast) continue;
      combos[value] = await renderHtml(
        Toast,
        {
          status: toast.status,
          title: toast.title,
          link: toast.link,
          timeout: 0,
          closeLabel: closeLabel(t),
          sprite,
        },
        toast.text,
      );
    }
    return {
      controls: [
        {
          name: 'status',
          label: t('Tom', 'Tone', 'Tono', 'Ton', 'Ton'),
          options: [
            {
              value: '',
              label: t('Informação', 'Info', 'Información', 'Information', 'Information'),
            },
            { value: 'ok', label: t('Certo', 'Ok', 'Correcto', 'Succès', 'Erfolg') },
            { value: 'warn', label: t('Atenção', 'Warn', 'Atención', 'Attention', 'Achtung') },
            { value: 'error', label: t('Erro', 'Error', 'Error', 'Erreur', 'Fehler') },
          ],
        },
      ],
      combos,
      text: '',
      placeholder: '',
    };
  }
  if (slug === 'pageheader') {
    const combos: Record<string, string> = {};
    for (const status of ['', 'status'])
      for (const facts of ['', 'facts'])
        combos[`${status}|${facts}`] = await renderHtml(
          PageHeader,
          {
            level: 3,
            title: t(
              'Um Mac mini como servidor',
              'A Mac mini as a server',
              'Un Mac mini como servidor',
              'Un Mac mini comme serveur',
              'Ein Mac mini als Server',
            ),
            trail: [
              {
                text: t(
                  'Quadro de posts',
                  'Posts board',
                  'Tablero de posts',
                  'Tableau des posts',
                  'Beitragsboard',
                ),
                href: '#board',
              },
            ],
            trailLabel: t(
              'Caminho do playground',
              'Playground path',
              'Ruta del playground',
              'Chemin du playground',
              'Pfad des Playgrounds',
            ),
            status: status
              ? {
                  text: t(
                    'Esperando você',
                    'Waiting for you',
                    'Esperándote',
                    'Vous attend',
                    'Wartet auf dich',
                  ),
                  status: 'warn',
                }
              : undefined,
            facts: facts
              ? [
                  {
                    icon: 'calendar',
                    text: t(
                      'Escrito hoje, 02:14',
                      'Written tonight, 02:14',
                      'Escrito esta noche, 02:14',
                      'Écrit cette nuit, 02:14',
                      'Heute Nacht geschrieben, 02:14',
                    ),
                  },
                  {
                    icon: 'task',
                    text: t(
                      'Rodada 1 de textos',
                      'Round 1 of texts',
                      'Ronda 1 de textos',
                      'Série 1 de textes',
                      'Textrunde 1',
                    ),
                  },
                ]
              : undefined,
            sprite,
          },
          {
            actions: await renderHtml(
              Button,
              {},
              t('Ver a ideia', 'See the idea', 'Ver la idea', 'Voir l’idée', 'Idee ansehen'),
            ),
          },
        );
    return {
      controls: [
        yesNo('status', t('Estado', 'Status', 'Estado', 'État', 'Status')),
        yesNo('facts', t('Fatos', 'Facts', 'Datos', 'Faits', 'Fakten')),
      ],
      combos,
      text: '',
      placeholder: '',
    };
  }
  if (slug === 'datatable') {
    const states: [TableState, string][] = [
      ['ready', t('Pronta', 'Ready', 'Lista', 'Prête', 'Bereit')],
      ['loading', t('Carregando', 'Loading', 'Cargando', 'Chargement', 'Lädt')],
      ['empty', t('Vazia', 'Empty', 'Vacía', 'Vide', 'Leer')],
      ['filtered', t('Filtrada', 'Filtered', 'Filtrada', 'Filtrée', 'Gefiltert')],
      ['failed', t('Falhou', 'Failed', 'Falló', 'Échec', 'Fehlgeschlagen')],
    ];
    const combos: Record<string, string> = {};
    for (const [state] of states)
      combos[state] = await postsTable(t, sprite, 'pg-dt', state, {
        label: t(
          'Posts no playground',
          'Posts in the playground',
          'Posts en el playground',
          'Posts du playground',
          'Beiträge im Playground',
        ),
      });
    return {
      controls: [
        {
          name: 'state',
          label: t('Estado', 'State', 'Estado', 'État', 'Zustand'),
          options: states.map(([value, label]) => ({ value, label })),
        },
      ],
      combos,
      text: '',
      placeholder: '',
    };
  }
  return undefined;
}
