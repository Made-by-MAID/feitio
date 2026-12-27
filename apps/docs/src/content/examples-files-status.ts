import ActivityList from '@feitio/astro/ActivityList.astro';
import AttachmentList from '@feitio/astro/AttachmentList.astro';
import Avatar from '@feitio/astro/Avatar.astro';
import FileInput from '@feitio/astro/FileInput.astro';
import FilePreview from '@feitio/astro/FilePreview.astro';
import Grid from '@feitio/astro/Grid.astro';
import Inline from '@feitio/astro/Inline.astro';
import ProgressBar from '@feitio/astro/ProgressBar.astro';
import SegmentedBar from '@feitio/astro/SegmentedBar.astro';
import StatCard from '@feitio/astro/StatCard.astro';
import StatusDot from '@feitio/astro/StatusDot.astro';
import Stepper from '@feitio/astro/Stepper.astro';
import Thumbnail from '@feitio/astro/Thumbnail.astro';
import Timestamp from '@feitio/astro/Timestamp.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/**
 * The live examples of the Files and the Status and numbers components (FileInput, AttachmentList,
 * Thumbnail, FilePreview, StatCard, ProgressBar, SegmentedBar, Stepper, StatusDot, Avatar, Timestamp
 * and ActivityList), rendered by the components themselves. The moments are read against a fixed now,
 * so the pages build the same every time.
 */

/** The now the examples' moments are read against: Sunday 27 December 2026, noon in São Paulo. */
export const EXAMPLE_NOW = '2026-12-27T15:00:00Z';

/** The site's root, from the sprite's path. */
function siteBase(sprite: string): string {
  return sprite.replace(/feitio\/icons\/sprite\.svg$/, '');
}

/** The words of a step, of a part or of a row, in the page's language. */
function say(lang: Locale) {
  return (pt: string, en: string, es: string, fr: string, de: string) =>
    w(pt, en, es, fr, de)[lang];
}

/** A demo as wide as its example: a list, a bar or cards take the width they are given. */
function wide(html: string): string {
  return `<div class="wide-demo">${html}</div>`;
}

/** The size words of the docs' language (1,8 MB in Portuguese, 1.8 MB in English). */
function sizeLang(lang: Locale): string {
  return lang === 'pt' ? 'pt-BR' : lang;
}

async function fileInputDemo(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  const input = await renderHtml(FileInput, {
    id: 'demo-file-input',
    label: t(
      'Solte uma imagem aqui',
      'Drop a picture here',
      'Suelta una imagen aquí',
      'Déposez une image ici',
      'Bild hier ablegen',
    ),
    hint: t(
      'PNG, JPG ou WebP, até 10 MB',
      'PNG, JPG or WebP, up to 10 MB',
      'PNG, JPG o WebP, hasta 10 MB',
      'PNG, JPG ou WebP, 10 Mo au plus',
      'PNG, JPG oder WebP, bis 10 MB',
    ),
    button: t(
      'Escolher um arquivo',
      'Choose a file',
      'Elegir un archivo',
      'Choisir un fichier',
      'Datei auswählen',
    ),
    dropLabel: t(
      'Solte para adicionar',
      'Drop to add',
      'Suelta para añadir',
      'Déposez pour ajouter',
      'Ablegen zum Hinzufügen',
    ),
    accept: '.png,.jpg,.jpeg,.webp',
    multiple: true,
    maxSize: 10 * 1024 * 1024,
    lang: sizeLang(lang),
    types: t(
      'PNG, JPG ou WebP',
      'PNG, JPG or WebP',
      'PNG, JPG o WebP',
      'PNG, JPG ou WebP',
      'PNG, JPG oder WebP',
    ),
    typeError: t(
      '“{name}” não entrou: use {types}.',
      '“{name}” was not added: use {types}.',
      '“{name}” no se añadió: usa {types}.',
      '« {name} » n’a pas été ajouté : utilisez {types}.',
      '„{name}“ wurde nicht hinzugefügt: Nimm {types}.',
    ),
    sizeError: t(
      '“{name}” não entrou: passa de {size}.',
      '“{name}” was not added: it is over {size}.',
      '“{name}” no se añadió: pasa de {size}.',
      '« {name} » n’a pas été ajouté : il dépasse {size}.',
      '„{name}“ wurde nicht hinzugefügt: Es ist größer als {size}.',
    ),
    sprite,
  });
  const list = await renderHtml(AttachmentList, {
    label: t(
      'Imagens do post',
      'Pictures of the post',
      'Imágenes del post',
      'Images du post',
      'Bilder des Beitrags',
    ),
    removeLabel: t('Remover', 'Remove', 'Quitar', 'Retirer', 'Entfernen'),
    items: [
      {
        id: 'demo-file-model',
        name: 'linkedin.png',
        src: `${siteBase(sprite)}examples/post.svg`,
        meta: '1080 × 1350 · 1,8 MB'.replace(',', lang === 'en' ? '.' : ','),
      },
    ],
  });
  return `<div class="files-demo" data-demo-files data-size-lang="${sizeLang(lang)}">${input}${list}</div>`;
}

