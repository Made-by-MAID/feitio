import Button from '@feitio/astro/Button.astro';
import Calendar from '@feitio/astro/Calendar.astro';
import DateInput from '@feitio/astro/DateInput.astro';
import DateRangeInput from '@feitio/astro/DateRangeInput.astro';
import Field from '@feitio/astro/Field.astro';
import Inline from '@feitio/astro/Inline.astro';
import NumberInput from '@feitio/astro/NumberInput.astro';
import OtpField from '@feitio/astro/OtpField.astro';
import Radios from '@feitio/astro/Radios.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/**
 * The live examples of the dates, numbers and codes (DateInput, Calendar, DateRangeInput,
 * NumberInput, OtpField), of the Radios cards and of the copy Button. Today is fixed, so the pages
 * build the same every time.
 */
export const DOCS_TODAY = '2026-12-13';

/** The language of the dates' words on each page; the format stays dd/mm/yyyy. */
export const DATE_LOCALE: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
  fr: 'fr',
  de: 'de',
};

/** The words every DateInput and Calendar of a page says, in its language. */
export function dateWords(lang: Locale): Record<string, string> {
  return {
    today: DOCS_TODAY,
    locale: DATE_LOCALE[lang],
    placeholder: w('dd/mm/aaaa', 'dd/mm/yyyy', 'dd/mm/aaaa', 'jj/mm/aaaa', 'TT/MM/JJJJ')[lang],
    pickLabel: w(
      'Escolher no calendário',
      'Pick in the calendar',
      'Elegir en el calendario',
      'Choisir dans le calendrier',
      'Im Kalender wählen',
    )[lang],
    calendarLabel: w('Calendário', 'Calendar', 'Calendario', 'Calendrier', 'Kalender')[lang],
    prevLabel: w(
      'Mês anterior',
      'Previous month',
      'Mes anterior',
      'Mois précédent',
      'Voriger Monat',
    )[lang],
    nextLabel: w('Próximo mês', 'Next month', 'Mes siguiente', 'Mois suivant', 'Nächster Monat')[
      lang
    ],
  };
}

/** The words of a DateRangeInput, in the page's language. */
export function rangeWords(lang: Locale): Record<string, string> {
  return {
    fromLabel: w('De', 'From', 'Desde', 'Du', 'Von')[lang],
    toLabel: w('Até', 'To', 'Hasta', 'Au', 'Bis')[lang],
    orderError: w(
      'A data final ({to}) vem antes da inicial ({from}).',
      'The end date ({to}) comes before the start date ({from}).',
      'La fecha final ({to}) va antes de la inicial ({from}).',
      'La date de fin ({to}) vient avant la date de début ({from}).',
      'Das Enddatum ({to}) liegt vor dem Startdatum ({from}).',
    )[lang],
    dayLabel: w('1 dia', '1 day', '1 día', '1 jour', '1 Tag')[lang],
    daysLabel: w('{n} dias', '{n} days', '{n} días', '{n} jours', '{n} Tage')[lang],
  };
}

function publishLabel(lang: Locale): string {
  return w('Publicar em', 'Publish on', 'Publicar el', 'Publier le', 'Veröffentlichen am')[lang];
}

function fromTodayHint(lang: Locale): string {
  return w(
    'Dia, mês e ano, como 18/12/2026. De hoje em diante.',
    'Day, month and year, like 18/12/2026. From today on.',
    'Día, mes y año, como 18/12/2026. De hoy en adelante.',
    "Jour, mois et année, comme 18/12/2026. À partir d'aujourd'hui.",
    'Tag, Monat und Jahr, wie 18/12/2026. Ab heute.',
  )[lang];
}

