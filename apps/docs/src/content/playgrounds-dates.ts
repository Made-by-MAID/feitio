import DateInput from '@feitio/astro/DateInput.astro';
import Field from '@feitio/astro/Field.astro';
import NumberInput from '@feitio/astro/NumberInput.astro';
import OtpField from '@feitio/astro/OtpField.astro';
import type { Locale } from '../i18n/ui.ts';
import { renderHtml } from '../lib/render.ts';
import { w } from './components/types.ts';
import { DOCS_TODAY, dateWords } from './examples-dates.ts';
import { combos, type PlaygroundSetup } from './playgrounds.ts';

/** The playgrounds of DateInput, NumberInput and OtpField; undefined for any other page. */
export async function datesPlayground(
  slug: string,
  lang: Locale,
  sprite: string,
): Promise<PlaygroundSetup | undefined> {
  const words = (pt: string, en: string, es: string, fr: string, de: string) =>
    w(pt, en, es, fr, de)[lang];
  const state = (values: string[], empty = words('Vazio', 'Empty', 'Vacío', 'Vide', 'Leer')) => ({
    name: 'state',
    label: words('Estado', 'State', 'Estado', 'État', 'Zustand'),
    options: values.map((value) => ({
      value,
      label: (
        {
          '': empty,
          filled: words('Preenchido', 'Filled', 'Lleno', 'Rempli', 'Ausgefüllt'),
          error: words('Com erro', 'With error', 'Con error', 'Avec erreur', 'Mit Fehler'),
          disabled: words('Desativado', 'Disabled', 'Desactivado', 'Désactivé', 'Deaktiviert'),
        } as Record<string, string>
      )[value] as string,
    })),
  });
  if (slug === 'dateinput') {
    const states = ['', 'filled', 'error', 'disabled'];
    return {
      placeholder: '',
      text: '',
      controls: [state(states)],
      combos: await combos([states], async ([st]) =>
        renderHtml(
          Field,
          {
            label: words(
              'Publicar em',
              'Publish on',
              'Publicar el',
              'Publier le',
              'Veröffentlichen am',
            ),
            for: 'pg-date',
            hint: words(
              'De hoje em diante.',
              'From today on.',
              'De hoy en adelante.',
              "À partir d'aujourd'hui.",
              'Ab heute.',
            ),
            error:
              st === 'error'
                ? words(
                    'Escolha uma data de hoje em diante.',
                    'Choose a date from today on.',
                    'Elige una fecha de hoy en adelante.',
                    "Choisissez une date à partir d'aujourd'hui.",
                    'Wählen Sie ein Datum ab heute.',
                  )
                : undefined,
            sprite,
          },
          await renderHtml(DateInput, {
            id: 'pg-date',
            min: DOCS_TODAY,
            value: st === 'error' ? '2026-12-01' : st ? '2026-12-18' : undefined,
            invalid: st === 'error',
            disabled: st === 'disabled',
            describedBy: st === 'error' ? 'pg-date-hint pg-date-error' : 'pg-date-hint',
            ...dateWords(lang),
            sprite,
          }),
        ),
      ),
    };
  }
  if (slug === 'numberinput') {
    const kinds = ['whole', 'money', 'unit'];
    const states = ['', 'error', 'disabled'];
    return {
      placeholder: '',
      text: '',
      controls: [
        {
          name: 'kind',
          label: words('Tipo', 'Kind', 'Tipo', 'Type', 'Art'),
          options: [
            { value: 'whole', label: words('Inteiro', 'Whole', 'Entero', 'Entier', 'Ganz') },
            { value: 'money', label: words('Dinheiro', 'Money', 'Dinero', 'Argent', 'Geld') },
            {
              value: 'unit',
              label: words('Com unidade', 'With a unit', 'Con unidad', 'Avec unité', 'Mit Einheit'),
            },
          ],
        },
        state(states, words('Normal', 'Normal', 'Normal', 'Normal', 'Normal')),
      ],
      combos: await combos([kinds, states], async ([kind, st]) =>
        renderHtml(
          Field,
          {
            label:
              kind === 'money'
                ? words(
                    'Limite mensal',
                    'Monthly limit',
                    'Límite mensual',
                    'Plafond mensuel',
                    'Monatliches Limit',
                  )
                : kind === 'unit'
                  ? words(
                      'Travessões, no máximo',
                      'Dashes, at most',
                      'Rayas, como máximo',
                      'Tirets, au plus',
                      'Gedankenstriche, höchstens',
                    )
                  : words(
                      'Textos na rodada',
                      'Texts in the round',
                      'Textos en la ronda',
                      'Textes au tour',
                      'Texte in der Runde',
                    ),
            for: 'pg-num',
            hint:
              kind === 'whole'
                ? words(
                    'Um número inteiro de 1 a 5, como 3.',
                    'A whole number from 1 to 5, like 3.',
                    'Un número entero del 1 al 5, como 3.',
                    'Un nombre entier de 1 à 5, comme 3.',
                    'Eine ganze Zahl von 1 bis 5, wie 3.',
                  )
                : undefined,
            error:
              st === 'error'
                ? words(
                    'Use um número de 0 a 9.999, como 120.',
                    'Use a number from 0 to 9,999, like 120.',
                    'Usa un número del 0 al 9.999, como 120.',
                    'Utilisez un nombre de 0 à 9 999, comme 120.',
                    'Verwenden Sie eine Zahl von 0 bis 9.999, wie 120.',
                  )
                : undefined,
            sprite,
          },
          await renderHtml(NumberInput, {
            id: 'pg-num',
            value: kind === 'money' ? 12500 : kind === 'unit' ? 2 : st === 'error' ? 8 : 3,
            decimals: kind === 'money' ? 2 : kind === 'unit' ? 1 : 0,
            min: kind === 'whole' ? 1 : 0,
            max: kind === 'whole' ? 5 : 9999,
            prefix: kind === 'money' ? 'R$' : undefined,
            suffix:
              kind === 'unit'
                ? words(
                    'a cada 100 palavras',
                    'per 100 words',
                    'cada 100 palabras',
                    'pour 100 mots',
                    'pro 100 Wörter',
                  )
                : undefined,
            width: kind === 'money' ? 10 : 4,
            invalid: st === 'error',
            disabled: st === 'disabled',
            describedBy:
              [kind === 'whole' && 'pg-num-hint', st === 'error' && 'pg-num-error']
                .filter(Boolean)
                .join(' ') || undefined,
          }),
        ),
      ),
    };
  }
  if (slug === 'otpfield') {
    const states = ['', 'filled', 'error', 'disabled'];
    return {
      placeholder: '',
      text: '',
      controls: [state(states)],
      combos: await combos([states], async ([st]) =>
        renderHtml(
          Field,
          {
            label: words(
              'Código enviado para o seu celular',
              'Code sent to your phone',
              'Código enviado a tu móvil',
              'Code envoyé sur votre téléphone',
              'An Ihr Handy gesendeter Code',
            ),
            for: 'pg-otp',
            error:
              st === 'error'
                ? words(
                    'Esse código não funcionou. Confira, ou peça um novo.',
                    'That code did not work. Check it, or ask for a new one.',
                    'Ese código no funcionó. Revísalo o pide uno nuevo.',
                    "Ce code n'a pas marché. Vérifiez-le, ou demandez-en un nouveau.",
                    'Dieser Code hat nicht funktioniert. Prüfen Sie ihn oder fordern Sie einen neuen an.',
                  )
                : undefined,
            sprite,
          },
          await renderHtml(OtpField, {
            id: 'pg-otp',
            value: st === 'filled' ? '481' : st ? '481902' : '',
            invalid: st === 'error',
            disabled: st === 'disabled',
            autoSubmit: false,
            describedBy: st === 'error' ? 'pg-otp-error' : undefined,
          }),
        ),
      ),
    };
  }
  return undefined;
}