async function attachmentsDemo(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  const base = siteBase(sprite);
  return renderHtml(AttachmentList, {
    label: t(
      'Anexos do post',
      'Attachments of the post',
      'Adjuntos del post',
      'Pièces jointes du post',
      'Anhänge des Beitrags',
    ),
    removeLabel: t('Remover', 'Remove', 'Quitar', 'Retirer', 'Entfernen'),
    stopLabel: t('Parar', 'Stop', 'Parar', 'Arrêter', 'Stoppen'),
    retryLabel: t('Tentar de novo', 'Try again', 'Reintentar', 'Réessayer', 'Erneut versuchen'),
    uploadingLabel: t('Enviando', 'Uploading', 'Subiendo', 'Envoi de', 'Lädt hoch:'),
    items: [
      {
        id: 'art-a',
        name: 'art-round-2-a.png',
        src: `${base}examples/post.svg`,
        state: 'uploading',
        progress: 64,
        meta: t(
          'Enviando · 64% · 1,3 de 2,1 MB',
          'Uploading · 64% · 1.3 of 2.1 MB',
          'Subiendo · 64% · 1,3 de 2,1 MB',
          'Envoi · 64 % · 1,3 sur 2,1 Mo',
          'Lädt hoch · 64 % · 1,3 von 2,1 MB',
        ),
      },
      {
        id: 'linkedin',
        name: 'linkedin.png',
        src: `${base}examples/post.svg`,
        meta: t(
          '1080 × 1350 · 1,8 MB',
          '1080 × 1350 · 1.8 MB',
          '1080 × 1350 · 1,8 MB',
          '1080 × 1350 · 1,8 Mo',
          '1080 × 1350 · 1,8 MB',
        ),
      },
      {
        id: 'research',
        name: 'research.pdf',
        state: 'error',
        error: t(
          'Não enviado: a conexão caiu.',
          'Not uploaded: the connection dropped.',
          'No se subió: se cortó la conexión.',
          'Pas envoyé : la connexion a été coupée.',
          'Nicht hochgeladen: Die Verbindung ist abgebrochen.',
        ),
      },
    ],
  });
}

/** A sample and its caption, for a row of sizes. */
function captioned(html: string, caption: string): string {
  return `<figure>${html}<figcaption>${caption}</figcaption></figure>`;
}