/** A text of the round, for the Radios cards. */
function roundText(lang: Locale, letter: 'A' | 'B' | 'C') {
  const t = {
    A: {
      angle: w('O que custa', 'What it costs', 'Lo que cuesta', 'Ce que ça coûte', 'Was es kostet'),
      words: 192,
      text: w(
        'Por oito meses meu agente de IA viveu numa VM na nuvem. A conta subia todo mês.',
        'For eight months my AI agent lived on a cloud VM. The bill went up every month.',
        'Durante ocho meses mi agente de IA vivió en una VM en la nube. La factura subía cada mes.',
        "Pendant huit mois, mon agent d'IA a vécu sur une VM dans le cloud. La facture montait chaque mois.",
        'Acht Monate lang lebte mein KI-Agent auf einer Cloud-VM. Die Rechnung stieg jeden Monat.',
      ),
      titles: [
        w(
          'Tirei meu agente de IA da nuvem e pus num Mac mini',
          'I moved my AI agent from a cloud VM to a Mac mini',
          'Saqué mi agente de IA de la nube y lo puse en un Mac mini',
          "J'ai sorti mon agent d'IA du cloud pour un Mac mini",
          'Ich habe meinen KI-Agenten von der Cloud auf einen Mac mini geholt',
        ),
        w(
          'O servidor mais barato que tenho é um Mac mini',
          'The cheapest server I own is a Mac mini',
          'El servidor más barato que tengo es un Mac mini',
          "Le serveur le moins cher que j'ai est un Mac mini",
          'Mein günstigster Server ist ein Mac mini',
        ),
      ],
    },
    B: {
      angle: w(
        'A cerca que tive de construir',
        'The fence I had to build',
        'La valla que tuve que construir',
        "La clôture que j'ai dû construire",
        'Der Zaun, den ich bauen musste',
      ),
      words: 191,
      text: w(
        'Quando meu agente vivia numa VM, a VM era a cerca. O que ele fizesse, só podia quebrar a VM.\n\nLevá-lo para um Mac mini tirou essa cerca, então tive de construir uma à mão.',
        'When my agent lived on a VM, the VM was the fence. Whatever it did, it could only break the VM.\n\nMoving it to a Mac mini took that fence away, so I had to build one by hand.',
        'Cuando mi agente vivía en una VM, la VM era la valla. Hiciera lo que hiciera, solo podía romper la VM.\n\nLlevarlo a un Mac mini quitó esa valla, así que tuve que construir una a mano.',
        "Quand mon agent vivait sur une VM, la VM était la clôture. Quoi qu'il fasse, il ne pouvait casser que la VM.\n\nLe passer sur un Mac mini a enlevé cette clôture : j'ai dû en construire une à la main.",
        'Als mein Agent auf einer VM lebte, war die VM der Zaun. Was er auch tat, er konnte nur die VM kaputt machen.\n\nDer Umzug auf einen Mac mini nahm diesen Zaun weg, also musste ich einen von Hand bauen.',
      ),
      titles: [
        w(
          'Dei ao meu agente de IA um computador só dele',
          'Giving an AI agent a computer of its own',
          'Le di a mi agente de IA un ordenador propio',
          "J'ai donné à mon agent d'IA son propre ordinateur",
          'Mein KI-Agent hat jetzt einen eigenen Computer',
        ),
        w(
          'A cerca saiu da VM e veio para a minha mesa',
          'The fence moved from the VM to my desk',
          'La valla pasó de la VM a mi mesa',
          'La clôture est passée de la VM à mon bureau',
          'Der Zaun zog von der VM auf meinen Schreibtisch',
        ),
      ],
    },
    C: {
      angle: w(
        'Uma rodada descartada',
        'A discarded round',
        'Una ronda descartada',
        'Un tour écarté',
        'Eine verworfene Runde',
      ),
      words: 188,
      text: w(
        'O primeiro rascunho, de antes da mudança.',
        'The first draft, from before the move.',
        'El primer borrador, de antes de la mudanza.',
        'Le premier brouillon, d’avant le déménagement.',
        'Der erste Entwurf, von vor dem Umzug.',
      ),
      titles: [],
    },
  }[letter];
  return {
    label: w(
      `Texto ${letter}`,
      `Text ${letter}`,
      `Texto ${letter}`,
      `Texte ${letter}`,
      `Text ${letter}`,
    )[lang],
    angle: t.angle[lang],
    meta: w(
      `${t.words} palavras`,
      `${t.words} words`,
      `${t.words} palabras`,
      `${t.words} mots`,
      `${t.words} Wörter`,
    )[lang],
    text: t.text[lang],
    titles: t.titles.map((title) => title[lang]),
  };
}

const TITLES = w('Os títulos', 'Its titles', 'Sus títulos', 'Ses titres', 'Seine Titel');

