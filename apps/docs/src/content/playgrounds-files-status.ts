import Avatar from '@feitio/astro/Avatar.astro';
import ProgressBar from '@feitio/astro/ProgressBar.astro';
import StatusDot from '@feitio/astro/StatusDot.astro';
import Stepper from '@feitio/astro/Stepper.astro';
import Thumbnail from '@feitio/astro/Thumbnail.astro';
import type { Control } from '../components/Playground.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';

/** The playgrounds of the Files and the Status and numbers components that have props worth trying. */

const PH = '__TEXT__';

type Setup = {
  controls: Control[];
  combos: Record<string, string>;
  text: string;
  placeholder: string;
};

/** Every combination of the controls' values, keyed by the values joined with "|". */
async function combos(
  keys: string[][],
  render: (values: string[]) => Promise<string>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  async function walk(i: number, picked: string[]): Promise<void> {
    if (i === keys.length) {
      out[picked.join('|')] = await render(picked);
      return;
    }
    for (const value of keys[i] ?? []) await walk(i + 1, [...picked, value]);
  }
  await walk(0, []);
  return out;
}

/** A control from its name, its label and its options' values and words. */
function control(name: string, label: string, options: [string, string][]): Control {
  return { name, label, options: options.map(([value, words]) => ({ value, label: words })) };
}