async function thumbnailsDemo(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  const src = `${siteBase(sprite)}examples/post.svg`;
  const alt = t(
    'Um sol desenhado sobre dois morros',
    'A hand-drawn sun over two hills',
    'Un sol dibujado sobre dos colinas',
    'Un soleil dessiné au-dessus de deux collines',
    'Eine gezeichnete Sonne über zwei Hügeln',
  );
  const items = [
    captioned(
      await renderHtml(Thumbnail, { name: 'linkedin.png', src, alt, size: 'small' }),
      'small · 40',
    ),
    captioned(await renderHtml(Thumbnail, { name: 'linkedin.png', src, alt }), 'medium · 80'),
    captioned(
      await renderHtml(Thumbnail, { name: 'linkedin.png', src, alt, size: 'large', href: src }),
      t(
        'large · 160, link',
        'large · 160, a link',
        'large · 160, enlace',
        'large · 160, lien',
        'large · 160, Link',
      ),
    ),
    captioned(
      await renderHtml(Thumbnail, { name: 'research.pdf' }),
      t(
        'sem prévia: o tipo',
        'no preview: the type',
        'sin vista previa: el tipo',
        'sans aperçu : le type',
        'ohne Vorschau: der Typ',
      ),
    ),
  ];
  return `<div class="thumb-sizes">${items.join('')}</div>`;
}

async function previewImage(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  return renderHtml(FilePreview, {
    src: `${siteBase(sprite)}examples/post.svg`,
    name: 'linkedin.png',
    alt: t(
      'Um sol desenhado sobre dois morros',
      'A hand-drawn sun over two hills',
      'Un sol dibujado sobre dos colinas',
      'Un soleil dessiné au-dessus de deux collines',
      'Eine gezeichnete Sonne über zwei Hügeln',
    ),
    caption: '1080 × 1350',
  });
}

async function previewOther(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  return renderHtml(FilePreview, {
    src: `${siteBase(sprite)}examples/post.svg`,
    name: 'notes.docx',
    size: t('84 KB', '84 KB', '84 KB', '84 Ko', '84 KB'),
    noPreviewLabel: t(
      'não pode ser mostrado aqui',
      'cannot be shown here',
      'no se puede mostrar aquí',
      'ne peut pas être affiché ici',
      'kann hier nicht angezeigt werden',
    ),
    downloadLabel: t('Baixar', 'Download', 'Descargar', 'Télécharger', 'Herunterladen'),
  });
}

async function statCardsDemo(lang: Locale): Promise<string> {
  const t = say(lang);
  const label = t(
    'Posts este mês',
    'Posts this month',
    'Posts este mes',
    'Posts ce mois-ci',
    'Beiträge diesen Monat',
  );
  const cards = [
    await renderHtml(StatCard, {
      label,
      value: 6,
      change: t(
        '2 a mais que novembro',
        '2 more than November',
        '2 más que noviembre',
        '2 de plus qu’en novembre',
        '2 mehr als im November',
      ),
      trend: 'better',
    }),
    await renderHtml(StatCard, {
      label,
      value: 6,
      of: t('de 8', 'of 8', 'de 8', 'sur 8', 'von 8'),
      goal: { value: 6, max: 8 },
      href: '#ex-statcard-cards',
    }),
    await renderHtml(StatCard, {
      label,
      loading: true,
      loadingLabel: t('Carregando…', 'Loading…', 'Cargando…', 'Chargement…', 'Lädt…'),
    }),
  ];
  return renderHtml(Grid, { min: 'narrow' }, cards.join(''));
}

async function progressKnown(lang: Locale): Promise<string> {
  const t = say(lang);
  const bars = [
    await renderHtml(ProgressBar, {
      label: t(
        '3 de 5 textos escritos',
        '3 of 5 texts written',
        '3 de 5 textos escritos',
        '3 textes écrits sur 5',
        '3 von 5 Texten geschrieben',
      ),
      value: 3,
      max: 5,
    }),
    await renderHtml(ProgressBar, {
      label: t(
        'Backup: tudo copiado',
        'Backup: all copied',
        'Copia: todo copiado',
        'Sauvegarde : tout est copié',
        'Backup: alles kopiert',
      ),
      value: 100,
      tone: 'ok',
    }),
    await renderHtml(ProgressBar, {
      label: t(
        'Disco: 85% cheio',
        'Disk: 85% full',
        'Disco: 85 % lleno',
        'Disque : plein à 85 %',
        'Festplatte: 85 % voll',
      ),
      value: 85,
      tone: 'warn',
    }),
    await renderHtml(ProgressBar, {
      label: t(
        'Envio parado em 40%',
        'Upload stopped at 40%',
        'Subida detenida en 40 %',
        'Envoi arrêté à 40 %',
        'Hochladen bei 40 % gestoppt',
      ),
      value: 40,
      tone: 'error',
    }),
  ];
  return bars.join('');
}