/** The live examples of these pages, by key; undefined for any other page. */
export async function datesExamples(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Record<string, string> | undefined> {
  const words = dateWords(lang);
  if (slug === 'dateinput')
    return {
      'dateinput-limits': await renderHtml(
        Field,
        { label: publishLabel(lang), for: 'ex-date', hint: fromTodayHint(lang), sprite },
        await renderHtml(DateInput, {
          id: 'ex-date',
          min: DOCS_TODAY,
          describedBy: 'ex-date-hint',
          ...words,
          sprite,
        }),
      ),
      'dateinput-filled': await renderHtml(
        Field,
        { label: publishLabel(lang), for: 'ex-date-filled', sprite },
        await renderHtml(DateInput, {
          id: 'ex-date-filled',
          name: 'publish',
          value: '2026-12-18',
          min: DOCS_TODAY,
          ...words,
          sprite,
        }),
      ),
      'dateinput-error': await renderHtml(
        Field,
        {
          label: publishLabel(lang),
          for: 'ex-date-error',
          hint: fromTodayHint(lang),
          error: w(
            'Escolha uma data de hoje em diante.',
            'Choose a date from today on.',
            'Elige una fecha de hoy en adelante.',
            "Choisissez une date à partir d'aujourd'hui.",
            'Wählen Sie ein Datum ab heute.',
          )[lang],
          sprite,
        },
        await renderHtml(DateInput, {
          id: 'ex-date-error',
          value: '2026-12-01',
          min: DOCS_TODAY,
          invalid: true,
          describedBy: 'ex-date-error-hint ex-date-error-error',
          ...words,
          sprite,
        }),
      ),
    };
  if (slug === 'calendar')
    return {
      'calendar-one': await renderHtml(Calendar, {
        value: '2026-12-18',
        min: DOCS_TODAY,
        today: words.today,
        locale: words.locale,
        prevLabel: words.prevLabel,
        nextLabel: words.nextLabel,
        sprite,
      }),
      'calendar-range': await renderHtml(Calendar, {
        range: true,
        start: '2026-12-18',
        end: '2026-12-23',
        today: words.today,
        locale: words.locale,
        prevLabel: words.prevLabel,
        nextLabel: words.nextLabel,
        sprite,
      }),
    };
  if (slug === 'daterangeinput')
    return {
      'daterange-filled': await renderHtml(DateRangeInput, {
        id: 'ex-range',
        from: '2026-12-18',
        to: '2026-12-23',
        min: DOCS_TODAY,
        hint: fromTodayHint(lang),
        ...rangeWords(lang),
        ...words,
        sprite,
      }),
      'daterange-error': await renderHtml(DateRangeInput, {
        id: 'ex-range-error',
        from: '2026-12-18',
        to: '2026-12-15',
        ...rangeWords(lang),
        ...words,
        sprite,
      }),
    };
  if (slug === 'numberinput') {
    const field = (id: string, label: string, hint: string | undefined, input: string) =>
      renderHtml(Field, { label, for: id, hint, sprite }, input);
    return {
      'number-whole': await field(
        'ex-num',
        w(
          'Textos na primeira rodada',
          'Texts in the first round',
          'Textos en la primera ronda',
          'Textes au premier tour',
          'Texte in der ersten Runde',
        )[lang],
        w(
          'Um número inteiro de 1 a 5, como 3.',
          'A whole number from 1 to 5, like 3.',
          'Un número entero del 1 al 5, como 3.',
          'Un nombre entier de 1 à 5, comme 3.',
          'Eine ganze Zahl von 1 bis 5, wie 3.',
        )[lang],
        await renderHtml(NumberInput, {
          id: 'ex-num',
          value: 3,
          min: 1,
          max: 5,
          describedBy: 'ex-num-hint',
        }),
      ),
      'number-money': await field(
        'ex-num-money',
        w(
          'Limite mensal para imagens',
          'Monthly limit for images',
          'Límite mensual para imágenes',
          'Plafond mensuel pour les images',
          'Monatliches Limit für Bilder',
        )[lang],
        undefined,
        await renderHtml(NumberInput, {
          id: 'ex-num-money',
          name: 'limit',
          value: 1250,
          decimals: 2,
          min: 0,
          prefix: 'R$',
          width: 10,
        }),
      ),
      'number-percent': await field(
        'ex-num-dashes',
        w(
          'Travessões, no máximo',
          'Dashes, at most',
          'Rayas, como máximo',
          'Tirets, au plus',
          'Gedankenstriche, höchstens',
        )[lang],
        undefined,
        await renderHtml(NumberInput, {
          id: 'ex-num-dashes',
          value: 2,
          decimals: 1,
          min: 0,
          suffix: w(
            'a cada 100 palavras',
            'per 100 words',
            'cada 100 palabras',
            'pour 100 mots',
            'pro 100 Wörter',
          )[lang],
        }),
      ),
    };
  }
  if (slug === 'otpfield') {
    const label = w(
      'Código enviado para o seu celular',
      'Code sent to your phone',
      'Código enviado a tu móvil',
      'Code envoyé sur votre téléphone',
      'An Ihr Handy gesendeter Code',
    )[lang];
    return {
      'otp-typing': await renderHtml(
        Field,
        {
          label,
          for: 'ex-otp',
          hint: w(
            'São 6 números.',
            'It has 6 digits.',
            'Son 6 números.',
            'Il a 6 chiffres.',
            'Er hat 6 Ziffern.',
          )[lang],
          sprite,
        },
        await renderHtml(OtpField, {
          id: 'ex-otp',
          value: '481',
          autoSubmit: false,
          describedBy: 'ex-otp-hint',
        }),
      ),
      'otp-error': await renderHtml(
        Field,
        {
          label,
          for: 'ex-otp-error',
          error: w(
            'Esse código não funcionou. Confira, ou peça um novo.',
            'That code did not work. Check it, or ask for a new one.',
            'Ese código no funcionó. Revísalo o pide uno nuevo.',
            "Ce code n'a pas marché. Vérifiez-le, ou demandez-en un nouveau.",
            'Dieser Code hat nicht funktioniert. Prüfen Sie ihn oder fordern Sie einen neuen an.',
          )[lang],
          sprite,
        },
        await renderHtml(OtpField, {
          id: 'ex-otp-error',
          value: '481902',
          invalid: true,
          autoSubmit: false,
          describedBy: 'ex-otp-error-error',
        }),
      ),
    };
  }
  if (slug === 'radios') {
    const [a, b, c] = (['A', 'B', 'C'] as const).map((letter) => roundText(lang, letter));
    const ok = w(
      'Sem sinais de IA',
      'No AI signs',
      'Sin señales de IA',
      "Aucun signe d'IA",
      'Keine KI-Zeichen',
    )[lang];
    const check = w(
      '1 frase para conferir',
      '1 phrase to check',
      '1 frase para revisar',
      '1 phrase à vérifier',
      '1 Satz zu prüfen',
    )[lang];
    const discarded = w('Descartado', 'Discarded', 'Descartado', 'Écarté', 'Verworfen')[lang];
    const legend = w(
      'Qual texto vai para a rodada?',
      'Which text goes to the round?',
      '¿Qué texto va a la ronda?',
      'Quel texte part au tour ?',
      'Welcher Text geht in die Runde?',
    )[lang];
    const pick = (letter: string) =>
      w(
        `Escolher o texto ${letter}`,
        `Pick text ${letter}`,
        `Elegir el texto ${letter}`,
        `Choisir le texte ${letter}`,
        `Text ${letter} wählen`,
      )[lang];
    const readAll = w(
      'Ler o texto todo',
      'Read the whole text',
      'Leer el texto completo',
      'Lire tout le texte',
      'Den ganzen Text lesen',
    )[lang];
    return {
      'radios-cards': await renderHtml(Radios, {
        legend,
        name: 'ex-round',
        appearance: 'card',
        layout: 'inline',
        value: 'a',
        sprite,
        options: [
          {
            value: 'a',
            label: a?.label,
            description: a?.angle,
            meta: a?.meta,
            tags: [{ text: ok, status: 'ok' }],
            text: a?.text,
            followUp: {
              legend: TITLES[lang],
              name: 'ex-round-title-a',
              options: a?.titles,
              value: a?.titles[0],
            },
          },
          {
            value: 'b',
            label: b?.label,
            description: b?.angle,
            meta: b?.meta,
            tags: [{ text: check, status: 'warn' }],
            text: b?.text.split('\n\n')[0],
            followUp: { legend: TITLES[lang], name: 'ex-round-title-b', options: b?.titles },
          },
          {
            value: 'c',
            label: c?.label,
            description: c?.angle,
            meta: c?.meta,
            disabled: true,
            tags: [{ text: discarded, variant: 'plain' }],
            text: c?.text,
          },
        ],
      }),
      'radios-rows': await renderHtml(Radios, {
        legend,
        name: 'ex-row',
        appearance: 'card',
        layout: 'row',
        sprite,
        options: [a, b].map((t, i) => ({
          value: i ? 'b' : 'a',
          label: t?.label,
          description: `${t?.angle} · ${t?.meta}`,
          tags: [i ? { text: check, status: 'warn' } : { text: ok, status: 'ok' }],
          text: t?.text.split('\n\n')[0],
          more: { summary: readAll, text: t?.text ?? '' },
          followUp: {
            legend: TITLES[lang],
            name: `ex-row-title-${i ? 'b' : 'a'}`,
            options: t?.titles,
            pickLabel: pick(i ? 'B' : 'A'),
          },
        })),
      }),
    };
  }
  if (slug === 'button')
    return {
      'button-copy': await renderHtml(
        Inline,
        { gap: 3 },
        `<code id="ex-copy-link">feitio.bymaid.com/${lang}/</code>${await renderHtml(
          Button,
          {
            copyFrom: 'ex-copy-link',
            size: 'small',
            copiedLabel: w('Copiado', 'Copied', 'Copiado', 'Copié', 'Kopiert')[lang],
            sprite,
          },
          w(
            'Copiar o link',
            'Copy the link',
            'Copiar el enlace',
            'Copier le lien',
            'Link kopieren',
          )[lang],
        )}`,
      ),
    };
  return undefined;
}