export async function filesStatusPlayground(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<Setup | undefined> {
  const t = (pt: string, en: string, es: string, fr: string, de: string) =>
    w(pt, en, es, fr, de)[lang];
  const size = t('Tamanho', 'Size', 'Tamaño', 'Taille', 'Größe');
  const regular = t('Normal', 'Regular', 'Normal', 'Normal', 'Normal');
  const small = t('Pequeno', 'Small', 'Pequeño', 'Petit', 'Klein');
  const large = t('Grande', 'Large', 'Grande', 'Grand', 'Groß');
  if (slug === 'progressbar') {
    const keys = [
      ['known', 'unknown', 'value'],
      ['', 'ok', 'warn', 'error'],
      ['', 'small'],
    ];
    return {
      placeholder: PH,
      text: t(
        '3 de 5 textos escritos',
        '3 of 5 texts written',
        '3 de 5 textos escritos',
        '3 textes écrits sur 5',
        '3 von 5 Texten geschrieben',
      ),
      controls: [
        control('state', t('Valor', 'Value', 'Valor', 'Valeur', 'Wert'), [
          ['known', t('Conhecido', 'Known', 'Conocido', 'Connu', 'Bekannt')],
          ['unknown', t('Desconhecido', 'Unknown', 'Desconocido', 'Inconnu', 'Unbekannt')],
          [
            'value',
            t(
              'Um número (value)',
              'A number (value)',
              'Un número (value)',
              'Un nombre (value)',
              'Eine Zahl (value)',
            ),
          ],
        ]),
        control('tone', t('Tom', 'Tone', 'Tono', 'Ton', 'Ton'), [
          ['', t('Tinta', 'Ink', 'Tinta', 'Encre', 'Tinte')],
          ['ok', 'ok'],
          ['warn', 'warn'],
          ['error', 'error'],
        ]),
        control('size', size, [
          ['', regular],
          ['small', small],
        ]),
      ],
      combos: await combos(keys, ([state, tone, z]) =>
        renderHtml(ProgressBar, {
          label: PH,
          value: state === 'unknown' ? undefined : 3,
          max: 5,
          variant: state === 'value' ? 'value' : undefined,
          tone: tone || undefined,
          size: z || undefined,
        }),
      ),
    };
  }
  if (slug === 'statusdot') {
    const keys = [
      ['ok', 'warn', 'error', 'off'],
      ['', 'pulse'],
    ];
    return {
      placeholder: PH,
      text: t('Rodando', 'Running', 'En marcha', 'En cours', 'Läuft'),
      controls: [
        control('tone', t('Estado', 'State', 'Estado', 'État', 'Zustand'), [
          ['ok', 'ok'],
          ['warn', 'warn'],
          ['error', 'error'],
          ['off', 'off'],
        ]),
        control('pulse', t('Pulso', 'Pulse', 'Pulso', 'Pulsation', 'Puls'), [
          ['', t('Parado', 'Still', 'Quieto', 'Immobile', 'Still')],
          ['pulse', t('Pulsa', 'Pulses', 'Late', 'Bat', 'Pulsiert')],
        ]),
      ],
      combos: await combos(keys, ([tone, pulse]) =>
        renderHtml(StatusDot, { tone, pulse: pulse === 'pulse' }, PH),
      ),
    };
  }
  if (slug === 'avatar') {
    const keys = [
      ['small', '', 'large'],
      ['', 'ink', 'system'],
    ];
    return {
      placeholder: '',
      text: '',
      controls: [
        control('size', size, [
          ['small', small],
          ['', regular],
          ['large', large],
        ]),
        control('variant', t('Variante', 'Variant', 'Variante', 'Variante', 'Variante'), [
          ['', t('Pessoa', 'Person', 'Persona', 'Personne', 'Person')],
          ['ink', 'ink (MAID)'],
          [
            'system',
            t(
              'system (rotina)',
              'system (a routine)',
              'system (rutina)',
              'system (routine)',
              'system (Routine)',
            ),
          ],
        ]),
      ],
      combos: await combos(keys, ([z, variant]) =>
        renderHtml(Avatar, {
          name: variant === 'ink' ? 'MAID' : 'Henrique Artur',
          size: z || undefined,
          variant: variant || undefined,
        }),
      ),
    };
  }
  if (slug === 'thumbnail') {
    const base = sprite.replace(/feitio\/icons\/sprite\.svg$/, '');
    const keys = [
      ['small', '', 'large'],
      ['picture', 'type'],
    ];
    return {
      placeholder: '',
      text: '',
      controls: [
        control('size', size, [
          ['small', small],
          ['', regular],
          ['large', large],
        ]),
        control('kind', t('Arquivo', 'File', 'Archivo', 'Fichier', 'Datei'), [
          ['picture', t('Imagem', 'Picture', 'Imagen', 'Image', 'Bild')],
          ['type', 'PDF'],
        ]),
      ],
      combos: await combos(keys, ([z, kind]) =>
        renderHtml(
          Thumbnail,
          kind === 'picture'
            ? {
                name: 'linkedin.png',
                src: `${base}examples/post.svg`,
                alt: t(
                  'Um sol desenhado sobre dois morros',
                  'A hand-drawn sun over two hills',
                  'Un sol dibujado sobre dos colinas',
                  'Un soleil dessiné au-dessus de deux collines',
                  'Eine gezeichnete Sonne über zwei Hügeln',
                ),
                size: z || undefined,
              }
            : { name: 'research.pdf', size: z || undefined },
        ),
      ),
    };
  }
  if (slug === 'stepper') {
    const steps = (current: number) =>
      [
        t('Ideia', 'Idea', 'Idea', 'Idée', 'Idee'),
        t('Texto', 'Text', 'Texto', 'Texte', 'Text'),
        t('Arte', 'Art', 'Arte', 'Image', 'Bild'),
        t('Agenda', 'Schedule', 'Agenda', 'Planning', 'Planung'),
      ].map((label, index) => ({
        label,
        state: index < current ? 'done' : index === current ? 'current' : 'upcoming',
      }));
    const keys = [
      ['', 'down'],
      ['0', '2', '3'],
    ];
    return {
      placeholder: '',
      text: '',
      controls: [
        control('orientation', t('Direção', 'Direction', 'Dirección', 'Direction', 'Richtung'), [
          ['', t('Atravessado', 'Across', 'Horizontal', 'En travers', 'Quer')],
          ['down', t('Para baixo', 'Down', 'Hacia abajo', 'Vers le bas', 'Nach unten')],
        ]),
        control(
          'current',
          t('Passo atual', 'Current step', 'Paso actual', 'Étape en cours', 'Aktueller Schritt'),
          [
            ['0', '1'],
            ['2', '3'],
            ['3', '4'],
          ],
        ),
      ],
      combos: await combos(keys, ([orientation, current]) =>
        renderHtml(Stepper, {
          label: t(
            'Etapas do post',
            'Steps of the post',
            'Etapas del post',
            'Étapes du post',
            'Schritte des Beitrags',
          ),
          orientation: orientation || undefined,
          steps: steps(Number(current)),
          sprite,
        }),
      ),
    };
  }
  return undefined;
}