async function progressValues(lang: Locale): Promise<string> {
  const t = say(lang);
  const decimal = (n: number) =>
    new Intl.NumberFormat(sizeLang(lang), { minimumFractionDigits: 2 }).format(n);
  const sources: [string, number][] = [
    ['Hacker News', 0.81],
    ['Lobsters', 0.64],
    ['Reddit', 0.47],
    [
      t(
        'Boletim da semana',
        'Weekly newsletter',
        'Boletín semanal',
        'Lettre de la semaine',
        'Wochen-Newsletter',
      ),
      0.22,
    ],
  ];
  const bars: string[] = [];
  for (const [label, value] of sources)
    bars.push(
      await renderHtml(ProgressBar, {
        label,
        value,
        max: 1,
        variant: 'value',
        valueText: decimal(value),
      }),
    );
  return bars.join('');
}

async function segmentedDemo(lang: Locale): Promise<string> {
  const t = say(lang);
  return renderHtml(SegmentedBar, {
    label: t(
      'Posts por etapa',
      'Posts by stage',
      'Posts por etapa',
      'Posts par étape',
      'Beiträge nach Phase',
    ),
    parts: [
      { label: t('Ideias', 'Ideas', 'Ideas', 'Idées', 'Ideen'), value: 4, tone: 'soft' },
      { label: t('Rascunho', 'Draft', 'Borrador', 'Brouillon', 'Entwurf'), value: 2, tone: 'warn' },
      { label: t('Arte', 'Art', 'Arte', 'Image', 'Bild'), value: 1, tone: 'accent' },
      {
        label: t('Agendado', 'Scheduled', 'Programado', 'Planifié', 'Geplant'),
        value: 3,
        tone: 'ink',
      },
      {
        label: t('Publicado', 'Published', 'Publicado', 'Publié', 'Veröffentlicht'),
        value: 18,
        tone: 'ok',
      },
    ],
  });
}

function stateLabels(lang: Locale): Record<string, string> {
  const t = say(lang);
  return {
    done: t('feito', 'done', 'hecho', 'fait', 'erledigt'),
    current: t('agora', 'now', 'ahora', 'en cours', 'jetzt'),
    upcoming: t('a fazer', 'to do', 'por hacer', 'à faire', 'offen'),
    error: t('falhou', 'failed', 'falló', 'échoué', 'fehlgeschlagen'),
  };
}

async function stepperAcross(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  const done = t('Feito', 'Done', 'Hecho', 'Fait', 'Erledigt');
  return renderHtml(Stepper, {
    label: t(
      'Etapas do post',
      'Steps of the post',
      'Etapas del post',
      'Étapes du post',
      'Schritte des Beitrags',
    ),
    stateLabels: stateLabels(lang),
    sprite,
    steps: [
      { label: t('Ideia', 'Idea', 'Idea', 'Idée', 'Idee'), state: 'done', detail: done },
      { label: t('Texto', 'Text', 'Texto', 'Texte', 'Text'), state: 'done', detail: done },
      {
        label: t('Arte', 'Art', 'Arte', 'Image', 'Bild'),
        state: 'current',
        detail: t(
          'Esperando você',
          'Waiting for you',
          'Esperándote',
          'Vous attend',
          'Wartet auf dich',
        ),
      },
      {
        label: t('Agenda', 'Schedule', 'Agenda', 'Planning', 'Planung'),
        state: 'upcoming',
        detail: t('Não começou', 'Not started', 'Sin empezar', 'Pas commencé', 'Nicht begonnen'),
      },
    ],
  });
}

async function stepperDown(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  const when = new Intl.DateTimeFormat(sizeLang(lang), {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date('2026-12-17T12:00:00Z'));
  return renderHtml(Stepper, {
    label: t('Publicação', 'Publishing', 'Publicación', 'Publication', 'Veröffentlichung'),
    orientation: 'down',
    stateLabels: stateLabels(lang),
    sprite,
    steps: [
      {
        label: t('Agendado', 'Scheduled', 'Programado', 'Planifié', 'Geplant'),
        state: 'done',
        detail: when,
      },
      {
        label: t(
          'A publicação falhou',
          'Publishing failed',
          'La publicación falló',
          'La publication a échoué',
          'Veröffentlichen fehlgeschlagen',
        ),
        state: 'error',
        detail: t(
          'O LinkedIn não respondeu. A MAID tenta de novo às 09:15.',
          'LinkedIn did not answer. MAID tries again at 09:15.',
          'LinkedIn no respondió. MAID lo intenta de nuevo a las 09:15.',
          'LinkedIn n’a pas répondu. MAID réessaie à 09:15.',
          'LinkedIn hat nicht geantwortet. MAID versucht es um 09:15 erneut.',
        ),
      },
      {
        label: t('Publicado', 'Published', 'Publicado', 'Publié', 'Veröffentlicht'),
        state: 'upcoming',
        detail: t('Ainda não', 'Not yet', 'Todavía no', 'Pas encore', 'Noch nicht'),
      },
    ],
  });
}

async function statusDots(lang: Locale): Promise<string> {
  const t = say(lang);
  const dots = [
    await renderHtml(
      StatusDot,
      { tone: 'ok', pulse: true },
      t('Rodando', 'Running', 'En marcha', 'En cours', 'Läuft'),
    ),
    await renderHtml(
      StatusDot,
      { tone: 'warn' },
      t('Descansando', 'Resting', 'Descansando', 'Au repos', 'Ruht'),
    ),
    await renderHtml(
      StatusDot,
      { tone: 'error' },
      t('Falhou', 'Failed', 'Falló', 'Échoué', 'Fehlgeschlagen'),
    ),
    await renderHtml(StatusDot, { tone: 'off' }, t('Desligado', 'Off', 'Apagado', 'Éteint', 'Aus')),
  ];
  return renderHtml(Inline, { gap: 4 }, dots.join(''));
}

async function avatars(): Promise<string> {
  const items = [
    await renderHtml(Avatar, { name: 'Henrique Artur', size: 'small' }),
    await renderHtml(Avatar, { name: 'Henrique Artur' }),
    await renderHtml(Avatar, { name: 'MAID', size: 'large', variant: 'ink' }),
  ];
  return renderHtml(Inline, { gap: 3 }, items.join(''));
}

async function timestamps(lang: Locale): Promise<string> {
  const moments = [
    '2026-12-27T14:59:40Z',
    '2026-12-27T14:57:00Z',
    '2026-12-27T12:12:00Z',
    '2026-12-27T00:14:00Z',
    '2026-12-17T12:00:00Z',
    '2025-12-18T12:00:00Z',
  ];
  const stamps: string[] = [];
  for (const value of moments)
    stamps.push(await renderHtml(Timestamp, { value, now: EXAMPLE_NOW, lang: sizeLang(lang) }));
  return renderHtml(Inline, { gap: 4 }, stamps.join(''));
}

async function activity(lang: Locale, sprite: string): Promise<string> {
  const t = say(lang);
  return renderHtml(ActivityList, {
    label: t(
      'Atividade do post',
      'Activity of the post',
      'Actividad del post',
      'Activité du post',
      'Aktivität des Beitrags',
    ),
    now: EXAMPLE_NOW,
    lang: sizeLang(lang),
    detailsLabel: t('Detalhes', 'Details', 'Detalles', 'Détails', 'Details'),
    sprite,
    items: [
      {
        who: 'MAID',
        what: t(
          'escreveu a rodada 1 dos textos',
          'wrote round 1 of the texts',
          'escribió la ronda 1 de los textos',
          'a écrit la première série de textes',
          'hat Runde 1 der Texte geschrieben',
        ),
        at: '2026-12-27T05:14:00Z',
        avatar: { variant: 'ink' },
      },
      {
        who: t('Você', 'You', 'Tú', 'Vous', 'Du'),
        what: t(
          'aprovou a ideia',
          'approved the idea',
          'aprobaste la idea',
          'avez approuvé l’idée',
          'hast die Idee freigegeben',
        ),
        at: '2026-12-11T21:40:00Z',
        avatar: { name: 'Henrique Artur' },
        detail: t(
          'Com a nota: “boa, mas mais curta; sem a parte do histórico”.',
          'With the note: “good, but shorter; leave out the history part”.',
          'Con la nota: “buena, pero más corta; sin la parte de la historia”.',
          'Avec la note : « bien, mais plus court ; sans la partie historique ».',
          'Mit der Notiz: „gut, aber kürzer; ohne den Teil zur Geschichte“.',
        ),
      },
      {
        who: t(
          'A rotina da noite',
          'The night routine',
          'La rutina de la noche',
          'La routine de nuit',
          'Die Nachtroutine',
        ),
        what: t(
          'achou a ideia no Hacker News',
          'found the idea on Hacker News',
          'encontró la idea en Hacker News',
          'a trouvé l’idée sur Hacker News',
          'hat die Idee bei Hacker News gefunden',
        ),
        at: '2026-12-11T07:00:00Z',
        avatar: { variant: 'system' },
      },
    ],
  });
}

async function activityEmpty(lang: Locale): Promise<string> {
  const t = say(lang);
  return renderHtml(ActivityList, {
    label: t('Atividade', 'Activity', 'Actividad', 'Activité', 'Aktivität'),
    items: [],
    empty: t(
      'Nada aconteceu aqui ainda.',
      'Nothing happened here yet.',
      'Aquí no ha pasado nada todavía.',
      'Rien ne s’est encore passé ici.',
      'Hier ist noch nichts passiert.',
    ),
  });
}

/** The examples that keep their own size; the others take the example's whole width. */
const OWN_SIZE = ['thumbnails', 'avatars', 'status-dots', 'timestamps', 'file-input'];

/** The live examples of one of these components' pages, by key; undefined for any other page. */
export async function filesStatusExamples(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string> | undefined> {
  const examples = await examplesOf(slug, lang, sprite);
  if (!examples) return undefined;
  return Object.fromEntries(
    Object.entries(examples).map(([key, html]) => [
      key,
      OWN_SIZE.includes(key) ? html : wide(html),
    ]),
  );
}

async function examplesOf(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string> | undefined> {
  if (slug === 'fileinput') return { 'file-input': await fileInputDemo(lang, sprite) };
  if (slug === 'attachmentlist') return { attachments: await attachmentsDemo(lang, sprite) };
  if (slug === 'thumbnail') return { thumbnails: await thumbnailsDemo(lang, sprite) };
  if (slug === 'filepreview')
    return {
      'preview-image': await previewImage(lang, sprite),
      'preview-other': await previewOther(lang, sprite),
    };
  if (slug === 'statcard') return { 'stat-cards': await statCardsDemo(lang) };
  if (slug === 'progressbar')
    return {
      'progress-known': await progressKnown(lang),
      'progress-unknown': await renderHtml(ProgressBar, {
        label: say(lang)(
          'Fazendo a arte…',
          'Making the art…',
          'Haciendo el arte…',
          'Création de l’image…',
          'Das Bild entsteht…',
        ),
      }),
      'progress-values': await progressValues(lang),
    };
  if (slug === 'segmentedbar') return { 'segmented-bar': await segmentedDemo(lang) };
  if (slug === 'stepper')
    return {
      'stepper-across': await stepperAcross(lang, sprite),
      'stepper-down': await stepperDown(lang, sprite),
    };
  if (slug === 'statusdot') return { 'status-dots': await statusDots(lang) };
  if (slug === 'avatar') return { avatars: await avatars() };
  if (slug === 'timestamp') return { timestamps: await timestamps(lang) };
  if (slug === 'activitylist')
    return { activity: await activity(lang, sprite), 'activity-empty': await activityEmpty(lang) };
  return undefined;
}
